import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChoiceChips } from '@/components/ChoiceChips';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { Stepper } from '@/components/Stepper';
import { computeProgress, formatPercent } from '@/domain/calc';
import { COUNTERMEASURE_LABELS, nextTimePlan, TRIGGER_LABELS } from '@/domain/labels';
import { formatElapsed } from '@/domain/time';
import { COUNTERMEASURES, TRIGGERS, type Countermeasure, type Trigger } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';

export default function SlipScreen() {
  const settings = useAppStore((s) => s.settings);
  const events = useAppStore((s) => s.events);
  const logEvent = useAppStore((s) => s.logEvent);

  const [step, setStep] = useState(0); // 0 count, 1 trigger, 2 countermeasure, 3 summary
  const [cigarettes, setCigarettes] = useState(1);
  const [trigger, setTrigger] = useState<Trigger | null>(null);
  const [missing, setMissing] = useState<Countermeasure | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  if (!settings) return null;

  async function save() {
    setSaving(true);
    try {
      await logEvent({
        type: 'slip',
        at: Date.now(),
        cigarettes,
        trigger,
        missing,
        source: 'manual',
        note: note.trim() === '' ? null : note.trim(),
      });
      setStep(3);
    } catch (e) {
      Alert.alert('Could not save', e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  function renderStep() {
    if (!settings) return null;

    switch (step) {
      case 0:
        return (
          <Section title="How many cigarettes?" description="An honest number makes your stats useful. Nothing resets.">
            <Stepper label="Cigarettes" value={cigarettes} min={1} max={40} onChange={setCigarettes} />
            <PrimaryButton title="Continue" onPress={() => setStep(1)} />
          </Section>
        );
      case 1:
        return (
          <Section title="What was the main trigger?" description="Patterns are easier to beat once you can name them.">
            <ChoiceChips
              options={TRIGGERS}
              value={trigger}
              onChange={setTrigger}
              labelFor={(t) => TRIGGER_LABELS[t]}
            />
            <PrimaryButton title="Continue" disabled={trigger === null} onPress={() => setStep(2)} />
            <Text accessibilityRole="button" style={styles.skip} onPress={() => setStep(2)}>
              Skip
            </Text>
          </Section>
        );
      case 2:
        return (
          <Section title="What would have helped?" description="Which countermeasure was missing in that moment?">
            <ChoiceChips
              options={COUNTERMEASURES}
              value={missing}
              onChange={setMissing}
              labelFor={(c) => COUNTERMEASURE_LABELS[c]}
            />
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Optional note for future you"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              multiline
              maxLength={200}
              accessibilityLabel="Optional note"
            />
            <PrimaryButton title={saving ? 'Saving…' : 'Save'} disabled={saving} onPress={() => void save()} />
          </Section>
        );
      default: {
        const progress = computeProgress(settings, events, Date.now());
        return (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle} accessibilityRole="header">
              Logged. You're still on your way.
            </Text>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Smoke-free timer, still running</Text>
              <Text style={styles.cardValue}>{formatElapsed(progress.elapsedMs)}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Cravings resisted</Text>
              <Text style={styles.cardValue}>
                {progress.resisted} of {progress.cravingsFaced}
              </Text>
              <Text style={styles.cardLabel}>{formatPercent(progress.smokeFreePct)} smoke-free overall</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Plan for next time</Text>
              <Text style={styles.plan}>{nextTimePlan(missing)}</Text>
            </View>
            <Text style={styles.support}>
              If slips keep happening, a pharmacist or a local stop-smoking service can talk you through support
              options. Getting help is part of quitting, not a sign of failing.
            </Text>
            <PrimaryButton title="Back to Today" onPress={() => router.back()} />
            <PrimaryButton variant="secondary" title="Craving again? Start SOS" onPress={() => router.replace('/sos')} />
          </View>
        );
      }
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Slip debrief</Text>
        {step < 3 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Close without saving" onPress={() => router.back()} hitSlop={12}>
            <Text style={styles.close}>✕</Text>
          </Pressable>
        ) : null}
      </View>
      {step < 3 ? <Text style={styles.intro}>Slips are information, not failure. Three quick questions.</Text> : null}
      {renderStep()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  close: {
    color: colors.textMuted,
    fontSize: 22,
  },
  intro: {
    color: colors.textMuted,
    fontSize: font.body,
  },
  skip: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
  input: {
    minHeight: 72,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: font.body,
    padding: spacing.md,
    textAlignVertical: 'top',
  },
  summary: {
    gap: spacing.md,
  },
  summaryTitle: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: '800',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardLabel: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  cardValue: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  plan: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 22,
  },
  support: {
    color: colors.textMuted,
    fontSize: font.small,
    lineHeight: 19,
  },
});
