import type { Countermeasure, Trigger } from './types';

export const TRIGGER_LABELS: Record<Trigger, string> = {
  stress: 'Stress',
  coffee: 'Coffee',
  after_meal: 'After a meal',
  alcohol: 'Alcohol',
  social: 'Social situation',
  boredom: 'Boredom',
  work_break: 'Work break',
  other: 'Something else',
};

export const COUNTERMEASURE_LABELS: Record<Countermeasure, string> = {
  sos_session: 'An SOS session',
  gum_or_snack: 'Gum or a snack',
  water: 'Water',
  walk: 'A short walk',
  leave_situation: 'Leaving the situation',
  call_someone: 'Someone to text or call',
  nothing_planned: 'I had nothing planned',
  other: 'Something else',
};

const PLANS: Record<Countermeasure, string> = {
  sos_session: 'Next time, open SOS the moment the urge starts. Most cravings pass within a few minutes.',
  gum_or_snack: 'Keep sugar-free gum or a crunchy snack where you used to keep your cigarettes.',
  water: 'Keep water with you and sip slowly while the urge peaks.',
  walk: 'Pick a 5-minute walking route for this trigger before it happens again.',
  leave_situation: 'Decide now how you will step away from this situation next time.',
  call_someone: 'Choose one person you can text when this trigger hits, and tell them today.',
  nothing_planned: 'Pick one countermeasure for this trigger now, while it is fresh.',
  other: 'Write down what would have helped and keep it where you will see it.',
};

export function nextTimePlan(missing: Countermeasure | null): string {
  return missing ? PLANS[missing] : PLANS.nothing_planned;
}
