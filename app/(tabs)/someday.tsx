import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function SomedayScreen() {
  const items = useAppStore((s) => s.items.filter((item) => item.bucket === 'someday'));
  return (
    <Screen title="Someday / Maybe" subtitle="Uzdevumi, kas nav šīs nedēļas prioritāte.">
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
