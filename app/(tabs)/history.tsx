import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '@/copy/en';
import { color, space, type } from '@/theme/tokens';

/** History screen. PHASE 0 PLACEHOLDER — Phase 1 builds the grouped day list (F7). */
export default function HistoryScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.body}>
        <Text style={styles.title}>{copy.history.title}</Text>
        <Text style={styles.empty}>{copy.history.empty}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.canvas,
  },
  body: {
    flex: 1,
    paddingHorizontal: space.s5,
    paddingTop: space.s6,
    gap: space.s3,
  },
  title: {
    ...type.title,
    color: color.ink,
  },
  empty: {
    ...type.body,
    color: color.inkMuted,
  },
});
