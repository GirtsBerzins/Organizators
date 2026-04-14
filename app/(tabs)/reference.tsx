import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function ReferenceScreen() {
  const items = useAppStore((s) => s.items.filter((item) => item.bucket === 'reference'));
  return (
    <Screen title="Reference" subtitle="Noderīga informācija, ar ko šobrīd nav jārīkojas.">
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
