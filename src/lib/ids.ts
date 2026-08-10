import { getRandomValues } from 'expo-crypto';
import { monotonicFactory } from 'ulid';

/**
 * ULID generation for the app.
 *
 * `ulid` looks for `crypto.getRandomValues` (browser) then Node's `crypto`, and
 * finds neither in React Native — so its default PRNG resolves to undefined and
 * throws "undefined is not a function" the first time an id is generated.
 *
 * We supply expo-crypto's CSPRNG explicitly. Letting ulid fall back to its
 * insecure `Math.random()` path would also work, but ids are primary keys on an
 * append-only ledger; a weak source risks collisions we could never repair.
 *
 * `monotonicFactory` additionally guarantees that two ids created in the same
 * millisecond still sort in creation order — which is what lets ULID primary-key
 * order stand in for time order on `log_events`.
 */
function prng(): number {
  const buffer = new Uint8Array(1);
  getRandomValues(buffer);
  // ulid expects a float in [0, 1).
  return (buffer[0] ?? 0) / 0xff;
}

const generate = monotonicFactory(prng);

/** A new ULID. The only id source in the app. */
export function newId(): string {
  return generate();
}
