import { Stack } from 'expo-router';

import { useReducedMotion } from '@/components/useReducedMotion';
import { duration } from '@/lib/motion';
import { color } from '@/theme/tokens';

/**
 * Onboarding stack. Grouping the steps under one layout gives the flow its own
 * back stack, so stepping back never pops out to the tabs mid-flow.
 */
export default function OnboardingLayout() {
  const reduced = useReducedMotion();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.canvas },
        // Questions slide in from the right and out to the left, so the flow
        // reads as forward movement. Reduced motion cuts instead.
        animation: reduced ? 'none' : 'slide_from_right',
        animationDuration: duration.element,
      }}
    >
      {/* The reveal is a destination, not another question — it fades up rather
          than sliding, so it does not read as "step five". */}
      <Stack.Screen
        name="reveal"
        options={{ animation: reduced ? 'none' : 'fade', gestureEnabled: false }}
      />
    </Stack>
  );
}
