import { StyleSheet, Text, View } from 'react-native';
import { Item } from '../types';

interface TaskCardProps {
  item: Item;
}

export function TaskCard({ item }: TaskCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {item.bucket} | {item.status} | {item.energyLevel ?? 'Low Brain Power'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#17181c', borderRadius: 12, padding: 12, gap: 4 },
  title: { color: '#ffffff', fontSize: 16 },
  meta: { color: '#8b8d95', fontSize: 12, textTransform: 'uppercase' },
});
