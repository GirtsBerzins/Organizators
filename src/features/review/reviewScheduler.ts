import * as Notifications from 'expo-notifications';

const TEN_MINUTES = 10;
const FORTY_MINUTES = 40;

export function getReviewLabels() {
  return {
    daily: `Daily review (${TEN_MINUTES} min)`,
    weekly: `Weekly review (${FORTY_MINUTES} min)`,
  };
}

export async function scheduleDefaultReviews() {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily GTD Review',
      body: '10 minutes: clear Inbox and pick 1-2 top tasks.',
    },
    trigger: {
      hour: 19,
      minute: 0,
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
    },
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Weekly GTD Review',
      body: '40 minutes: project health check and stalled projects.',
    },
    trigger: {
      weekday: 1,
      hour: 18,
      minute: 0,
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
    },
  });
}
