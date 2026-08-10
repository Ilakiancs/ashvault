import { router } from 'expo-router';

/**
 * Go back, or fall back to a known destination.
 *
 * Screens in this app are reached two ways: PUSHED (a back entry exists) and
 * REPLACED into (none does — the onboarding gate and the reveal both replace).
 * Calling `router.back()` unconditionally fails in the second case: the
 * navigator logs "The action 'GO_BACK' was not handled by any navigator" and
 * the screen never dismisses, so the button appears broken.
 *
 * `fallback` is where to go when there is no history — usually the burn screen.
 */
export function goBackOr(fallback: '/' | '/onboarding/intro' = '/'): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(fallback);
  }
}
