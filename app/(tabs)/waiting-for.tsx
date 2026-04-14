import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function WaitingForScreen() {
  const items = useAppStore((s) => s.items.filter((item) => item.bucket === 'waiting_for'));
  return (
    <Screen title="Waiting For" subtitle="Deleģētie uzdevumi, kur jāseko līdzi progresam.">
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
