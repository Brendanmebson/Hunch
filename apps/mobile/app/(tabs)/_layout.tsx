import { Tabs } from 'expo-router';

/** The same five sections as the web app's tab bar. */
const TabsLayout = () => (
  <Tabs
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#0d5c3a',
      tabBarInactiveTintColor: '#4b5e53',
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      tabBarStyle: { minHeight: 56 },
    }}
  >
    <Tabs.Screen name="today" options={{ title: 'Today' }} />
    <Tabs.Screen name="season" options={{ title: 'Season' }} />
    <Tabs.Screen name="chat" options={{ title: 'Chat' }} />
    <Tabs.Screen name="groups" options={{ title: 'Groups' }} />
    <Tabs.Screen name="table" options={{ title: 'Table' }} />
  </Tabs>
);

export default TabsLayout;
