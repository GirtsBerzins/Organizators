import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Item } from '../types';

interface TaskCardProps {
  item: Item;
}

export const TaskCard = memo(function TaskCard({ item }: TaskCardProps) {
  const { t } = useTranslation();
  const energyKey = item.energyLevel === 'High Brain Power' ? 'taskMeta.energy.high' : 'taskMeta.energy.low';

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>
        {t(`taskMeta.bucket.${item.bucket}`)} | {t(`taskMeta.status.${item.status}`)} | {t(energyKey)}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { backgroundColor: '#17181c', borderRadius: 12, padding: 12, gap: 4 },
  title: { color: '#ffffff', fontSize: 16 },
  meta: { color: '#8b8d95', fontSize: 12, textTransform: 'uppercase' },
});
