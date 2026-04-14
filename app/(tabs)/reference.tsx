import { useMemo } from 'react';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../src/store/useAppStore';

export default function ReferenceScreen() {
  const { t } = useTranslation();
  const allItems = useAppStore((s) => s.items);
  const items = useMemo(() => allItems.filter((item) => item.bucket === 'reference'), [allItems]);
  return (
    <Screen title={t('reference.title')} subtitle={t('reference.subtitle')}>
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
