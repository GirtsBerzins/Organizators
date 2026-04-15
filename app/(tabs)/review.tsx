import { useMemo } from 'react';
import { Alert, Button, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { getReviewLabels, scheduleDefaultReviews } from '../../src/features/review/reviewScheduler';
import { useAppStore } from '../../src/store/useAppStore';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export default function ReviewScreen() {
  const { t } = useTranslation();
  const labels = getReviewLabels();
  const items = useAppStore((s) => s.items);
  const projects = useAppStore((s) => s.projects);
  const moveIncompleteByDays = useAppStore((s) => s.moveIncompleteByDays);
  const completedThisWeek = useMemo(() => {
    const cutoff = Date.now() - WEEK_MS;
    return items.filter(
      (item) => item.status === 'completed' && new Date(item.createdAt).getTime() >= cutoff,
    ).length;
  }, [items]);
  const stalledCount = useMemo(() => projects.filter((p) => p.isStalled).length, [projects]);

  const schedule = async () => {
    try {
      await scheduleDefaultReviews();
      Alert.alert(t('review.scheduledTitle'), t('review.scheduledBody'));
    } catch (error) {
      Alert.alert(t('review.errorTitle'), t('review.errorBody'));
    }
  };

  return (
    <Screen title={t('review.title')} subtitle={t('review.subtitle')}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: stalledCount > 0 ? '#ef4444' : '#22c55e' }} />
        <Text style={{ color: '#d1d5db' }}>{t('review.stalledProjects', { count: stalledCount })}</Text>
      </View>
      <Text style={{ color: '#d1d5db' }}>{labels.daily}</Text>
      <Text style={{ color: '#d1d5db' }}>{labels.weekly}</Text>
      <Text style={{ color: '#d1d5db', fontWeight: '600' }}>{t('review.dailyActions')}</Text>
      <Button title={t('review.moveTomorrow')} onPress={() => moveIncompleteByDays(1)} />
      <Button title={t('review.moveNextWeek')} onPress={() => moveIncompleteByDays(7)} />
      <Button title={t('review.schedule')} onPress={schedule} />
      <Text style={{ color: '#34d399', fontWeight: '700' }}>{t('review.weeklyStats', { count: completedThisWeek })}</Text>
    </Screen>
  );
}
