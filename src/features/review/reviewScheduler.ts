import * as Notifications from 'expo-notifications';
import i18n from 'i18next';

const TEN_MINUTES = 10;
const FORTY_MINUTES = 40;

export function getReviewLabels() {
  return {
    daily: i18n.t('review.dailyLabel', { minutes: TEN_MINUTES }),
    weekly: i18n.t('review.weeklyLabel', { minutes: FORTY_MINUTES }),
  };
}

export async function scheduleDefaultReviews() {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('review.dailyNotificationTitle'),
      body: i18n.t('review.dailyNotificationBody'),
    },
    trigger: {
      hour: 19,
      minute: 0,
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
    },
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('review.weeklyNotificationTitle'),
      body: i18n.t('review.weeklyNotificationBody'),
    },
    trigger: {
      weekday: 1,
      hour: 18,
      minute: 0,
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
    },
  });
}
