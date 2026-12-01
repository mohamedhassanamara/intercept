import { StyleSheet, Text, View } from 'react-native';
import type { MilestoneProgress } from '@/domain/milestones';
import { formatCountdown } from '@/domain/time';
import { colors, font, radius, spacing } from '@/theme/theme';

export function NextMilestoneCard({ progress }: { progress: MilestoneProgress }) {
  const pct = Math.round(progress.fraction * 100);
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`Next milestone ${progress.next.label}, ${progress.next.title}. ${pct} percent there. ${formatCountdown(progress.remainingMs)} to go.`}
    >
      <Text style={styles.kicker}>Next milestone · {progress.next.label}</Text>
      <Text style={styles.title}>{progress.next.title}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
      <Text style={styles.countdown}>{formatCountdown(progress.remainingMs)} to go</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  kicker: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  countdown: {
    color: colors.primary,
    fontSize: font.small,
    fontVariant: ['tabular-nums'],
  },
});
