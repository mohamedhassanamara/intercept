import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { isUnlocked, type Milestone } from '@/domain/milestones';
import { formatCountdown } from '@/domain/time';
import { documentFileExists, documentFileUri } from '@/services/media';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';

type MilestoneCardProps = {
  milestone: Milestone;
  elapsedMs: number;
  isLast: boolean;
};

export function MilestoneCard({ milestone, elapsedMs, isLast }: MilestoneCardProps) {
  const [expanded, setExpanded] = useState(false);
  const selfie = useAppStore((s) => s.selfies[milestone.id]);
  const removeSelfie = useAppStore((s) => s.removeSelfie);
  const unlocked = isUnlocked(milestone, elapsedMs);
  const status = unlocked ? 'Unlocked' : `Unlocks in ${formatCountdown(milestone.offsetMs - elapsedMs)}`;
  const selfieOk = selfie !== undefined && documentFileExists(selfie.uri);

  function openCamera() {
    router.push({ pathname: '/selfie/[milestoneId]', params: { milestoneId: milestone.id } });
  }

  function confirmRemove() {
    Alert.alert('Remove this selfie?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => void removeSelfie(milestone.id) },
    ]);
  }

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

        {unlocked ? (
          selfieOk && selfie ? (
            <View style={styles.selfieRow}>
              <Image
                source={{ uri: documentFileUri(selfie.uri) }}
                style={styles.thumb}
                accessibilityLabel={`Your selfie for ${milestone.label}`}
              />
              <View style={styles.selfieActions}>
                <Text style={styles.selfieDate}>{new Date(selfie.takenAt).toLocaleDateString()}</Text>
                <Text accessibilityRole="button" style={styles.link} onPress={openCamera}>
                  Retake
                </Text>
                <Text accessibilityRole="button" style={styles.linkMuted} onPress={confirmRemove}>
                  Remove
                </Text>
              </View>
            </View>
          ) : (
            <Text accessibilityRole="button" style={styles.link} onPress={openCamera}>
              📸 Take a milestone selfie
            </Text>
          )
        ) : null}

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
  row: { flexDirection: 'row', gap: spacing.md },
  rail: { width: 28, alignItems: 'center' },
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
  dotOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  line: { flex: 1, width: 2, backgroundColor: colors.border },
  lineOn: { backgroundColor: colors.primary },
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
  cardLocked: { opacity: 0.75 },
  label: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  summary: { color: colors.textMuted, fontSize: font.small, lineHeight: 19 },
  countdown: { color: colors.warning, fontSize: font.small, fontVariant: ['tabular-nums'] },
  unlocked: { color: colors.success, fontSize: font.small, fontWeight: '700' },
  selfieRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  thumb: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: colors.primary },
  selfieActions: { gap: spacing.xs },
  selfieDate: { color: colors.textMuted, fontSize: font.small },
  link: { color: colors.primary, fontSize: font.small, fontWeight: '700', marginTop: spacing.xs },
  linkMuted: { color: colors.textMuted, fontSize: font.small },
  detail: { marginTop: spacing.sm, gap: spacing.sm },
  detailText: { color: colors.text, fontSize: font.small, lineHeight: 20 },
  source: { color: colors.primary, fontSize: font.small, textDecorationLine: 'underline' },
});
