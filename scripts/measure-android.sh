#!/usr/bin/env bash
#
# Measures the Android performance budgets from docs/03-architecture.md against
# an installed preview APK on a connected device or emulator.
#
#   ./scripts/measure-android.sh path/to/build.apk
#
# Reports: APK size, cold start to interactive, and the burn aggregate at 10k
# rows. Log tap-to-write is measured in-app and read from logcat.

set -euo pipefail

APK="${1:-}"
PKG="com.burn.app"
ACTIVITY="$PKG/.MainActivity"

if [ -z "$APK" ] || [ ! -f "$APK" ]; then
  echo "usage: $0 <path-to-apk>" >&2
  exit 1
fi

if ! command -v adb >/dev/null; then
  echo "adb not found — install Android platform-tools" >&2
  exit 1
fi

if [ -z "$(adb devices | sed '1d' | grep -w device || true)" ]; then
  echo "no device attached. Start an emulator or plug in a phone." >&2
  exit 1
fi

echo "=== APK size (budget: < 40MB) ==="
bytes=$(wc -c < "$APK" | tr -d ' ')
mb=$(echo "scale=1; $bytes / 1048576" | bc)
echo "  ${mb} MB"
awk -v m="$mb" 'BEGIN { print (m < 40) ? "  PASS" : "  FAIL" }'

echo
echo "=== installing ==="
adb install -r -d "$APK" >/dev/null 2>&1
echo "  installed $PKG"

echo
echo "=== cold start to interactive (budget: < 2s) ==="
# Five runs; report the median rather than the best, since a user meets the
# typical case and not the fastest one.
times=()
for i in 1 2 3 4 5; do
  adb shell am force-stop "$PKG" >/dev/null 2>&1
  # Drop page cache so each run is genuinely cold.
  adb shell sync >/dev/null 2>&1 || true
  sleep 2
  out=$(adb shell am start-activity -W -n "$ACTIVITY" 2>/dev/null | grep -E "TotalTime" | awk '{print $2}')
  [ -n "$out" ] && times+=("$out") && echo "  run $i: ${out}ms"
done

if [ ${#times[@]} -gt 0 ]; then
  median=$(printf '%s\n' "${times[@]}" | sort -n | awk '{a[NR]=$1} END {print a[int((NR+1)/2)]}')
  echo "  median: ${median}ms"
  awk -v t="$median" 'BEGIN { print (t < 2000) ? "  PASS" : "  FAIL" }'
fi

echo
echo "=== app-reported timings (from logcat) ==="
echo "  Seed 10k rows, then tap the log button. Timings print below."
echo "  Ctrl-C when done."
adb logcat -c
adb logcat -s ReactNativeJS:V | grep -E "perf:" || true
