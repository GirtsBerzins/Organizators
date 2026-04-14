import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type TranscribeResult = { text: string } | { error: string; detail?: string };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isQuotaLikeMessage(s: string): boolean {
  return /429|"code"\s*:\s*429|quota|rate limit|rate-limit/i.test(s);
}

/**
 * Secīgi transkribē īsākus audio segmentus (mazāka vienreizēja slodze), ar pauzi starp pieprasījumiem
 * un īsu backoff, ja Gemini atgriež 429.
 */
export async function transcribeAudioChunks(
  segments: Array<{ audioBase64: string; mimeType: string }>,
  onProgress?: (current: number, total: number, phase?: 'retry') => void,
): Promise<TranscribeResult> {
  const texts: string[] = [];
  const total = segments.length;
  const backoffMs = [10_000, 20_000];

  for (let i = 0; i < total; i += 1) {
    const { audioBase64, mimeType } = segments[i];
    let attempt = 0;
    while (true) {
      onProgress?.(i + 1, total);
      const res = await transcribeAudioBase64(audioBase64, mimeType);
      if ('text' in res) {
        texts.push(res.text.trim());
        break;
      }
      const combined = `${res.error}${res.detail ?? ''}`;
      if (isQuotaLikeMessage(combined) && attempt < backoffMs.length) {
        onProgress?.(i + 1, total, 'retry');
        await sleep(backoffMs[attempt]);
        attempt += 1;
        continue;
      }
      return res;
    }
    if (i < total - 1) {
      await sleep(1600);
    }
  }

  return { text: texts.filter(Boolean).join('\n').trim() };
}

export async function transcribeAudioBase64(audioBase64: string, mimeType: string): Promise<TranscribeResult> {
  const { data, error } = await supabase.functions.invoke<TranscribeResult>('transcribe', {
    body: { audioBase64, mimeType },
  });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const ctx = (await error.context.json().catch(() => null)) as { error?: string; detail?: string } | null;
      if (ctx?.detail) {
        return { error: error.message, detail: ctx.detail };
      }
      if (ctx?.error) {
        return { error: `${error.message} (${ctx.error})` };
      }
    }
    return { error: error.message };
  }

  if (data && 'text' in data && typeof data.text === 'string') {
    return { text: data.text };
  }

  if (data && 'error' in data) {
    return { error: String(data.error), detail: 'detail' in data ? String((data as { detail?: string }).detail) : undefined };
  }

  return { error: 'unknown_response' };
}
