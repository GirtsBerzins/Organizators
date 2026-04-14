import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#111217' },
        tabBarActiveTintColor: '#f9fafb',
        tabBarInactiveTintColor: '#8b8d95',
      }}
    >
      <Tabs.Screen name="inbox" options={{ title: t('tabs.inbox') }} />
      <Tabs.Screen name="today" options={{ title: t('tabs.today') }} />
      <Tabs.Screen name="projects" options={{ title: t('tabs.projects') }} />
      <Tabs.Screen name="calendar" options={{ title: t('tabs.calendar') }} />
      <Tabs.Screen name="someday" options={{ title: t('tabs.someday') }} />
      <Tabs.Screen name="reference" options={{ title: t('tabs.reference') }} />
      <Tabs.Screen name="waiting-for" options={{ title: t('tabs.waiting') }} />
      <Tabs.Screen name="focus" options={{ title: t('tabs.focus') }} />
      <Tabs.Screen name="review" options={{ title: t('tabs.review') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  );
}
