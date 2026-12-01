import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Stepper } from '@/components/Stepper';
import { formatDateTime, pad2 } from '@/domain/format';
import { computeQuitAt, splitQuitAt } from '@/domain/quitTime';
import { colors, font, spacing } from '@/theme/theme';

type QuitTimeFieldsProps = {
  quitAt: number;
  onChange: (quitAt: number) => void;
};

export function QuitTimeFields({ quitAt, onChange }: QuitTimeFieldsProps) {
  const parts = splitQuitAt(quitAt, Date.now());

  function update(patch: Partial<typeof parts>) {
    const next = { ...parts, ...patch };
    onChange(computeQuitAt(Date.now(), next.daysAgo, next.hour, next.minute));
  }

  return (
    <View style={styles.wrap}>
      <PrimaryButton variant="secondary" title="I quit right now" onPress={() => onChange(Date.now())} />
      <Text style={styles.or}>or set an earlier time</Text>
      <Stepper label="Days ago" value={parts.daysAgo} min={0} max={365} onChange={(v) => update({ daysAgo: v })} />
      <Stepper label="Hour" value={parts.hour} min={0} max={23} format={pad2} onChange={(v) => update({ hour: v })} />
      <Stepper
        label="Minute"
        value={parts.minute}
        min={0}
        max={55}
        step={5}
        format={pad2}
        onChange={(v) => update({ minute: v })}
      />
      <Text style={styles.preview}>Quit time: {formatDateTime(quitAt)}</Text>
      <Text style={styles.note}>A quit time can't be in the future.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  or: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: font.small,
  },
  preview: {
    color: colors.primary,
    fontSize: font.body,
    fontWeight: '700',
  },
  note: {
    color: colors.textMuted,
    fontSize: font.small,
  },
});
