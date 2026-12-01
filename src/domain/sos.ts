export const SOS_TOTAL_MS = 180_000;

export type SosPhase = 'breathe' | 'focus' | 'voice';

export type SosPhaseInfo = {
  id: SosPhase;
  title: string;
  startMs: number;
  endMs: number;
};

export const SOS_PHASES: readonly SosPhaseInfo[] = [
  { id: 'breathe', title: 'Breathe', startMs: 0, endMs: 60_000 },
  { id: 'focus', title: 'Focus', startMs: 60_000, endMs: 135_000 },
  { id: 'voice', title: 'Listen', startMs: 135_000, endMs: SOS_TOTAL_MS },
];

export function sosPhaseAt(elapsedMs: number): SosPhase {
  const found = SOS_PHASES.find((p) => elapsedMs >= p.startMs && elapsedMs < p.endMs);
  return found ? found.id : 'voice';
}

// 0..1 progress inside one phase, for the segmented bar.
export function phaseFraction(phase: SosPhaseInfo, elapsedMs: number): number {
  if (elapsedMs <= phase.startMs) return 0;
  if (elapsedMs >= phase.endMs) return 1;
  return (elapsedMs - phase.startMs) / (phase.endMs - phase.startMs);
}

export type BreathStepKind = 'inhale' | 'topUp' | 'exhale' | 'hold';

export type BreathStep = {
  kind: BreathStepKind;
  label: string;
  durationMs: number;
  scale: number; // circle size at the end of the step
};

// Cyclic sighing: a full inhale, a short second "top-up" inhale, a long exhale.
export const PHYSIOLOGICAL_SIGH: readonly BreathStep[] = [
  { kind: 'inhale', label: 'Breathe in through your nose', durationMs: 2_000, scale: 0.85 },
  { kind: 'topUp', label: 'One more short sip of air', durationMs: 1_000, scale: 1 },
  { kind: 'exhale', label: 'Long, slow breath out', durationMs: 6_000, scale: 0.45 },
];

export const AFFIRMATIONS: readonly string[] = [
  'This wave is already passing. You are still here.',
  'A craving is a feeling, not an order.',
  'You have ridden waves before. This is one more.',
  'Every craving you ride makes the next one weaker.',
];

export function pickAffirmation(random: () => number = Math.random): string {
  return AFFIRMATIONS[Math.floor(random() * AFFIRMATIONS.length)];
}

export const BOX_BREATHING: readonly BreathStep[] = [
  { kind: 'inhale', label: 'Breathe in… 4', durationMs: 4_000, scale: 1 },
  { kind: 'hold', label: 'Hold… 4', durationMs: 4_000, scale: 1 },
  { kind: 'exhale', label: 'Breathe out… 4', durationMs: 4_000, scale: 0.45 },
  { kind: 'hold', label: 'Hold… 4', durationMs: 4_000, scale: 0.45 },
];
