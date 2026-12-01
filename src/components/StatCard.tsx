import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '@/theme/theme';

// The shape of the props object. `hint?` means the prop is optional.
type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
};

// A "stateless widget": it only renders what it receives.
export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={hint ? `${label}: ${value}. ${hint}` : `${label}: ${value}`}
    >
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  value: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: '700',
  },
  hint: {
    color: colors.textMuted,
    fontSize: font.small,
  },
});
