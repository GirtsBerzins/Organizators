import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Body = { job_id?: string };

type VoiceTask = {
  title: string;
  energy_level: "High Brain Power" | "Low Brain Power";
  type: "task" | "reference" | "project_action";
};

type GeminiVoiceResult = { tasks: VoiceTask[] };

const MODELS = [
  "gemini-2.0-flash-001",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
] as const;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    tasks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          energy_level: {
            type: "string",
            enum: ["High Brain Power", "Low Brain Power"],
          },
          type: {
            type: "string",
            enum: ["task", "reference", "project_action"],
          },
        },
        required: ["title", "energy_level", "type"],
      },
    },
  },
  required: ["tasks"],
} as const;

const BACKOFF_BASE_MS = [5000, 15000, 45000] as const;
const JITTER_MS = 2000;

function jitterDelay(baseMs: number): number {
  const j = (Math.random() * 2 - 1) * JITTER_MS;
  return Math.max(0, Math.round(baseMs + j));
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function isNotFoundStatus(status: number, raw: string): boolean {
  if (status === 404) return true;
  return raw.includes('"status"') && raw.includes("NOT_FOUND");
}

function isRateLimitedStatus(status: number, raw: string): boolean {
  if (status === 429) return true;
  return (raw.includes('"code"') && raw.includes("429")) ||
    /quota|rate limit|TooManyRequests/i.test(raw);
}

function mimeFromPath(path: string): string {
  const p = path.toLowerCase();
  if (p.endsWith(".wav")) return "audio/wav";
  if (p.endsWith(".webm")) return "audio/webm";
  if (p.endsWith(".mp3")) return "audio/mpeg";
  return "audio/mp4";
}

function truncate(msg: string, max = 800): string {
  if (msg.length <= max) return msg;
  return `${msg.slice(0, max)}…`;
}

/** Chunked binary string to avoid call-stack limits on large recordings. */
function uint8ToBase64(bytes: Uint8Array): string {
  const chunk = 8192;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunk) {
    const end = Math.min(i + chunk, bytes.length);
    const sub = bytes.subarray(i, end);
    binary += String.fromCharCode.apply(null, sub as unknown as number[]);
  }
  return btoa(binary);
}

function validateTasks(raw: unknown): VoiceTask[] {
  if (!raw || typeof raw !== "object") return [];
  const tasks = (raw as { tasks?: unknown }).tasks;
  if (!Array.isArray(tasks)) return [];
  const out: VoiceTask[] = [];
  for (const row of tasks) {
    if (!row || typeof row !== "object") continue;
    const t = row as Record<string, unknown>;
    const title = typeof t.title === "string" ? t.title.trim() : "";
    if (!title) continue;
    const el = t.energy_level === "High Brain Power" || t.energy_level === "Low Brain Power"
      ? t.energy_level
      : "Low Brain Power";
    const typ = t.type === "reference" || t.type === "project_action" ? t.type : "task";
    out.push({ title, energy_level: el, type: typ });
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim();
  const apiKey = Deno.env.get("GEMINI_API_KEY")?.trim();

  if (!supabaseUrl || !serviceKey) {
    console.error("process-voice: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    return new Response(JSON.stringify({ ok: false, error: "server_misconfigured" }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (!apiKey) {
    console.error("process-voice: missing GEMINI_API_KEY");
    return new Response(JSON.stringify({ ok: false, error: "server_misconfigured" }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "invalid_json" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const jobId = body.job_id?.trim();
  if (!jobId) {
    return new Response(JSON.stringify({ ok: false, error: "missing_job_id" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: job, error: jobErr } = await supabase
    .from("pending_voice_jobs")
    .select("id, user_id, storage_path, status, attempt_count")
    .eq("id", jobId)
    .maybeSingle();

  if (jobErr || !job) {
    console.error("process-voice: job fetch", jobErr?.message ?? "not_found");
    return new Response(JSON.stringify({ ok: false, error: "job_not_found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (job.status === "completed") {
    return new Response(JSON.stringify({ ok: true, state: "completed", taskCount: 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (job.status === "failed") {
    return new Response(JSON.stringify({ ok: false, error: "job_terminal" }), {
      status: 409,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const nowIso = new Date().toISOString();

  const { error: procErr } = await supabase
    .from("pending_voice_jobs")
    .update({
      status: "processing",
      last_error_code: null,
      last_error: null,
      updated_at: nowIso,
    })
    .eq("id", jobId);

  if (procErr) {
    console.error("process-voice: status->processing", procErr.message);
    return new Response(JSON.stringify({ ok: false, error: "db_error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { data: fileBlob, error: dlErr } = await supabase.storage
    .from("voice-dumps")
    .download(job.storage_path);

  if (dlErr || !fileBlob) {
    const msg = truncate(dlErr?.message ?? "download_failed");
    console.error("process-voice: storage download", msg);
    await supabase
      .from("pending_voice_jobs")
      .update({
        status: "failed",
        last_error_code: "storage_download",
        last_error: msg,
        updated_at: new Date().toISOString(),
      })
      .eq("id", jobId);
    return new Response(JSON.stringify({ ok: false, error: "audio_unavailable" }), {
      status: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const bytes = new Uint8Array(await fileBlob.arrayBuffer());
  const audioBase64 = uint8ToBase64(bytes);
  const mimeType = mimeFromPath(job.storage_path);

  const instruction =
    "Listen to the full audio. Transcribe accurately into Latvian with correct diacritics (ā č ē ģ ī ķ ļ ņ š ū ž). " +
    "Split distinct actionable or reference thoughts into separate tasks. " +
    "Each task: short title in Latvian, energy_level (guess from cognitive load), type: " +
    "task (default actionable), reference (non-actionable info), project_action (clear multi-step project next physical action). " +
    "Return JSON only per schema; no prose outside JSON.";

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
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    };

    let rateLimitExhausted = false;

    for (let attempt = 0; attempt < 3; attempt++) {
      job.attempt_count += 1;
      await supabase
        .from("pending_voice_jobs")
        .update({
          attempt_count: job.attempt_count,
          updated_at: new Date().toISOString(),
        })
        .eq("id", jobId);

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
          console.warn(`process-voice: rate_limited model=${model} attempt=${attempt + 1}/3`);
          if (attempt === 2) {
            rateLimitExhausted = true;
            break;
          }
          await sleep(jitterDelay(BACKOFF_BASE_MS[attempt]));
          continue;
        }
        if (!isNotFoundStatus(res.status, raw)) {
          const detail = truncate(`${model} (${res.status}): ${raw}`);
          errors.push(detail);
          await supabase
            .from("pending_voice_jobs")
            .update({
              status: "failed",
              last_error_code: "gemini_request_failed",
              last_error: detail,
              updated_at: new Date().toISOString(),
            })
            .eq("id", jobId);
          return new Response(JSON.stringify({ ok: false, error: "processing_failed" }), {
            status: 502,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        errors.push(truncate(`${model} (${res.status}): ${raw}`));
        break;
      }

      let json: {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        error?: { message?: string; code?: number };
      };
      try {
        json = JSON.parse(raw) as typeof json;
      } catch {
        errors.push(`${model}: invalid_gemini_response`);
        break;
      }

      if (json.error?.message) {
        const em = json.error.message;
        if (/429|quota|rate limit|TooManyRequests/i.test(em)) {
          console.warn(`process-voice: rate_limited_body model=${model} attempt=${attempt + 1}/3`);
          if (attempt === 2) {
            rateLimitExhausted = true;
            break;
          }
          await sleep(jitterDelay(BACKOFF_BASE_MS[attempt]));
          continue;
        }
        errors.push(`${model}: ${em}`);
        break;
      }

      const text =
        json.candidates
          ?.flatMap((c) => c.content?.parts?.map((p) => p.text).filter(Boolean) ?? [])
          .join("")
          .trim() ?? "";

      if (!text) {
        errors.push(`${model}: empty_model_output`);
        break;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(text) as unknown;
      } catch {
        errors.push(`${model}: invalid_json_payload`);
        break;
      }

      const tasks = validateTasks(parsed);
      if (tasks.length === 0) {
        errors.push(`${model}: no_valid_tasks`);
        break;
      }

      await supabase
        .from("pending_voice_jobs")
        .update({
          status: "completed",
          structured_tasks: tasks as unknown as GeminiVoiceResult["tasks"],
          last_error_code: null,
          last_error: null,
          next_retry_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", jobId);

      return new Response(
        JSON.stringify({ ok: true, state: "completed", taskCount: tasks.length }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (rateLimitExhausted) {
      const retryAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      console.warn(`process-voice: deferred_retry job=${jobId} next_retry_at=${retryAt}`);
      await supabase
        .from("pending_voice_jobs")
        .update({
          status: "failed_retry",
          last_error_code: "rate_limited",
          last_error: "exhausted_inline_retries",
          next_retry_at: retryAt,
          updated_at: new Date().toISOString(),
        })
        .eq("id", jobId);
      return new Response(
        JSON.stringify({ ok: true, state: "failed_retry", deferred: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
  }

  const detail = errors.length ? truncate(errors.join(" | ")) : "transcribe_failed";
  console.error("process-voice:", detail);
  await supabase
    .from("pending_voice_jobs")
    .update({
      status: "failed",
      last_error_code: "transcribe_failed",
      last_error: detail,
      updated_at: new Date().toISOString(),
    })
    .eq("id", jobId);

  return new Response(JSON.stringify({ ok: false, error: "processing_failed" }), {
    status: 502,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
