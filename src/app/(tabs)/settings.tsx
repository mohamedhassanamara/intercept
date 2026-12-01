import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text } from 'react-native';
import { VoiceNoteRecorder } from '@/components/VoiceNoteRecorder';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { Section } from '@/components/Section';
import { ReminderToggle } from '@/components/settings/ReminderToggle';
import { DangerWindowsEditor } from '@/components/settings/DangerWindowsEditor';
import { HabitFields } from '@/components/settings/HabitFields';
import { QuitTimeFields } from '@/components/settings/QuitTimeFields';
import { applyDraft, draftFromSettings, validateDraft, type SettingsDraft } from '@/domain/settingsDraft';
import type { Settings } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';
import { colors, font } from '@/theme/theme';

export default function SettingsScreen() {
  const settings = useAppStore((s) => s.settings);
  if (!settings) return null; // only possible for a split second after "Delete all data"
  return <SettingsForm settings={settings} />;
}

function SettingsForm({ settings }: { settings: Settings }) {
  const saveSettings = useAppStore((s) => s.saveSettings);
  const resetAll = useAppStore((s) => s.resetAll);
  const [draft, setDraft] = useState<SettingsDraft>(() => draftFromSettings(settings));
  const [saving, setSaving] = useState(false);

  const patch = (p: Partial<SettingsDraft>) => setDraft((d) => ({ ...d, ...p }));
  const error = validateDraft(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftFromSettings(settings));

  async function persist() {
    setSaving(true);
    try {
      await saveSettings(applyDraft(draft));
    } catch (e) {
      Alert.alert('Could not save', e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  function onSave() {
    if (error) {
      Alert.alert('Check your settings', error);
      return;
    }
    if (draft.quitAt !== settings.quitAt) {
      Alert.alert(
        'Change your quit time?',
        'This is for correcting a mistake. Slips never require it: they are logged separately and never reset your timer.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Change it', onPress: () => void persist() },
        ],
      );
      return;
    }
    void persist();
  }
  async function exportData() {
    const { settings: current, events, wishlist } = useAppStore.getState();
    const payload = { exportedAt: new Date().toISOString(), settings: current, events, wishlist };
    await Share.share({ title: 'Intercept data', message: JSON.stringify(payload, null, 2) });
  }

  function onDeleteAll() {
    Alert.alert('Delete all data?', 'This removes your settings, logs, selfies and wishlist from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void resetAll() },
    ]);
  }

  return (
    <Screen>
      <ScreenTitle title="Settings" />

      <Section title="Smoking habit">
        <HabitFields draft={draft} onChange={patch} />
      </Section>

      <Section title="Quit time">
        <QuitTimeFields quitAt={draft.quitAt} onChange={(quitAt) => patch({ quitAt })} />
      </Section>

      <Section title="Danger windows" description="Reminders 10 minutes before each enabled window.">
        <DangerWindowsEditor windows={draft.dangerWindows} onChange={(dangerWindows) => patch({ dangerWindows })} />
      </Section>

      <Section title="Reminders" description="Local notifications only. Nothing leaves your phone.">
        <ReminderToggle />
      </Section>

      <Section title="Day-one voice note" description="Plays during the last 45 seconds of every SOS session.">
        <VoiceNoteRecorder />
      </Section>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={saving ? 'Saving…' : 'Save changes'} disabled={!dirty || saving} onPress={onSave} />

      <Section title="About">
        <Link href="/about" style={styles.link}>
          Disclaimer and sources
        </Link>
      </Section>

      <PrimaryButton variant="secondary" title="Export my data" onPress={() => void exportData()} />

      <PrimaryButton variant="danger" title="Delete all data" onPress={onDeleteAll} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.warning,
    fontSize: font.small,
  },
  link: {
    color: colors.primary,
    fontSize: font.body,
  },
});
