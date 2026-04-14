import { useMemo, useState } from 'react';
import { Alert, Button, Text, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { TaskCard } from '../../src/components/TaskCard';
import { SortingAnswers } from '../../src/features/sorting/sortingWizard';
import { useAppStore } from '../../src/store/useAppStore';

const triggerCategories = [
  'Veselība',
  'Darbs',
  'Finanses',
  'Solījumi citiem',
  'Mājas uzturēšana',
  'Neatbildētas ziņas',
];

const defaultAnswers: SortingAnswers = {
  actionable: true,
  thisWeek: true,
  delegated: false,
  multiStep: false,
  doNow: false,
  hasTime: false,
};

export default function InboxScreen() {
  const [answers, setAnswers] = useState<SortingAnswers>(defaultAnswers);
  const [isDoNowMode, setIsDoNowMode] = useState(false);
  const [doNowSeconds, setDoNowSeconds] = useState(120);
  const captureInboxLines = useAppStore((s) => s.captureInboxLines);
  const inboxInput = useAppStore((s) => s.inboxInput);
  const setInboxInput = useAppStore((s) => s.setInboxInput);
  const routeInboxItem = useAppStore((s) => s.routeInboxItem);
  const inboxItems = useAppStore((s) => s.items.filter((item) => item.bucket === 'inbox'));
  const quickDoneCount = useAppStore((s) => s.quickDoneCount);

  const firstInboxItem = useMemo(() => inboxItems[0], [inboxItems]);

  const applyRouting = () => {
    if (!firstInboxItem) {
      return;
    }
    const result = routeInboxItem(firstInboxItem.id, answers);
    if (result === 'do_now') {
      setIsDoNowMode(true);
      setDoNowSeconds(120);
      Alert.alert('Do Now režīms', 'Šis uzdevums tiek veikts uzreiz un netiek glabāts mapēs.');
      return;
    }
    Alert.alert('Sorted', `Item moved to ${result}`);
  };

  const markDoNowFinished = () => {
    setIsDoNowMode(false);
    setDoNowSeconds(120);
    Alert.alert('Pabeigts', '2-minūšu uzdevums pabeigts (Inbox -> Done, bez glabāšanas mapēs).');
  };

  return (
    <Screen
      title="Head-Emptying Mode"
      subtitle="Ievadi daudz punktu reizē (katru jaunā rindā), šķiro pēc tam."
    >
      <TextInput
        placeholder="One thought per line..."
        placeholderTextColor="#777"
        multiline
        style={{
          minHeight: 180,
          borderRadius: 12,
          backgroundColor: '#17181c',
          color: '#fff',
          padding: 12,
        }}
        value={inboxInput}
        onChangeText={setInboxInput}
      />
      <Button title="Capture to Inbox" onPress={captureInboxLines} />
      <Text style={{ color: '#d1d5db', fontWeight: '600' }}>Trigger List (Inspiration)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {triggerCategories.map((category) => (
          <Text
            key={category}
            style={{
              color: '#d1d5db',
              backgroundColor: '#17181c',
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 999,
            }}
          >
            {category}
          </Text>
        ))}
      </View>
      <Text style={{ color: '#d1d5db', fontWeight: '600' }}>Sorting Wizard (first inbox item)</Text>
      <View style={{ gap: 6 }}>
        <Button
          title={`Actionable: ${answers.actionable ? 'Yes' : 'No'}`}
          onPress={() => setAnswers((prev) => ({ ...prev, actionable: !prev.actionable }))}
        />
        <Button
          title={`This week: ${answers.thisWeek ? 'Yes' : 'No'}`}
          onPress={() => setAnswers((prev) => ({ ...prev, thisWeek: !prev.thisWeek }))}
        />
        <Button
          title={`Delegated: ${answers.delegated ? 'Yes' : 'No'}`}
          onPress={() => setAnswers((prev) => ({ ...prev, delegated: !prev.delegated }))}
        />
        <Button
          title={`Multi-step: ${answers.multiStep ? 'Yes' : 'No'}`}
          onPress={() => setAnswers((prev) => ({ ...prev, multiStep: !prev.multiStep }))}
        />
        <Button
          title={`Do now in 2-5 min: ${answers.doNow ? 'Yes' : 'No'}`}
          onPress={() => setAnswers((prev) => ({ ...prev, doNow: !prev.doNow }))}
        />
        <Button
          title={`Has exact time: ${answers.hasTime ? 'Yes' : 'No'}`}
          onPress={() => setAnswers((prev) => ({ ...prev, hasTime: !prev.hasTime }))}
        />
      </View>
      <Button title="Sort first Inbox item" onPress={applyRouting} />
      {isDoNowMode ? (
        <View style={{ gap: 8, backgroundColor: '#17181c', borderRadius: 12, padding: 12 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Do Now Timer</Text>
          <Text style={{ color: '#d1d5db' }}>{doNowSeconds}s</Text>
          <Button title="-30s" onPress={() => setDoNowSeconds((s) => Math.max(0, s - 30))} />
          <Button title="+30s" onPress={() => setDoNowSeconds((s) => s + 30)} />
          <Button title="Mark done now" onPress={markDoNowFinished} />
        </View>
      ) : null}
      <Text style={{ color: '#9fa0a6' }}>Quick done count: {quickDoneCount}</Text>
      {inboxItems.map((item) => (
        <TaskCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}
