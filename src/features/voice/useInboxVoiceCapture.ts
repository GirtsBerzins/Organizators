import { Audio } from 'expo-av';
import { deleteAsync, EncodingType, readAsStringAsync } from 'expo-file-system/legacy';
import { useCallback, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import type { TFunction } from 'i18next';
import { isSupabaseConfigured } from '../../lib/supabase';
import { transcribeAudioBase64 } from '../../lib/transcribeClient';

export type VoicePhase = 'idle' | 'recording' | 'transcribing';

export function useInboxVoiceCapture(
  mergeTranscript: (text: string) => void,
  t: TFunction,
): {
  phase: VoicePhase;
  supported: boolean;
  startRecording: () => Promise<void>;
  stopAndTranscribe: () => Promise<void>;
} {
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const recordingRef = useRef<Audio.Recording | null>(null);
  const supported = Platform.OS === 'ios' || Platform.OS === 'android';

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

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;
      setPhase('recording');
    } catch (e) {
      Alert.alert(t('inbox.voiceErrorTitle'), e instanceof Error ? e.message : String(e));
    }
  }, [phase, supported, t]);

  const stopAndTranscribe = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec || phase !== 'recording') {
      return;
    }

    setPhase('transcribing');
    try {
      if (!isSupabaseConfigured()) {
        throw new Error(t('inbox.voiceNeedsSupabase'));
      }

      await rec.stopAndUnloadAsync();
      const uri = rec.getURI();
      recordingRef.current = null;

      if (!uri) {
        throw new Error(t('inbox.voiceNoFile'));
      }

      const base64 = await readAsStringAsync(uri, { encoding: EncodingType.Base64 });
      await deleteAsync(uri, { idempotent: true }).catch(() => undefined);

      const mimeType =
        uri.toLowerCase().includes('.m4a') || uri.toLowerCase().includes('.mp4') || uri.toLowerCase().includes('.caf')
          ? 'audio/mp4'
          : 'audio/wav';

      const result = await transcribeAudioBase64(base64, mimeType);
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
      setPhase('idle');
    }
  }, [mergeTranscript, phase, t]);

  return { phase, supported, startRecording, stopAndTranscribe };
}
