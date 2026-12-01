import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '@/theme/theme';

export function VoicePhase({ affirmation }: { affirmation: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>Listen to yourself</Text>
      <Text style={styles.affirmation}>{affirmation}</Text>
      <Text style={styles.note}>Your day-one voice note will play here (Phase 8).</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  kicker: {
    color: colors.textMuted,
    fontSize: font.small,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  affirmation: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 34,
  },
  note: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
});
