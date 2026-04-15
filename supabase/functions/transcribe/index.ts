import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey?.trim()) {
    return new Response(JSON.stringify({ error: "missing_groq_key" }), {
      status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let body: { audioBase64?: string; mimeType?: string };
  try { body = await req.json(); }
  catch {
    return new Response(JSON.stringify({ error: "invalid_json" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const audioBase64 = body.audioBase64?.trim();
  if (!audioBase64) {
    return new Response(JSON.stringify({ error: "missing_audio" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const mimeType = body.mimeType?.trim() || "audio/mp4";
  const ext = mimeType.includes("wav") ? "wav" : "m4a";
  const binaryString = atob(audioBase64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);

  const formData = new FormData();
  formData.append("file", new Blob([bytes], { type: mimeType }), `audio.${ext}`);
  formData.append("model", "whisper-large-v3-turbo");
  formData.append("language", "lv");
  formData.append("response_format", "json");

  const whisperRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}` },
    body: formData,
  });

  if (!whisperRes.ok) {
    const raw = await whisperRes.text();
    const isLimit = whisperRes.status === 429 || /rate.limit|quota/i.test(raw);
    return new Response(
      JSON.stringify({ error: isLimit ? "rate_limited" : "whisper_failed", detail: raw.slice(0, 400) }),
      { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const { text } = await whisperRes.json() as { text: string };
  if (!text?.trim()) {
    return new Response(JSON.stringify({ tasks: [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const llmRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      temperature: 0.1,
      max_tokens: 400,
      messages: [
        {
          role: "system",
          content: "You are a GTD task capture assistant. Split the user's spoken thoughts into individual actionable inbox items. Output ONLY the items, one per line, no numbering, no bullets, no explanations. Keep the original language. If it is one thought, output one line.",
        },
        { role: "user", content: text },
      ],
    }),
  });

  if (!llmRes.ok) {
    const tasks = text.split(/[,\.]\s+|\n/).map((s) => s.trim()).filter(Boolean);
    return new Response(JSON.stringify({ tasks }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const llmJson = await llmRes.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = llmJson.choices?.[0]?.message?.content ?? text;
  const tasks = content.split("\n").map((s: string) => s.trim()).filter(Boolean);

  return new Response(JSON.stringify({ tasks }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
