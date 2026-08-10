import { Stack } from 'expo-router';

import { color } from '@/theme/tokens';

/** Profile editing stack, presented modally from settings. */
export default function ProfileLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.canvas },
      }}
    />
  );
}
