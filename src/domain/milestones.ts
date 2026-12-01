import { DAY_MS, HOUR_MS, MINUTE_MS, MONTH_MS, WEEK_MS, YEAR_MS } from './time';

export type Milestone = {
  id: string;
  offsetMs: number; // time after the quit time
  label: string; // "20 minutes"
  title: string;
  summary: string;
};

export const MILESTONES: readonly Milestone[] = [
  { id: 'm20', offsetMs: 20 * MINUTE_MS, label: '20 minutes', title: 'Heart rate settling', summary: 'Heart rate and blood pressure begin to drop.' },
  { id: 'h8', offsetMs: 8 * HOUR_MS, label: '8 hours', title: 'Oxygen recovering', summary: 'Carbon monoxide in the blood is falling and oxygen levels are recovering.' },
  { id: 'h48', offsetMs: 48 * HOUR_MS, label: '48 hours', title: 'Carbon monoxide cleared', summary: 'Carbon monoxide has left the body. Taste and smell may start to improve.' },
  { id: 'h72', offsetMs: 72 * HOUR_MS, label: '72 hours', title: 'Breathing easier', summary: 'Breathing may feel easier and energy may rise.' },
  { id: 'w2', offsetMs: 2 * WEEK_MS, label: '2 weeks', title: 'Circulation improving', summary: 'Circulation and lung function start improving over the next weeks.' },
  { id: 'w12', offsetMs: 12 * WEEK_MS, label: '12 weeks', title: 'Lungs working better', summary: 'The 2–12 week window of circulation and lung improvements is complete.' },
  { id: 'mo1', offsetMs: 1 * MONTH_MS, label: '1 month', title: 'Fewer coughs', summary: 'Coughing and shortness of breath begin to decrease (1–9 months).' },
  { id: 'mo9', offsetMs: 9 * MONTH_MS, label: '9 months', title: 'Clearer lungs', summary: 'The 1–9 month window of reduced coughing and breathlessness is complete.' },
  { id: 'y1', offsetMs: 1 * YEAR_MS, label: '1 year', title: 'Heart risk halved', summary: 'Risk of coronary heart disease is about half that of a smoker.' },
  { id: 'y5', offsetMs: 5 * YEAR_MS, label: '5 years', title: 'Stroke risk falling', summary: 'Stroke risk keeps falling and may approach that of a non-smoker over 5–15 years.' },
].sort((a, b) => a.offsetMs - b.offsetMs);

export type MilestoneProgress = {
  next: Milestone;
  previousOffsetMs: number;
  fraction: number; // 0..1 between previous and next milestone
  remainingMs: number;
};

export function nextMilestone(elapsedMs: number): MilestoneProgress | null {
  let previousOffsetMs = 0;
  for (const milestone of MILESTONES) {
    if (elapsedMs < milestone.offsetMs) {
      const span = milestone.offsetMs - previousOffsetMs;
      return {
        next: milestone,
        previousOffsetMs,
        fraction: span > 0 ? (elapsedMs - previousOffsetMs) / span : 0,
        remainingMs: milestone.offsetMs - elapsedMs,
      };
    }
    previousOffsetMs = milestone.offsetMs;
  }
  return null;
}

export function isUnlocked(milestone: Milestone, elapsedMs: number): boolean {
  return elapsedMs >= milestone.offsetMs;
}
