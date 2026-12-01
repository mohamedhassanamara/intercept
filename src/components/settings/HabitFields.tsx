import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ChoiceChips } from '@/components/ChoiceChips';
import { Stepper } from '@/components/Stepper';
import { CURRENCIES, type SettingsDraft } from '@/domain/settingsDraft';
import { colors, font, radius, spacing } from '@/theme/theme';

type HabitFieldsProps = {
  draft: SettingsDraft;
  onChange: (patch: Partial<SettingsDraft>) => void;
};

export function HabitFields({ draft, onChange }: HabitFieldsProps) {
  return (
    <View style={styles.wrap}>
      <Stepper
        label="Cigarettes per day"
        value={draft.cigsPerDay}
        min={1}
        max={80}
        onChange={(v) => onChange({ cigsPerDay: v })}
      />
      <Stepper
        label="Cigarettes per pack"
        value={draft.cigsPerPack}
        min={5}
        max={50}
        onChange={(v) => onChange({ cigsPerPack: v })}
      />
      <View style={styles.field}>
        <Text style={styles.label}>Pack price</Text>
        <TextInput
          value={draft.priceText}
          onChangeText={(text) => onChange({ priceText: text })}
          keyboardType="decimal-pad"
          placeholder="e.g. 9.50"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          accessibilityLabel="Pack price"
          maxLength={8}
        />
      </View>
      <Text style={styles.label}>Currency</Text>
      <ChoiceChips options={CURRENCIES} value={draft.currency} onChange={(c) => onChange({ currency: c })} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: font.body,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
});
