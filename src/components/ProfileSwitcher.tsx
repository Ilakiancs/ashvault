import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { Profile } from '@/db/schema';
import { color, radius, space, touch, type } from '@/theme/tokens';

type ProfileSwitcherProps = {
  profiles: Profile[];
  activeId: string;
  onSelect: (profileId: string) => void;
};

/**
 * Small pill row for switching between habits. Renders nothing with a single
 * profile — a switcher with one option is just noise (docs/04-ui-ux.md S2).
 */
export function ProfileSwitcher({ profiles, activeId, onSelect }: ProfileSwitcherProps) {
  if (profiles.length < 2) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {profiles.map((profile) => {
        const active = profile.id === activeId;
        return (
          <Pressable
            key={profile.id}
            onPress={() => onSelect(profile.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={profile.productLabel}
            style={({ pressed }) => [
              styles.pill,
              active && styles.pillActive,
              pressed && !active && styles.pillPressed,
            ]}
          >
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {profile.productLabel}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: space.s2,
    paddingRight: space.s5,
  },
  pill: {
    minHeight: touch.minTarget,
    justifyContent: 'center',
    paddingHorizontal: space.s4,
    borderRadius: radius.button,
    backgroundColor: color.surface,
  },
  pillActive: {
    backgroundColor: color.ink,
  },
  pillPressed: {
    backgroundColor: color.surfacePressed,
  },
  label: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
  labelActive: {
    color: color.onAccent,
  },
});
