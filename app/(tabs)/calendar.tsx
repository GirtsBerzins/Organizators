import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function CalendarScreen() {
  const items = useAppStore((s) => s.items.filter((item) => item.bucket === 'calendar'));
  return (
    <Screen title="Calendar" subtitle="Tikai uzdevumi ar konkrētu datumu/laiku.">
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
