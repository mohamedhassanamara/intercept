import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDateTime } from '@/domain/format';
import { TRIGGER_LABELS } from '@/domain/labels';
import type { CravingEvent } from '@/domain/types';
import { colors, font, radius, spacing } from '@/theme/theme';

type EventRowProps = {
  event: CravingEvent;
  onLongPress: (event: CravingEvent) => void;
};

export function EventRow({ event, onLongPress }: EventRowProps) {
  const resisted = event.type === 'resisted';
  const title = resisted
    ? 'Rode an urge'
    : `Slip: ${event.cigarettes} ${event.cigarettes === 1 ? 'cigarette' : 'cigarettes'}`;
  const details = [
    formatDateTime(event.at),
    event.source === 'sos' ? 'via SOS' : null,
    event.trigger ? TRIGGER_LABELS[event.trigger] : null,
  ]
    .filter((part): part is string => part !== null)
    .join(' · ');

  return (
    <Pressable
      onLongPress={() => onLongPress(event)}
      accessibilityHint="Long press to delete this entry"
      style={styles.row}
    >
      <View style={[styles.icon, resisted ? styles.iconResisted : styles.iconSlip]}>
        <Ionicons name={resisted ? 'shield-checkmark' : 'footsteps'} size={18} color={resisted ? colors.onPrimary : colors.text} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.details}>{details}</Text>
        {event.note ? <Text style={styles.note}>“{event.note}”</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconResisted: {
    backgroundColor: colors.primary,
  },
  iconSlip: {
    backgroundColor: colors.border,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: font.body,
    fontWeight: '600',
  },
  details: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  note: {
    color: colors.textMuted,
    fontSize: font.small,
    fontStyle: 'italic',
  },
});
