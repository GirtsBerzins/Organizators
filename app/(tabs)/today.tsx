import { useMemo, useState } from 'react';
import { Alert, Button, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function TodayScreen() {
  const { t } = useTranslation();
  const [nextAction, setNextAction] = useState('');
  const allItems = useAppStore((s) => s.items);
  const items = useMemo(
    () => allItems.filter((item) => item.bucket === 'today' && item.status === 'active'),
    [allItems],
  );
  const completeTodayTask = useAppStore((s) => s.completeTodayTask);
  const setItemEnergyLevel = useAppStore((s) => s.setItemEnergyLevel);

  return (
    <Screen title={t('today.title')} subtitle={t('today.subtitle')}>
      <TextInput
        placeholder={t('today.nextActionPlaceholder')}
        placeholderTextColor="#777"
        value={nextAction}
        onChangeText={setNextAction}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      {items.map((item) => (
        <View key={item.id} style={{ gap: 8 }}>
          <TaskCard item={item} />
          <Button
            title={t('today.setHigh')}
            onPress={() => setItemEnergyLevel(item.id, 'High Brain Power')}
          />
          <Button
            title={t('today.setLow')}
            onPress={() => setItemEnergyLevel(item.id, 'Low Brain Power')}
          />
          <Button
            title={t('today.complete')}
            onPress={() => {
              completeTodayTask(item.id, nextAction);
              Alert.alert(t('today.doneTitle'), t('today.doneBody'));
              setNextAction('');
            }}
          />
        </View>
      ))}
    </Screen>
  );
}
