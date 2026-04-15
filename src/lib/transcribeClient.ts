import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type TranscribeResult = { tasks: string[] } | { error: string; detail?: string };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Secīgi transkribē audio segmentus. Pie pirmās kļūdas apstājas — retry uz quota kļūdām
 * tikai iztukšo vairāk kvotas.
 */
export async function transcribeAudioChunks(
  segments: Array<{ audioBase64: string; mimeType: string }>,
  onProgress?: (current: number, total: number, phase?: 'retry') => void,
): Promise<TranscribeResult> {
  const texts: string[] = [];
  const total = segments.length;

  for (let i = 0; i < total; i += 1) {
    const { audioBase64, mimeType } = segments[i];
    onProgress?.(i + 1, total);
    const res = await transcribeAudioBase64(audioBase64, mimeType);
    if ('tasks' in res) {
      texts.push(...res.tasks);
    } else {
      // On any error (including quota/429) stop immediately — retrying burns more quota.
      return res;
    }
    if (i < total - 1) {
      await sleep(2000);
    }
  }

  return { tasks: texts.filter(Boolean) };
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

  if (data && 'tasks' in data && Array.isArray((data as { tasks: unknown }).tasks)) {
    return { tasks: (data as { tasks: string[] }).tasks };
  }

  if (data && 'error' in data) {
    return { error: String(data.error), detail: 'detail' in data ? String((data as { detail?: string }).detail) : undefined };
  }

  return { error: 'unknown_response' };
}
