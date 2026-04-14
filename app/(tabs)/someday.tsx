import { useMemo } from 'react';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../src/store/useAppStore';

export default function SomedayScreen() {
  const { t } = useTranslation();
  const allItems = useAppStore((s) => s.items);
  const items = useMemo(() => allItems.filter((item) => item.bucket === 'someday'), [allItems]);
  return (
    <Screen title={t('someday.title')} subtitle={t('someday.subtitle')}>
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
