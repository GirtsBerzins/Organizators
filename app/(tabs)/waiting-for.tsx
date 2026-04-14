import { useMemo } from 'react';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../src/store/useAppStore';

export default function WaitingForScreen() {
  const { t } = useTranslation();
  const allItems = useAppStore((s) => s.items);
  const items = useMemo(() => allItems.filter((item) => item.bucket === 'waiting_for'), [allItems]);
  return (
    <Screen title={t('waiting.title')} subtitle={t('waiting.subtitle')}>
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
