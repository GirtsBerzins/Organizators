import { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { useAppStore } from '../../src/store/useAppStore';

export default function ProjectsScreen() {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [outcome, setOutcome] = useState('');
  const [firstAction, setFirstAction] = useState('');
  const projects = useAppStore((s) => s.projects);
  const addProject = useAppStore((s) => s.addProject);
  const runWeeklyStagnationReview = useAppStore((s) => s.runWeeklyStagnationReview);

  return (
    <Screen title={t('projects.title')} subtitle={t('projects.subtitle')}>
      <TextInput
        placeholder={t('projects.projectTitle')}
        placeholderTextColor="#777"
        value={title}
        onChangeText={setTitle}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      <TextInput
        placeholder={t('projects.outcome')}
        placeholderTextColor="#777"
        value={outcome}
        onChangeText={setOutcome}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      <TextInput
        placeholder={t('projects.firstAction')}
        placeholderTextColor="#777"
        value={firstAction}
        onChangeText={setFirstAction}
        style={{ borderRadius: 10, backgroundColor: '#17181c', color: '#fff', padding: 10 }}
      />
      <Button
        title={t('projects.create')}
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
      <Button title={t('projects.runReview')} onPress={runWeeklyStagnationReview} />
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
          <Text style={{ color: '#d1d5db' }}>{t('projects.outcomeLabel', { value: project.outcome })}</Text>
          <Text style={{ color: '#9fa0a6' }}>{t('projects.firstActionLabel', { value: project.firstAction })}</Text>
          {project.isStalled ? <Text style={{ color: '#fca5a5' }}>{t('projects.stalled')}</Text> : null}
        </View>
      ))}
    </Screen>
  );
}
