import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { EventRow } from '@/components/log/EventRow';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Section } from '@/components/Section';
import { computeProgress, formatPercent } from '@/domain/calc';
import type { CravingEvent } from '@/domain/types';
import { useNow } from '@/hooks/useNow';
import * as haptics from '@/services/haptics';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';

export default function LogScreen() {
  const settings = useAppStore((s) => s.settings);
  const events = useAppStore((s) => s.events);
  const logEvent = useAppStore((s) => s.logEvent);
  const removeEvent = useAppStore((s) => s.removeEvent);
  const now = useNow(60_000);
  const [undoId, setUndoId] = useState<number | null>(null);

  // Hide the undo bar 5 seconds after the latest log.
  useEffect(() => {
    if (undoId === null) return;
    const id = setTimeout(() => setUndoId(null), 5_000);
    return () => clearTimeout(id);
  }, [undoId]);

  if (!settings) return null;

  const progress = computeProgress(settings, events, now);
  const subtitle =
    progress.cravingsFaced === 0
      ? 'Every urge you ride counts.'
      : `${progress.resisted} of ${progress.cravingsFaced} cravings resisted · ${formatPercent(progress.smokeFreePct)} smoke-free`;

  async function logResisted() {
    const event = await logEvent({
      type: 'resisted',
      at: Date.now(),
      cigarettes: 0,
      trigger: null,
      missing: null,
      source: 'manual',
      note: null,
    });
    haptics.sessionComplete();
    setUndoId(event.id);
  }

  async function undo() {
    if (undoId === null) return;
    await removeEvent(undoId);
    setUndoId(null);
  }

  function confirmDelete(event: CravingEvent) {
    Alert.alert('Delete this entry?', 'Use this for mistakes. Slips are useful data, so keep real ones.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void removeEvent(event.id) },
    ]);
  }

  return (
    <Screen>
      <ScreenTitle title="Log" subtitle={subtitle} />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => void logResisted()}
          style={({ pressed }) => [styles.big, styles.resisted, pressed && styles.pressed]}
        >
          <Ionicons name="shield-checkmark" size={32} color={colors.onPrimary} />
          <Text style={styles.bigTextDark}>I resisted an urge</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/slip')}
          style={({ pressed }) => [styles.big, styles.slipped, pressed && styles.pressed]}
        >
          <Ionicons name="footsteps" size={32} color={colors.text} />
          <Text style={styles.bigTextLight}>I slipped</Text>
        </Pressable>
      </View>

      {undoId !== null ? (
        <View style={styles.undoBar} accessibilityLiveRegion="polite">
          <Text style={styles.undoText}>Logged. That one counts.</Text>
          <Text accessibilityRole="button" style={styles.undoAction} onPress={() => void undo()}>
            Undo
          </Text>
        </View>
      ) : null}

      <Text style={styles.rule}>Your timer never resets. Slips only adjust your success rate.</Text>

      <Section title="Recent" description="Long-press an entry to delete a mistake.">
        {events.length === 0 ? <Text style={styles.empty}>Nothing logged yet.</Text> : null}
        {events.slice(0, 30).map((event) => (
          <EventRow key={event.id} event={event} onLongPress={confirmDelete} />
        ))}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  big: {
    flex: 1,
    minHeight: 120,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  resisted: {
    backgroundColor: colors.primary,
  },
  slipped: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
  bigTextDark: {
    color: colors.onPrimary,
    fontSize: font.body,
    fontWeight: '800',
    textAlign: 'center',
  },
  bigTextLight: {
    color: colors.text,
    fontSize: font.body,
    fontWeight: '800',
    textAlign: 'center',
  },
  undoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primaryDim,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  undoText: {
    color: colors.text,
    fontSize: font.body,
  },
  undoAction: {
    color: colors.primary,
    fontSize: font.body,
    fontWeight: '800',
  },
  rule: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
  empty: {
    color: colors.textMuted,
    fontSize: font.small,
  },
});
