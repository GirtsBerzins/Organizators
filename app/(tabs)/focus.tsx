import { useMemo } from 'react';
import { Button, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { getDeepWorkItems } from '../../src/features/focus/focusMode';
import { useAppStore } from '../../src/store/useAppStore';

export default function FocusScreen() {
  const { t } = useTranslation();
  const items = useAppStore((s) => s.items);
  const focusSession = useAppStore((s) => s.focusSession);
  const startFocusSession = useAppStore((s) => s.startFocusSession);
  const endFocusSession = useAppStore((s) => s.endFocusSession);
  const deepItems = useMemo(() => getDeepWorkItems(items), [items]);

  return (
    <Screen title={t('focus.title')} subtitle={t('focus.subtitle')}>
      <View
        style={{
          backgroundColor: focusSession?.active ? '#06070a' : 'transparent',
          borderRadius: 12,
          padding: 10,
          gap: 8,
        }}
      >
        <Button title={t('focus.start')} onPress={() => startFocusSession(3)} />
        <Button title={t('focus.end')} onPress={endFocusSession} />
        <Text style={{ color: '#d1d5db' }}>
          {focusSession?.active ? t('focus.activeUntil', { value: focusSession.endsAt }) : t('focus.inactive')}
        </Text>
        {deepItems.map((item) => (
          <TaskCard key={item.id} item={item} />
        ))}
      </View>
    </Screen>
  );
}
