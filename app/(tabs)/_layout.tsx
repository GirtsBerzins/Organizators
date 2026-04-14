import { Tabs } from 'expo-router';
import i18n from 'i18next';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#111217' },
        tabBarActiveTintColor: '#f9fafb',
        tabBarInactiveTintColor: '#8b8d95',
      }}
    >
      <Tabs.Screen name="inbox" options={{ title: i18n.t('tabs.inbox') }} />
      <Tabs.Screen name="today" options={{ title: i18n.t('tabs.today') }} />
      <Tabs.Screen name="projects" options={{ title: i18n.t('tabs.projects') }} />
      <Tabs.Screen name="calendar" options={{ title: i18n.t('tabs.calendar') }} />
      <Tabs.Screen name="someday" options={{ title: i18n.t('tabs.someday') }} />
      <Tabs.Screen name="reference" options={{ title: i18n.t('tabs.reference') }} />
      <Tabs.Screen name="waiting-for" options={{ title: i18n.t('tabs.waiting') }} />
      <Tabs.Screen name="focus" options={{ title: i18n.t('tabs.focus') }} />
      <Tabs.Screen name="review" options={{ title: i18n.t('tabs.review') }} />
      <Tabs.Screen name="settings" options={{ title: i18n.t('tabs.settings') }} />
    </Tabs>
  );
}
