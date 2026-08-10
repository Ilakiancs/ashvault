/**
 * Development-only performance instrumentation.
 *
 * The budgets in docs/03-architecture.md (log write < 100ms, burn screen render
 * < 500ms at 10k rows) can only be measured on a real device, so the app has to
 * report them itself. This is the one sanctioned place that writes to the
 * console, and it is compiled out of release builds by the `__DEV__` guard —
 * the "no console.log in committed code" rule exists to stop stray debugging,
 * not deliberate instrumentation.
 *
 * Read the output with:
 *   adb logcat -s ReactNativeJS:V | grep "perf:"
 */

/** Times an async operation and reports it. Returns whatever the work returns. */
export async function measure<T>(label: string, work: () => Promise<T>): Promise<T> {
  if (!__DEV__) return work();

  const started = Date.now();
  try {
    return await work();
  } finally {
    const elapsed = Date.now() - started;
    // eslint-disable-next-line no-console
    console.log(`perf: ${label} ${elapsed}ms`);
  }
}

/** Reports a duration the caller measured itself. */
export function report(label: string, elapsedMs: number): void {
  if (!__DEV__) return;
  // eslint-disable-next-line no-console
  console.log(`perf: ${label} ${Math.round(elapsedMs)}ms`);
}
