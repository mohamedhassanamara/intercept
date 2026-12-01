import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { isUnlocked, type Milestone } from '@/domain/milestones';
import { formatCountdown } from '@/domain/time';
import { colors, font, radius, spacing } from '@/theme/theme';

type MilestoneCardProps = {
  milestone: Milestone;
  elapsedMs: number;
  isLast: boolean;
};

export function MilestoneCard({ milestone, elapsedMs, isLast }: MilestoneCardProps) {
  const [expanded, setExpanded] = useState(false);
  const unlocked = isUnlocked(milestone, elapsedMs);
  const status = unlocked ? 'Unlocked' : `Unlocks in ${formatCountdown(milestone.offsetMs - elapsedMs)}`;

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, unlocked && styles.dotOn]}>
          <Ionicons name={unlocked ? 'checkmark' : 'lock-closed'} size={14} color={unlocked ? colors.onPrimary : colors.textMuted} />
        </View>
        {!isLast ? <View style={[styles.line, unlocked && styles.lineOn]} /> : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${milestone.label}: ${milestone.title}. ${status}.`}
        accessibilityHint="Shows details and sources"
        onPress={() => setExpanded((e) => !e)}
        style={[styles.card, !unlocked && styles.cardLocked]}
      >
        <Text style={styles.label}>{milestone.label}</Text>
        <Text style={styles.title}>{milestone.title}</Text>
        <Text style={styles.summary}>{milestone.summary}</Text>
        <Text style={unlocked ? styles.unlocked : styles.countdown}>{status}</Text>

        {expanded ? (
          <Animated.View entering={FadeIn.duration(200)} style={styles.detail}>
            <Text style={styles.detailText}>{milestone.detail}</Text>
            {milestone.sources.map((source) => (
              <Text
                key={source.url}
                accessibilityRole="link"
                style={styles.source}
                onPress={() => void Linking.openURL(source.url)}
              >
                {source.name} ↗
              </Text>
            ))}
          </Animated.View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rail: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
  },
  lineOn: {
    backgroundColor: colors.primary,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  cardLocked: {
    opacity: 0.75,
  },
  label: {
    color: colors.primary,
    fontSize: font.small,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  summary: {
    color: colors.textMuted,
    fontSize: font.small,
    lineHeight: 19,
  },
  countdown: {
    color: colors.warning,
    fontSize: font.small,
    fontVariant: ['tabular-nums'],
  },
  unlocked: {
    color: colors.success,
    fontSize: font.small,
    fontWeight: '700',
  },
  detail: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  detailText: {
    color: colors.text,
    fontSize: font.small,
    lineHeight: 20,
  },
  source: {
    color: colors.primary,
    fontSize: font.small,
    textDecorationLine: 'underline',
  },
});
