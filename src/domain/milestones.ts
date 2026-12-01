import { HOUR_MS, MINUTE_MS, MONTH_MS, WEEK_MS, YEAR_MS } from './time';

export type MilestoneSource = {
  name: string;
  url: string;
};

export const WHO_BENEFITS: MilestoneSource = {
  name: 'WHO: Health benefits of smoking cessation',
  url: 'https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation',
};

export const NHS_TIMELINE: MilestoneSource = {
  name: 'NHS Better Health: What could happen when you quit smoking',
  url: 'https://www.nhs.uk/better-health/quit-smoking/ready-to-quit-smoking/what-could-happen-when-you-quit-smoking/',
};

export type Milestone = {
  id: string;
  offsetMs: number;
  label: string;
  title: string;
  summary: string;
  detail: string;
  sources: readonly MilestoneSource[];
};

const LIST: Milestone[] = [
  {
    id: 'm20',
    offsetMs: 20 * MINUTE_MS,
    label: '20 minutes',
    title: 'Heart rate settling',
    summary: 'Heart rate and blood pressure begin to drop.',
    detail:
      'WHO lists a drop in heart rate and blood pressure within 20 minutes of quitting. The NHS suggests checking your pulse: it is already starting to return to normal.',
    sources: [WHO_BENEFITS, NHS_TIMELINE],
  },
  {
    id: 'h8',
    offsetMs: 8 * HOUR_MS,
    label: '8 hours',
    title: 'Oxygen recovering',
    summary: 'Carbon monoxide in your blood has roughly halved.',
    detail:
      'The NHS says that after 8 hours your oxygen levels are recovering and carbon monoxide in your blood has reduced by about half. WHO gives 12 hours for carbon monoxide to return to normal.',
    sources: [NHS_TIMELINE, WHO_BENEFITS],
  },
  {
    id: 'h48',
    offsetMs: 48 * HOUR_MS,
    label: '48 hours',
    title: 'Carbon monoxide cleared',
    summary: 'Carbon monoxide at non-smoker levels. Taste and smell improving.',
    detail:
      'According to the NHS, by 48 hours carbon monoxide has dropped to the level of a non-smoker, your lungs are clearing out mucus, and taste and smell are improving. More coughing at this stage can be part of that clearing.',
    sources: [NHS_TIMELINE],
  },
  {
    id: 'h72',
    offsetMs: 72 * HOUR_MS,
    label: '72 hours',
    title: 'Breathing easier',
    summary: 'Breathing may feel easier as your airways relax.',
    detail:
      'The NHS explains that if breathing feels easier around now, it is because the bronchial tubes have started to relax, and energy is likely increasing.',
    sources: [NHS_TIMELINE],
  },
  {
    id: 'w2',
    offsetMs: 2 * WEEK_MS,
    label: '2 weeks',
    title: 'Circulation improving',
    summary: 'Circulation and lung function start to improve.',
    detail:
      'WHO describes improved circulation and lung function between 2 and 12 weeks after quitting. This milestone marks the start of that window.',
    sources: [WHO_BENEFITS, NHS_TIMELINE],
  },
  {
    id: 'mo1',
    offsetMs: 1 * MONTH_MS,
    label: '1 month',
    title: 'Fewer coughs ahead',
    summary: 'Coughing and shortness of breath begin to decrease.',
    detail:
      'WHO places decreasing coughing and shortness of breath between 1 and 9 months. The NHS gives 3 to 9 months, with lung function increasing by up to 10%. Both describe a gradual change, not a single day.',
    sources: [WHO_BENEFITS, NHS_TIMELINE],
  },
  {
    id: 'w12',
    offsetMs: 12 * WEEK_MS,
    label: '12 weeks',
    title: 'Circulation window complete',
    summary: 'The 2–12 week window of circulation and lung improvements is complete.',
    detail: 'You have now passed the full window in which WHO describes circulation and lung function improving.',
    sources: [WHO_BENEFITS],
  },
  {
    id: 'mo9',
    offsetMs: 9 * MONTH_MS,
    label: '9 months',
    title: 'Lungs working better',
    summary: 'The window of reduced coughing and breathlessness is complete.',
    detail:
      'Both WHO (1–9 months) and the NHS (3–9 months) place improvements in coughing, wheezing and breathlessness by this point, as lung function improves.',
    sources: [WHO_BENEFITS, NHS_TIMELINE],
  },
  {
    id: 'y1',
    offsetMs: 1 * YEAR_MS,
    label: '1 year',
    title: 'Heart risk about halved',
    summary: 'Risk of coronary heart disease is about half that of a smoker.',
    detail:
      "WHO states that after 1 year the risk of coronary heart disease is about half that of a smoker's. The NHS describes the risk of heart attack as halved compared with a smoker's.",
    sources: [WHO_BENEFITS, NHS_TIMELINE],
  },
  {
    id: 'y5',
    offsetMs: 5 * YEAR_MS,
    label: '5 years',
    title: 'Stroke risk falling',
    summary: "Stroke risk keeps falling toward a non-smoker's.",
    detail: "WHO states that stroke risk is reduced to that of a non-smoker 5 to 15 years after quitting.",
    sources: [WHO_BENEFITS],
  },
];

export const MILESTONES: readonly Milestone[] = [...LIST].sort((a, b) => a.offsetMs - b.offsetMs);

export const MILESTONE_NOTE =
  'Population averages from public health bodies, not predictions for you. Milestones count time since your quit date; slips are tracked separately and never reset them.';

export type MilestoneProgress = {
  next: Milestone;
  previousOffsetMs: number;
  fraction: number;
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

export function findMilestone(id: string): Milestone | undefined {
  return MILESTONES.find((m) => m.id === id);
}
