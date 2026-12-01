import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { StatCard } from '@/components/StatCard';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';
import { useEffect, useState } from 'react';
import { countEventsByType } from '@/db/repository';

export default function LogScreen() {
  const events = useAppStore((s) => s.events);
  const logEvent = useAppStore((s) => s.logEvent);
  const removeEvent = useAppStore((s) => s.removeEvent);

  const resisted = events.filter((e) => e.type === 'resisted').length;

  const [counts, setCounts] = useState({ resisted: 0, slip: 0 });

  useEffect(() => {
    void countEventsByType().then(setCounts);
  }, [events.length]);

  async function addTestEvent() {
    await logEvent({
      type: 'resisted',
      at: Date.now(),
      cigarettes: 0,
      trigger: null,
      missing: null,
      source: 'manual',
      note: 'phase 3 test',
    });
  }

  return (
    <Screen>
      <ScreenTitle title="Log" subtitle="Phase 3: database test bench" />

      <View style={[styles.row, { gap: spacing.md }]}>
        <StatCard label="Resisted" value={String(counts.resisted)} />
        <StatCard label="Slips" value={String(counts.slip)} />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={addTestEvent}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>Insert test event</Text>
      </Pressable>

      {events.slice(0, 5).map((event) => (
        <Pressable
          key={event.id}
          accessibilityRole="button"
          accessibilityHint="Long press to delete"
          onLongPress={() => removeEvent(event.id)}
          style={styles.item}
        >
          <Text style={styles.itemText}>
            #{event.id} {event.type} at {new Date(event.at).toLocaleTimeString()}
          </Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: colors.onPrimary,
    fontWeight: '700',
    fontSize: font.body,
  },
  item: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  itemText: {
    color: colors.text,
    fontSize: font.small,
  },
});
