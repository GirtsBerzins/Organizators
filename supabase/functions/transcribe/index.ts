import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Body = {
  audioBase64?: string;
  mimeType?: string;
};

/** Only try another model on “wrong name / not found”. On 429, do not chain — same quota pool, burns RPM. */
const MODELS = [
  "gemini-2.0-flash-001",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
] as const;

function isNotFoundStatus(status: number, raw: string): boolean {
  if (status === 404) return true;
  return raw.includes('"status"') && raw.includes("NOT_FOUND");
}

function isRateLimitedStatus(status: number, raw: string): boolean {
  if (status === 429) return true;
  return (raw.includes('"code"') && raw.includes("429")) ||
    /quota|rate limit|TooManyRequests/i.test(raw);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey?.trim()) {
    return new Response(
      JSON.stringify({ error: "missing_gemini_key", message: "Set GEMINI_API_KEY secret on the function." }),
      { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return new Response(JSON.stringify({ error: "invalid_json" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const audioBase64 = body.audioBase64?.trim();
  if (!audioBase64) {
    return new Response(JSON.stringify({ error: "missing_audio" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const mimeType = body.mimeType?.trim() || "audio/mp4";
  const instruction =
    "Transcribe the speech accurately into Latvian. Preserve punctuation and Latvian diacritics (ā č ē ģ ī ķ ļ ņ š ū ž). Output only the spoken words. If there are multiple thoughts, separate them with newlines. No preamble or commentary.";

  const errors: string[] = [];
  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const payload = {
      contents: [
        {
          parts: [
            { text: instruction },
            { inline_data: { mime_type: mimeType, data: audioBase64 } },
          ],
        },
      ],
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    const raw = await res.text();
    if (!res.ok) {
      if (isRateLimitedStatus(res.status, raw)) {
        return new Response(
          JSON.stringify({
            error: "rate_limited",
            detail: `${model} (${res.status}): ${raw.slice(0, 400)}`,
          }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (!isNotFoundStatus(res.status, raw)) {
        return new Response(
          JSON.stringify({
            error: "gemini_request_failed",
            detail: `${model} (${res.status}): ${raw.slice(0, 400)}`,
          }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      errors.push(`${model} (${res.status}): ${raw.slice(0, 300)}`);
      continue;
    }

    let json: {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };
    try {
      json = JSON.parse(raw) as typeof json;
    } catch {
      errors.push(`${model}: invalid_gemini_response`);
      continue;
    }

    if (json.error?.message) {
      const em = json.error.message;
      if (/429|quota|rate limit|TooManyRequests/i.test(em)) {
        return new Response(
          JSON.stringify({ error: "rate_limited", detail: `${model}: ${em}` }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      errors.push(`${model}: ${em}`);
      continue;
    }

    const text =
      json.candidates
        ?.flatMap((c) => c.content?.parts?.map((p) => p.text).filter(Boolean) ?? [])
        .join("")
        .trim() ?? "";

    if (!text) {
      errors.push(`${model}: empty_transcript`);
      continue;
    }

    return new Response(JSON.stringify({ text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ error: "transcribe_failed", detail: errors.join(" | ") }),
    { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
