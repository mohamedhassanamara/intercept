import { Alert, Linking, StyleSheet, Switch, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { requestReminderPermission, sendTestReminder } from '@/services/notifications';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, spacing } from '@/theme/theme';

export function ReminderToggle() {
  const enabled = useAppStore((s) => s.settings?.remindersEnabled ?? false);
  const saveSettings = useAppStore((s) => s.saveSettings);

  async function onToggle(next: boolean) {
    if (!next) {
      await saveSettings({ remindersEnabled: false });
      return;
    }
    const permission = await requestReminderPermission();
    if (permission.granted) {
      await saveSettings({ remindersEnabled: true });
      return;
    }
    if (permission.canAskAgain) {
      Alert.alert('Notifications are off', 'Intercept can only remind you if notifications are allowed.');
    } else {
      Alert.alert('Notifications are off', 'Turn on notifications for Intercept in Settings.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => void Linking.openSettings() },
      ]);
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>Remind me 10 minutes before each enabled danger window</Text>
        <Switch
          value={enabled}
          onValueChange={(v) => void onToggle(v)}
          trackColor={{ false: colors.border, true: colors.primaryDim }}
          thumbColor={enabled ? colors.primary : colors.textMuted}
          accessibilityLabel="Danger window reminders"
        />
      </View>
      {__DEV__ ? (
        <PrimaryButton variant="secondary" title="Send a test reminder in 5 s" onPress={() => void sendTestReminder()} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    flex: 1,
    color: colors.text,
    fontSize: font.body,
  },
});
