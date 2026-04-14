import { useState } from 'react';
import { Alert, Button, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function TodayScreen() {
  const [nextAction, setNextAction] = useState('');
  const items = useAppStore((s) =>
    s.items.filter((item) => item.bucket === 'today' && item.status === 'active'),
  );
  const completeTodayTask = useAppStore((s) => s.completeTodayTask);
  const setItemEnergyLevel = useAppStore((s) => s.setItemEnergyLevel);

  return (
    <Screen
      title="Today"
      subtitle="Operatīvie uzdevumi. Pabeidzot projekta soli, ievadi nākamo konkrēto darbību."
    >
      <TextInput
        placeholder="Next action for selected project task..."
        placeholderTextColor="#777"
        value={nextAction}
        onChangeText={setNextAction}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      {items.map((item) => (
        <View key={item.id} style={{ gap: 8 }}>
          <TaskCard item={item} />
          <Button
            title="Set High Brain Power"
            onPress={() => setItemEnergyLevel(item.id, 'High Brain Power')}
          />
          <Button
            title="Set Low Brain Power"
            onPress={() => setItemEnergyLevel(item.id, 'Low Brain Power')}
          />
          <Button
            title="Complete task"
            onPress={() => {
              completeTodayTask(item.id, nextAction);
              Alert.alert('Done', 'Task completed. Next action was added when provided.');
              setNextAction('');
            }}
          />
        </View>
      ))}
    </Screen>
  );
}
