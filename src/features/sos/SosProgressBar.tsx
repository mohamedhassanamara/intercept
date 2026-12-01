import { StyleSheet, Text, View } from 'react-native';
import { phaseFraction, SOS_PHASES, SOS_TOTAL_MS } from '@/domain/sos';
import { formatCountdown } from '@/domain/time';
import { colors, font, spacing } from '@/theme/theme';

export function SosProgressBar({ elapsedMs }: { elapsedMs: number }) {
  const remaining = Math.max(0, SOS_TOTAL_MS - elapsedMs);
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${formatCountdown(remaining)} left in this session`}>
      <View style={styles.segments}>
        {SOS_PHASES.map((phase) => (
          <View key={phase.id} style={[styles.segment, { flex: phase.endMs - phase.startMs }]}>
            <View style={[styles.fill, { width: `${phaseFraction(phase, elapsedMs) * 100}%` }]} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {SOS_PHASES.map((phase) => (
          <Text key={phase.id} style={[styles.label, { flex: phase.endMs - phase.startMs }]}>
            {phase.title}
          </Text>
        ))}
      </View>
      <Text style={styles.remaining}>{formatCountdown(remaining)} left</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
    flex: 1,
  },
  segments: {
    flexDirection: 'row',
    gap: 4,
  },
  segment: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  labels: {
    flexDirection: 'row',
    gap: 4,
  },
  label: {
    color: colors.textMuted,
    fontSize: 11,
  },
  remaining: {
    color: colors.text,
    fontSize: font.small,
    fontVariant: ['tabular-nums'],
  },
});
