import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { copy } from '@/copy/en';
import { countProfiles } from '@/repo/profiles';
import { color, space, type } from '@/theme/tokens';

/**
 * Root layout. Migrations run before any screen mounts, so every screen can
 * assume the schema is current.
 *
 * It also gates onboarding: with no profile there is nothing to show on the
 * burn screen, so the user is sent into the flow. Once a profile exists the
 * flow is skipped entirely (docs/02-mvp-scope.md F1).
 */
export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  // Text must not render before the faces are ready, or the first frame flashes
  // in the system font and reflows once Inter loads.
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{String(error.message)}</Text>
      </View>
    );
  }

  if (!success || !fontsLoaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={color.inkMuted} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <OnboardingGate />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: color.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
        <Stack.Screen name="plan" options={{ presentation: 'modal' }} />
        <Stack.Screen name="translations" options={{ presentation: 'modal' }} />
        <Stack.Screen name="share" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

/**
 * Redirects into onboarding when no profile exists.
 *
 * Rendered as a sibling of the Stack rather than wrapped around it, so the
 * navigator is already mounted when the redirect fires.
 */
function OnboardingGate() {
  const segments = useSegments();
  const inOnboarding = segments[0] === 'onboarding';

  useEffect(() => {
    // Re-check whenever the user leaves onboarding, so finishing the flow (or
    // deleting all data) lands them in the right place.
    if (inOnboarding) return;

    let active = true;
    countProfiles()
      .then((count) => {
        if (active && count === 0) router.replace('/onboarding/intro');
      })
      .catch(() => {
        // A read failure here should not trap the user on a blank screen; the
        // burn screen renders its own empty state if there is genuinely nothing.
      });

    return () => {
      active = false;
    };
  }, [inOnboarding]);

  return null;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.canvas,
    gap: space.s3,
    padding: space.s5,
  },
  errorText: {
    ...type.body,
    color: color.emberText,
    textAlign: 'center',
  },
});
