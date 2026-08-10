import { Tabs } from 'expo-router';
import { CalendarDays, Flame, Settings } from 'lucide-react-native';

import { copy } from '@/copy/en';
import { color, type } from '@/theme/tokens';

/** Icons are lucide outline, 20–24px, single colour (docs/04-ui-ux.md §2). */
const ICON_SIZE = 22;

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
      <Tabs.Screen
        name="index"
        options={{
          title: copy.tabs.home,
          tabBarIcon: ({ color: tint }) => <Flame size={ICON_SIZE} color={tint} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: copy.tabs.history,
          tabBarIcon: ({ color: tint }) => <CalendarDays size={ICON_SIZE} color={tint} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: copy.tabs.settings,
          tabBarIcon: ({ color: tint }) => <Settings size={ICON_SIZE} color={tint} />,
        }}
      />
    </Tabs>
  );
}
