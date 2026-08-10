import { Stack } from 'expo-router';

import { color } from '@/theme/tokens';

/** Plan creation stack, presented modally from the burn screen. */
export default function PlanLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.canvas },
      }}
    />
  );
}
