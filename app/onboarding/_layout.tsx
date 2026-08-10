import { Stack } from 'expo-router';

import { color } from '@/theme/tokens';

/**
 * Onboarding stack. Grouping the steps under one layout gives the flow its own
 * back stack, so stepping back never pops out to the tabs mid-flow.
 */
export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.canvas },
      }}
    />
  );
}
