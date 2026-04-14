import { Button, Text } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { getDeepWorkItems } from '../../src/features/focus/focusMode';
import { useAppStore } from '../../src/store/useAppStore';

export default function FocusScreen() {
  const items = useAppStore((s) => s.items);
  const focusSession = useAppStore((s) => s.focusSession);
  const startFocusSession = useAppStore((s) => s.startFocusSession);
  const endFocusSession = useAppStore((s) => s.endFocusSession);
  const deepItems = getDeepWorkItems(items);

  return (
    <Screen title="Peak Productivity Protection" subtitle="3-4h logs ar tikai deep-work uzdevumiem.">
      <Button title="Start 3h focus session" onPress={() => startFocusSession(3)} />
      <Button title="End focus session" onPress={endFocusSession} />
      <Text style={{ color: '#d1d5db' }}>
        {focusSession?.active ? `Active until ${focusSession.endsAt}` : 'No active session'}
      </Text>
      {deepItems.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
