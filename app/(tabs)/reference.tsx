import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../src/store/useAppStore';

export default function ReferenceScreen() {
  const { t } = useTranslation();
  const items = useAppStore((s) => s.items.filter((item) => item.bucket === 'reference'));
  return (
    <Screen title={t('reference.title')} subtitle={t('reference.subtitle')}>
      {items.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
