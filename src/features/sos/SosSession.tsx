import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PHYSIOLOGICAL_SIGH, pickAffirmation, SOS_TOTAL_MS, sosPhaseAt, type SosPhase } from '@/domain/sos';
import { ChoiceChips } from '@/components/ChoiceChips';
import { NumberStroopGame } from '@/features/sos/NumberStroopGame';
import { BreathingCircle } from '@/features/sos/BreathingCircle';
import { HoldAnchor } from '@/features/sos/HoldAnchor';
import { SosComplete } from '@/features/sos/SosComplete';
import { SosProgressBar } from '@/features/sos/SosProgressBar';
import { StroopGame } from '@/features/sos/StroopGame';
import { useBreathingCycle } from '@/features/sos/useBreathingCycle';
import { useSosClock } from '@/features/sos/useSosClock';
import { VoicePhase } from '@/features/sos/VoicePhase';
import * as haptics from '@/services/haptics';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, spacing } from '@/theme/theme';

function confirmLeave() {
  Alert.alert('Leave this session?', "That's okay. This session won't be logged.", [
    { text: 'Stay', style: 'cancel' },
    { text: 'Leave', onPress: () => router.back() },
  ]);
}

export function SosSession({ onRestart }: { onRestart: () => void }) {
  useKeepAwake();
  const logEvent = useAppStore((s) => s.logEvent);
  const { elapsedMs, done } = useSosClock(SOS_TOTAL_MS);
  const phase = sosPhaseAt(elapsedMs);
  const breathing = useBreathingCycle(phase === 'breathe' && !done, PHYSIOLOGICAL_SIGH);

  const [stroop, setStroop] = useState({ correct: 0, total: 0 });
  const [releases, setReleases] = useState(0);
  const [affirmation] = useState(() => pickAffirmation());
  const loggedRef = useRef(false);
  const previousPhase = useRef<SosPhase>(phase);

  const [focusTask, setFocusTask] = useState<'Colors' | 'Numbers'>('Colors');
  const recordAnswer = (correct: boolean) =>
    setStroop((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));

  // Haptic "tick" whenever the phase changes.
  useEffect(() => {
    if (previousPhase.current === phase) return;
    previousPhase.current = phase;
    haptics.phaseChanged();
  }, [phase]);

  // Log exactly one resisted event when the clock completes.
  useEffect(() => {
    if (!done || loggedRef.current) return;
    loggedRef.current = true;
    haptics.sessionComplete();
    logEvent({
      type: 'resisted',
      at: Date.now(),
      cigarettes: 0,
      trigger: null,
      missing: null,
      source: 'sos',
      note: null,
    }).catch((e: unknown) => {
      Alert.alert('Could not save this session', e instanceof Error ? e.message : String(e));
    });
  }, [done, logEvent]);

  // Android back: confirm during the session, close freely after it.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (done) router.back();
      else confirmLeave();
      return true;
    });
    return () => sub.remove();
  }, [done]);

  if (done) {
    return (
      <SafeAreaView style={styles.safe}>
        <SosComplete stroop={stroop} releases={releases} onRestart={onRestart} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <SosProgressBar elapsedMs={elapsedMs} />
        <Pressable accessibilityRole="button" accessibilityLabel="Leave session" onPress={confirmLeave} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.stage}>
        {phase === 'breathe' ? (
          <BreathingCircle step={breathing.step} />
        ) : phase === 'focus' ? (
          <View style={{ alignSelf: 'stretch', gap: spacing.lg }}>
            <ChoiceChips options={['Colors', 'Numbers'] as const} value={focusTask} onChange={setFocusTask} />
            {focusTask === 'Colors' ? (
              <StroopGame onAnswer={recordAnswer} />
            ) : (
              <NumberStroopGame onAnswer={recordAnswer} />
            )}
          </View>
        ) : (
          <VoicePhase affirmation={affirmation} />
        )}
      </View>

      <View style={styles.bottom}>
        {phase === 'focus' ? (
          <Text style={styles.resting}>Anchor resting: both thumbs are free for the game.</Text>
        ) : (
          <HoldAnchor onRelease={() => setReleases((n) => n + 1)} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.xl,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  close: {
    color: colors.textMuted,
    fontSize: 22,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    paddingBottom: spacing.xl,
    minHeight: 96,
    justifyContent: 'center',
  },
  resting: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
});
