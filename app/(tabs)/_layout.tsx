import { Tabs } from 'expo-router';

import { copy } from '@/copy/en';
import { color, type } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.ink,
        tabBarInactiveTintColor: color.inkMuted,
        tabBarStyle: {
          // Chrome sits on the app canvas rather than announcing itself with a
          // hard divider.
          backgroundColor: color.canvas,
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarLabelStyle: {
          ...type.caption,
        },
        sceneStyle: {
          backgroundColor: color.canvas,
        },
        // Tabs cross-fade rather than slide: they are peers, not a sequence.
        animation: 'fade',
      }}
    >
      <Tabs.Screen name="index" options={{ title: copy.tabs.home }} />
      <Tabs.Screen name="history" options={{ title: copy.tabs.history }} />
      <Tabs.Screen name="settings" options={{ title: copy.tabs.settings }} />
    </Tabs>
  );
}
