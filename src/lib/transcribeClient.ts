import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type TranscribeResult = { text: string } | { error: string; detail?: string };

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
