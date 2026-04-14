import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { SortingAnswers } from '../../src/features/sorting/sortingWizard';
import { useInboxVoiceCapture } from '../../src/features/voice/useInboxVoiceCapture';
import { useAppStore } from '../../src/store/useAppStore';

const triggerCategoryKeys = [
  'inbox.triggers.work',
  'inbox.triggers.home',
  'inbox.triggers.health',
  'inbox.triggers.relationships',
  'inbox.triggers.commitments',
  'inbox.triggers.goals',
  'inbox.triggers.digital',
];

const defaultAnswers: SortingAnswers = {
  actionable: true,
  thisWeek: true,
  delegated: false,
  multiStep: false,
  doNow: false,
  hasTime: false,
};

export default function InboxScreen() {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<SortingAnswers>(defaultAnswers);
  const [isDoNowMode, setIsDoNowMode] = useState(false);
  const [doNowSeconds, setDoNowSeconds] = useState(120);
  const [projectOutcome, setProjectOutcome] = useState('');
  const [projectFirstAction, setProjectFirstAction] = useState('');
  const captureInboxLines = useAppStore((s) => s.captureInboxLines);
  const appendInboxLine = useAppStore((s) => s.appendInboxLine);
  const addProject = useAppStore((s) => s.addProject);
  const removeItem = useAppStore((s) => s.removeItem);
  const inboxInput = useAppStore((s) => s.inboxInput);
  const setInboxInput = useAppStore((s) => s.setInboxInput);
  const mergeVoiceTranscript = useCallback((text: string) => {
    const prev = useAppStore.getState().inboxInput;
    setInboxInput(prev.trim() ? `${prev.trim()}\n${text}` : text);
  }, [setInboxInput]);
  const voice = useInboxVoiceCapture(mergeVoiceTranscript, t);
  const routeInboxItem = useAppStore((s) => s.routeInboxItem);
  const items = useAppStore((s) => s.items);
  const quickDoneCount = useAppStore((s) => s.quickDoneCount);
  const [activeTriggerIndex, setActiveTriggerIndex] = useState(0);

  const inboxItems = useMemo(() => items.filter((item) => item.bucket === 'inbox'), [items]);
  const firstInboxItem = useMemo(() => inboxItems[0], [inboxItems]);
  const capturedCount = inboxItems.length + quickDoneCount;
  const firstSessionProgress = Math.min(capturedCount / 100, 1);
  const activeTriggerKey = triggerCategoryKeys[activeTriggerIndex % triggerCategoryKeys.length];
  const activeTriggerShortKey = activeTriggerKey.replace('inbox.triggers.', '');

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTriggerIndex((prev) => (prev + 1) % triggerCategoryKeys.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const applyRouting = () => {
    if (!firstInboxItem) {
      return;
    }
    if (answers.multiStep && (!projectOutcome.trim() || !projectFirstAction.trim())) {
      Alert.alert(t('inbox.projectMissingTitle'), t('inbox.projectMissingBody'));
      return;
    }
    if (answers.multiStep) {
      addProject(firstInboxItem.title, projectOutcome.trim(), projectFirstAction.trim());
      removeItem(firstInboxItem.id);
      setProjectOutcome('');
      setProjectFirstAction('');
      return;
    }
    const result = routeInboxItem(firstInboxItem.id, answers);
    if (result === 'do_now') {
      setIsDoNowMode(true);
      setDoNowSeconds(120);
      Alert.alert(t('inbox.doNowModeTitle'), t('inbox.doNowModeBody'));
      return;
    }
    Alert.alert(t('inbox.sortedTitle'), t('inbox.sortedBody', { bucket: result }));
  };

  const markDoNowFinished = () => {
    setIsDoNowMode(false);
    setDoNowSeconds(120);
    Alert.alert(t('inbox.doneTitle'), t('inbox.doneBody'));
  };

  return (
    <Screen title={t('inbox.title')} subtitle={t('inbox.subtitle')}>
      <TextInput
        placeholder={t('inbox.placeholder')}
        placeholderTextColor="#777"
        multiline
        style={{
          minHeight: 180,
          borderRadius: 12,
          backgroundColor: '#17181c',
          color: '#fff',
          padding: 12,
        }}
        value={inboxInput}
        onChangeText={setInboxInput}
      />
      {voice.supported ? (
        <View style={{ gap: 6 }}>
          {voice.phase === 'recording' ? (
            <View style={{ gap: 4 }}>
              <Button title={t('inbox.voiceStop')} onPress={voice.stopAndTranscribe} color="#b91c1c" />
              <Text style={{ color: '#6b7280', fontSize: 12 }}>{t('inbox.voiceSegmentHint')}</Text>
            </View>
          ) : voice.phase === 'transcribing' ? (
            <Text style={{ color: '#9fa0a6' }}>{voice.voiceProgressLine ?? t('inbox.voiceTranscribing')}</Text>
          ) : (
            <Button title={t('inbox.voiceStart')} onPress={voice.startRecording} />
          )}
        </View>
      ) : null}
      <Button title={t('inbox.capture')} onPress={captureInboxLines} />
      <Text style={{ color: '#d1d5db', fontWeight: '600' }}>{t('inbox.guidedMode')}</Text>
      <Text style={{ color: '#9fa0a6' }}>{t('inbox.progressTitle')}</Text>
      <View style={{ height: 8, borderRadius: 999, backgroundColor: '#1f2937', overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(firstSessionProgress * 100, 3)}%`, height: '100%', backgroundColor: '#22c55e' }} />
      </View>
      <Text style={{ color: '#9fa0a6' }}>{t('inbox.progressHint', { count: capturedCount })}</Text>
      <Text style={{ color: '#d1d5db', fontWeight: '600' }}>{t('inbox.triggerListTitle')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
        {triggerCategoryKeys.map((key) => (
          <Text
            key={key}
            style={{
              color: '#d1d5db',
              backgroundColor: key === activeTriggerKey ? '#1d4ed8' : '#17181c',
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 999,
            }}
            onPress={() => setActiveTriggerIndex(triggerCategoryKeys.indexOf(key))}
          >
            {t(key)}
          </Text>
        ))}
        </View>
      </ScrollView>
      <View style={{ backgroundColor: '#111827', borderRadius: 12, padding: 10, gap: 8 }}>
        <Text style={{ color: '#d1d5db' }}>{t(`inbox.triggerPrompts.${activeTriggerShortKey}`)}</Text>
        <Button
          title={t('inbox.addPromptToInbox')}
          onPress={() => appendInboxLine(t(`inbox.triggerPrompts.${activeTriggerShortKey}`))}
        />
      </View>
      <Text style={{ color: '#d1d5db', fontWeight: '600' }}>{t('inbox.sortingTitle')}</Text>
      <View style={{ gap: 6 }}>
        <Button
          title={`${t('inbox.actionable')}: ${answers.actionable ? t('common.yes') : t('common.no')}`}
          onPress={() => setAnswers((prev) => ({ ...prev, actionable: !prev.actionable }))}
        />
        <Button
          title={`${t('inbox.thisWeek')}: ${answers.thisWeek ? t('common.yes') : t('common.no')}`}
          onPress={() => setAnswers((prev) => ({ ...prev, thisWeek: !prev.thisWeek }))}
        />
        <Button
          title={`${t('inbox.delegated')}: ${answers.delegated ? t('common.yes') : t('common.no')}`}
          onPress={() => setAnswers((prev) => ({ ...prev, delegated: !prev.delegated }))}
        />
        <Button
          title={`${t('inbox.multiStep')}: ${answers.multiStep ? t('common.yes') : t('common.no')}`}
          onPress={() => setAnswers((prev) => ({ ...prev, multiStep: !prev.multiStep }))}
        />
        <Button
          title={`${t('inbox.doNow')}: ${answers.doNow ? t('common.yes') : t('common.no')}`}
          onPress={() => setAnswers((prev) => ({ ...prev, doNow: !prev.doNow }))}
        />
        <Button
          title={`${t('inbox.hasTime')}: ${answers.hasTime ? t('common.yes') : t('common.no')}`}
          onPress={() => setAnswers((prev) => ({ ...prev, hasTime: !prev.hasTime }))}
        />
      </View>
      <Button title={t('inbox.sortFirst')} onPress={applyRouting} />
      {answers.multiStep ? (
        <View style={{ gap: 8 }}>
          <TextInput
            placeholder={t('inbox.outcome')}
            placeholderTextColor="#777"
            value={projectOutcome}
            onChangeText={setProjectOutcome}
            style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
          />
          <TextInput
            placeholder={t('inbox.firstAction')}
            placeholderTextColor="#777"
            value={projectFirstAction}
            onChangeText={setProjectFirstAction}
            style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
          />
        </View>
      ) : null}
      {isDoNowMode ? (
        <View style={{ gap: 8, backgroundColor: '#17181c', borderRadius: 12, padding: 12 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>{t('inbox.doNowTimer')}</Text>
          <Text style={{ color: '#d1d5db' }}>{t('inbox.seconds', { count: doNowSeconds })}</Text>
          <Button title={t('inbox.minus30')} onPress={() => setDoNowSeconds((s) => Math.max(0, s - 30))} />
          <Button title={t('inbox.plus30')} onPress={() => setDoNowSeconds((s) => s + 30)} />
          <Button title={t('inbox.markDone')} onPress={markDoNowFinished} />
        </View>
      ) : null}
      <Text style={{ color: '#9fa0a6' }}>{t('inbox.quickDoneCount', { count: quickDoneCount })}</Text>
      {inboxItems.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
