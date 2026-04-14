import { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { useAppStore } from '../../src/store/useAppStore';

export default function ProjectsScreen() {
  const [title, setTitle] = useState('');
  const [outcome, setOutcome] = useState('');
  const [firstAction, setFirstAction] = useState('');
  const projects = useAppStore((s) => s.projects);
  const addProject = useAppStore((s) => s.addProject);
  const runWeeklyStagnationReview = useAppStore((s) => s.runWeeklyStagnationReview);

  return (
    <Screen title="Projects" subtitle="Katram projektam vajag gala rezultātu un pirmo fizisko soli.">
      <TextInput
        placeholder="Project title"
        placeholderTextColor="#777"
        value={title}
        onChangeText={setTitle}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      <TextInput
        placeholder="Outcome"
        placeholderTextColor="#777"
        value={outcome}
        onChangeText={setOutcome}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      <TextInput
        placeholder="First physical action"
        placeholderTextColor="#777"
        value={firstAction}
        onChangeText={setFirstAction}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      <Button
        title="Create project + push first action to Today"
        onPress={() => {
          if (!title.trim() || !outcome.trim() || !firstAction.trim()) {
            return;
          }
          addProject(title, outcome, firstAction);
          setTitle('');
          setOutcome('');
          setFirstAction('');
        }}
      />
      <Button title="Run weekly stagnation review" onPress={runWeeklyStagnationReview} />
      {projects.map((project) => (
        <View
          key={project.id}
          style={{
            backgroundColor: project.isStalled ? '#3b1111' : '#17181c',
            borderRadius: 12,
            padding: 12,
            gap: 4,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>{project.title}</Text>
          <Text style={{ color: '#d1d5db' }}>Outcome: {project.outcome}</Text>
          <Text style={{ color: '#9fa0a6' }}>First action: {project.firstAction}</Text>
          {project.isStalled ? <Text style={{ color: '#fca5a5' }}>Stalled: no active step.</Text> : null}
        </View>
      ))}
    </Screen>
  );
}
