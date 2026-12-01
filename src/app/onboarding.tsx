import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { VoiceNoteRecorder } from '@/components/VoiceNoteRecorder';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ReminderToggle } from '@/components/settings/ReminderToggle';
import { Screen } from "@/components/Screen";
import { ScreenTitle } from "@/components/ScreenTitle";
import { Section } from "@/components/Section";
import { DangerWindowsEditor } from "@/components/settings/DangerWindowsEditor";
import { HabitFields } from "@/components/settings/HabitFields";
import { QuitTimeFields } from "@/components/settings/QuitTimeFields";
import {
  applyDraft,
  draftFromSettings,
  validateDraft,
  type SettingsDraft,
} from "@/domain/settingsDraft";
import { DEFAULT_SETTINGS } from "@/domain/types";
import { useAppStore } from "@/store/useAppStore";
import { colors, font, radius, spacing } from "@/theme/theme";

const STEP_COUNT = 5;

export default function OnboardingScreen() {
  const saveSettings = useAppStore((s) => s.saveSettings);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<SettingsDraft>(() =>
    draftFromSettings({ ...DEFAULT_SETTINGS, quitAt: Date.now() }),
  );

  const patch = (p: Partial<SettingsDraft>) =>
    setDraft((d) => ({ ...d, ...p }));
  const habitError = validateDraft(draft);
  const canContinue = step !== 1 || habitError === null;

  async function finish() {
    const problem = validateDraft(draft);
    if (problem) {
      Alert.alert("Check your answers", problem);
      setStep(1);
      return;
    }
    setSaving(true);
    try {
      // Flipping onboarded to true makes Stack.Protected show the tabs.
      await saveSettings({ ...applyDraft(draft), onboarded: true });
    } catch (error) {
      setSaving(false);
      Alert.alert(
        "Could not save",
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  function renderStep() {
    switch (step) {
      case 0:
        return (
          <Section title="Welcome to Intercept">
            <Text style={styles.body}>
              Cravings usually rise, peak and pass within a few minutes.
              Intercept helps you ride each wave and tracks your progress
              without ever resetting you to Day 0.
            </Text>
            <Text style={styles.disclaimer}>
              Intercept is a self-help support tool, not medical treatment. It
              does not replace advice from a doctor, pharmacist or stop-smoking
              service. If you feel unwell or unsafe, contact a health
              professional.
            </Text>
          </Section>
        );
      case 1:
        return (
          <Section
            title="Your smoking habit"
            description="Used to calculate cigarettes avoided and money saved."
          >
            <HabitFields draft={draft} onChange={patch} />
            {habitError ? <Text style={styles.error}>{habitError}</Text> : null}
          </Section>
        );
      case 2:
        return (
          <Section
            title="Your quit time"
            description="The timer starts here and never resets."
          >
            <QuitTimeFields
              quitAt={draft.quitAt}
              onChange={(quitAt) => patch({ quitAt })}
            />
          </Section>
        );
      case 3:
        return (
          <Section
            title="Danger windows"
            description="Times you usually smoke. Intercept will remind you 10 minutes before each enabled window."
          >
            <DangerWindowsEditor
              windows={draft.dangerWindows}
              onChange={(dangerWindows) => patch({ dangerWindows })}
            />
            <ReminderToggle />
          </Section>
        );
      default:
        return (
          <Section
            title="Your day-one voice note"
            description="It plays during the last 45 seconds of every SOS session."
          >
            <VoiceNoteRecorder />
            <Text style={styles.body}>
              Optional. You can record or replace it later in Settings.
            </Text>
          </Section>
        );
    }
  }

  return (
    <Screen>
      <ScreenTitle
        title="Set up"
        subtitle={`Step ${step + 1} of ${STEP_COUNT}`}
      />
      <View
        style={styles.dots}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length: STEP_COUNT }, (_, i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotActive]} />
        ))}
      </View>

      {renderStep()}

      <View style={styles.nav}>
        {step > 0 ? (
          <View style={styles.navItem}>
            <PrimaryButton
              variant="secondary"
              title="Back"
              onPress={() => setStep((s) => s - 1)}
            />
          </View>
        ) : null}
        <View style={styles.navItem}>
          {step < STEP_COUNT - 1 ? (
            <PrimaryButton
              title={step === 0 ? "I understand" : "Continue"}
              disabled={!canContinue}
              onPress={() => setStep((s) => s + 1)}
            />
          ) : (
            <PrimaryButton
              title={saving ? "Saving…" : "Start"}
              disabled={saving}
              onPress={finish}
            />
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 23,
  },
  disclaimer: {
    color: colors.textMuted,
    fontSize: font.small,
    lineHeight: 19,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  error: {
    color: colors.warning,
    fontSize: font.small,
  },
  dots: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
  nav: {
    flexDirection: "row",
    gap: spacing.md,
  },
  navItem: {
    flex: 1,
  },
});
