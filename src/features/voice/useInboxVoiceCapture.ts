import { Audio } from 'expo-av';
import { deleteAsync, EncodingType, readAsStringAsync } from 'expo-file-system/legacy';
import { useCallback, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import type { TFunction } from 'i18next';
import { isSupabaseConfigured } from '../../lib/supabase';
import { transcribeAudioChunks } from '../../lib/transcribeClient';

export type VoicePhase = 'idle' | 'recording' | 'transcribing';

/** ~20 s segmenti — mazāka vienreizēja slodze uz Gemini. */
const SEGMENT_MS = 20_000;
/** Maks. automātisko nogriešanu skaits; pēc tam tikai Stop. */
const MAX_AUTO_SEGMENT_ROLLS = 3;

function mimeFromUri(uri: string): string {
  const u = uri.toLowerCase();
  if (u.includes('.m4a') || u.includes('.mp4') || u.includes('.caf')) {
    return 'audio/mp4';
  }
  return 'audio/wav';
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useInboxVoiceCapture(
  mergeTranscript: (text: string) => void,
  t: TFunction,
): {
  phase: VoicePhase;
  supported: boolean;
  voiceProgressLine: string | null;
  startRecording: () => Promise<void>;
  stopAndTranscribe: () => Promise<void>;
} {
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [voiceProgressLine, setVoiceProgressLine] = useState<string | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const segmentIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedSegmentsRef = useRef<Array<{ audioBase64: string; mimeType: string }>>([]);
  const rollCountRef = useRef(0);
  const recordingActiveRef = useRef(false);
  const boundaryBusyRef = useRef(false);
  const supported = Platform.OS === 'ios' || Platform.OS === 'android';

  const clearRollInterval = useCallback(() => {
    if (segmentIntervalRef.current) {
      clearInterval(segmentIntervalRef.current);
      segmentIntervalRef.current = null;
    }
  }, []);

  const finalizeRecordingToSegment = useCallback(async (rec: Audio.Recording) => {
    await rec.stopAndUnloadAsync();
    const uri = rec.getURI();
    if (!uri) {
      return null;
    }
    const audioBase64 = await readAsStringAsync(uri, { encoding: EncodingType.Base64 });
    await deleteAsync(uri, { idempotent: true }).catch(() => undefined);
    return { audioBase64, mimeType: mimeFromUri(uri) };
  }, []);

  const startFreshRecording = useCallback(async () => {
    const recording = new Audio.Recording();
    await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    await recording.startAsync();
    recordingRef.current = recording;
  }, []);

  const onSegmentTick = useCallback(async () => {
    if (!recordingActiveRef.current || boundaryBusyRef.current) {
      return;
    }
    if (rollCountRef.current >= MAX_AUTO_SEGMENT_ROLLS) {
      clearRollInterval();
      return;
    }
    if (!recordingRef.current) {
      return;
    }
    boundaryBusyRef.current = true;
    try {
      const rec = recordingRef.current;
      recordingRef.current = null;
      const seg = await finalizeRecordingToSegment(rec);
      if (seg) {
        completedSegmentsRef.current.push(seg);
      }
      rollCountRef.current += 1;

      if (!recordingActiveRef.current) {
        return;
      }
      if (rollCountRef.current >= MAX_AUTO_SEGMENT_ROLLS) {
        clearRollInterval();
        return;
      }
      await startFreshRecording();
    } catch (e) {
      Alert.alert(t('inbox.voiceErrorTitle'), e instanceof Error ? e.message : String(e));
      recordingActiveRef.current = false;
      clearRollInterval();
      recordingRef.current = null;
      setPhase('idle');
    } finally {
      boundaryBusyRef.current = false;
    }
  }, [clearRollInterval, finalizeRecordingToSegment, startFreshRecording, t]);

  const startRecording = useCallback(async () => {
    if (!supported) {
      Alert.alert(t('inbox.voiceUnsupportedTitle'), t('inbox.voiceUnsupportedBody'));
      return;
    }
    if (phase !== 'idle') {
      return;
    }

    const perm = await Audio.requestPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('inbox.voicePermissionTitle'), t('inbox.voicePermissionBody'));
      return;
    }

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      completedSegmentsRef.current = [];
      rollCountRef.current = 0;
      recordingActiveRef.current = true;
      setVoiceProgressLine(null);
      clearRollInterval();

      await startFreshRecording();
      setPhase('recording');
      segmentIntervalRef.current = setInterval(() => {
        void onSegmentTick();
      }, SEGMENT_MS);
    } catch (e) {
      recordingActiveRef.current = false;
      clearRollInterval();
      Alert.alert(t('inbox.voiceErrorTitle'), e instanceof Error ? e.message : String(e));
    }
  }, [clearRollInterval, onSegmentTick, phase, startFreshRecording, supported, t]);

  const stopAndTranscribe = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec || phase !== 'recording') {
      return;
    }

    clearRollInterval();
    recordingActiveRef.current = false;

    let spins = 0;
    while (boundaryBusyRef.current && spins < 80) {
      await sleep(50);
      spins += 1;
    }

    boundaryBusyRef.current = true;
    setPhase('transcribing');
    setVoiceProgressLine(t('inbox.voiceTranscribing'));

    try {
      if (!isSupabaseConfigured()) {
        throw new Error(t('inbox.voiceNeedsSupabase'));
      }

      const lastRec = recordingRef.current;
      recordingRef.current = null;
      if (lastRec) {
        const seg = await finalizeRecordingToSegment(lastRec);
        if (seg) {
          completedSegmentsRef.current.push(seg);
        }
      }

      const segments = completedSegmentsRef.current.slice();
      completedSegmentsRef.current = [];

      if (segments.length === 0) {
        throw new Error(t('inbox.voiceNoFile'));
      }

      const result = await transcribeAudioChunks(segments, (current, total, phaseHint) => {
        if (phaseHint === 'retry') {
          setVoiceProgressLine(t('inbox.voiceRetryWait'));
        } else {
          setVoiceProgressLine(t('inbox.voiceProcessingPart', { current, total }));
        }
      });

      if ('error' in result) {
        const combined = `${result.error}${result.detail ?? ''}`;
        if (/429|"code"\s*:\s*429|quota|rate limit|rate-limit/i.test(combined)) {
          throw new Error(t('inbox.voiceQuotaBody'));
        }
        const detail = result.detail ? `\n${result.detail}` : '';
        throw new Error(`${result.error}${detail}`);
      }

      mergeTranscript(result.text.trim());
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (/429|"code"\s*:\s*429|quota|rate limit|rate-limit/i.test(msg)) {
        Alert.alert(t('inbox.voiceErrorTitle'), t('inbox.voiceQuotaBody'));
      } else {
        Alert.alert(t('inbox.voiceErrorTitle'), msg);
      }
    } finally {
      boundaryBusyRef.current = false;
      setVoiceProgressLine(null);
      setPhase('idle');
    }
  }, [clearRollInterval, finalizeRecordingToSegment, mergeTranscript, phase, t]);

  return { phase, supported, voiceProgressLine, startRecording, stopAndTranscribe };
}
