import { Alert, Button, Text } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { getReviewLabels, scheduleDefaultReviews } from '../../src/features/review/reviewScheduler';

export default function ReviewScreen() {
  const labels = getReviewLabels();

  const schedule = async () => {
    try {
      await scheduleDefaultReviews();
      Alert.alert('Scheduled', 'Daily and weekly reminders are enabled.');
    } catch (error) {
      Alert.alert('Notification error', 'Enable notification permissions on the device.');
    }
  };

  return (
    <Screen title="Review System" subtitle="Automātiski atgādinājumi ikdienas un iknedēļas pārskatam.">
      <Text style={{ color: '#d1d5db' }}>{labels.daily}</Text>
      <Text style={{ color: '#d1d5db' }}>{labels.weekly}</Text>
      <Button title="Schedule reminder notifications" onPress={schedule} />
    </Screen>
  );
}
