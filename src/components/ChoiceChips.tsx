import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '@/theme/theme';

type ChoiceChipsProps<T extends string> = {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  labelFor?: (value: T) => string;
};

export function ChoiceChips<T extends string>({ options, value, onChange, labelFor }: ChoiceChipsProps<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option === value;
        const label = labelFor ? labelFor(option) : option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={label}
            onPress={() => onChange(option)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  chipSelected: {
    backgroundColor: colors.primaryDim,
    borderColor: colors.primary,
  },
  text: {
    color: colors.textMuted,
    fontSize: font.small,
    fontWeight: '600',
  },
  textSelected: {
    color: colors.primary,
  },
});
