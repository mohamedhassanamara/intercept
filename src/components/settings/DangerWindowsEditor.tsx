import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { formatClock } from '@/domain/format';
import { shiftWindow } from '@/domain/settingsDraft';
import type { DangerWindow } from '@/domain/types';
import { colors, font, radius, spacing } from '@/theme/theme';

type DangerWindowsEditorProps = {
  windows: DangerWindow[];
  onChange: (windows: DangerWindow[]) => void;
};

function SmallButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === '−15' ? 'Earlier by 15 minutes' : 'Later by 15 minutes'}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.small, pressed && styles.pressed]}
    >
      <Text style={styles.smallText}>{label}</Text>
    </Pressable>
  );
}

export function DangerWindowsEditor({ windows, onChange }: DangerWindowsEditorProps) {
  function replace(next: DangerWindow) {
    onChange(windows.map((w) => (w.id === next.id ? next : w)));
  }

  return (
    <View style={styles.list}>
      {windows.map((w) => (
        <View key={w.id} style={[styles.row, !w.enabled && styles.rowOff]}>
          <View style={styles.info}>
            <Text style={styles.label}>{w.label}</Text>
            <Text style={styles.time}>{formatClock(w.hour, w.minute)}</Text>
          </View>
          <SmallButton label="−15" onPress={() => replace(shiftWindow(w, -15))} />
          <SmallButton label="+15" onPress={() => replace(shiftWindow(w, 15))} />
          <Switch
            value={w.enabled}
            onValueChange={(enabled) => replace({ ...w, enabled })}
            trackColor={{ false: colors.border, true: colors.primaryDim }}
            thumbColor={w.enabled ? colors.primary : colors.textMuted}
            accessibilityLabel={`${w.label} danger window`}
          />
        </View>
      ))}
      <PrimaryButton
        variant="secondary"
        title="Add custom window"
        onPress={() =>
          onChange([
            ...windows,
            { id: `custom_${Date.now()}`, label: 'Custom', hour: 16, minute: 0, enabled: true },
          ])
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rowOff: {
    opacity: 0.6,
  },
  info: {
    flex: 1,
  },
  label: {
    color: colors.text,
    fontSize: font.body,
  },
  time: {
    color: colors.primary,
    fontSize: font.small,
    fontVariant: ['tabular-nums'],
  },
  small: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  smallText: {
    color: colors.text,
    fontSize: font.small,
  },
});
