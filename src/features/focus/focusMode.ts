import { Item } from '../../types';

export function getDeepWorkItems(items: Item[]) {
  // Peak Productivity windows show only cognitively expensive tasks.
  return items.filter(
    (item) =>
      item.status === 'active' &&
      item.focusLevel === 'deep' &&
      item.energyLevel === 'High Brain Power',
  );
}

export function createFocusWindow(hours = 3) {
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + hours * 60 * 60 * 1000);
  return {
    id: `focus-${startsAt.getTime()}`,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    active: true,
  };
}
