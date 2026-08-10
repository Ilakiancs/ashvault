import { format, parseISO } from 'date-fns';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { GhostButton } from '@/components/GhostButton';
import { ProgressBar } from '@/components/ProgressBar';
import { copy } from '@/copy/en';
import type { PlanView } from '@/repo/planView';
import { color, font, space, type } from '@/theme/tokens';

type TaperCardProps = {
  view: PlanView;
  onAdjust: () => void;
};

/**
 * Today's taper state (5.3).
 *
 * Going over the allowance is reported as a neutral count — never a red state,
 * never the words "failed" or "broke" (docs/02-mvp-scope.md F4). The card shows
 * counts only; money lives on the hero, so no metric appears twice.
 */
export function TaperCard({ view, onAdjust }: TaperCardProps) {
  const over = view.overToday > 0;

  // Progress through the plan itself, not through today's allowance.
  const progress = view.totalWeeks > 0 ? view.weekNumber / view.totalWeeks : 0;

  return (
    <Card>
      <View style={styles.headerRow}>
        <Text style={styles.week}>
          {copy.taper.weekOf(view.weekNumber, view.totalWeeks)}
        </Text>
        <Text style={styles.allowance}>
          {copy.taper.allowanceToday(view.allowanceToday)}
        </Text>
      </View>

      <Text style={styles.count}>
        {over
          ? copy.taper.over(view.overToday)
          : view.remainingToday === 0
            ? copy.taper.noneLeft
            : copy.taper.remainingToday(view.remainingToday, view.allowanceToday)}
      </Text>

      <ProgressBar progress={progress} />

      {view.nextStepDate ? (
        <Text style={styles.next}>
          {copy.taper.nextStepDown(
            format(parseISO(view.nextStepDate), 'd MMM'),
            view.nextStepAllowance,
          )}
        </Text>
      ) : null}

      {/* An offer, not a verdict: the plan bends to reality, never breaks. */}
      {view.offerAdjust ? (
        <View style={styles.adjust}>
          <Text style={styles.adjustText}>{copy.taper.adjustOffer}</Text>
          <GhostButton label={copy.taper.adjustAction} onPress={onAdjust} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.s2,
  },
  week: {
    ...type.label,
    color: color.inkMuted,
  },
  allowance: {
    ...type.label,
    ...font.tabularNums,
    color: color.inkMuted,
  },
  count: {
    ...type.heading,
    ...font.tabularNums,
    color: color.ink,
    marginBottom: space.s3,
  },
  next: {
    ...type.bodySmall,
    color: color.inkMuted,
    marginTop: space.s3,
  },
  adjust: {
    gap: space.s3,
    marginTop: space.s4,
  },
  adjustText: {
    ...type.bodySmall,
    color: color.inkMuted,
  },
});
