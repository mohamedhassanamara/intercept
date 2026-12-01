import { DAY_MS } from './time';
import type { CravingEvent, Settings } from './types';

export type Progress = {
  elapsedMs: number;
  expectedCigarettes: number;
  smokedCigarettes: number;
  avoidedCigarettes: number;
  moneySaved: number;
  smokeFreePct: number; // 0..100
  resisted: number;
  slips: number;
  cravingsFaced: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeProgress(
  settings: Settings,
  events: readonly CravingEvent[],
  nowMs: number,
): Progress {
  const elapsedMs = Math.max(0, nowMs - settings.quitAt);
  const expectedCigarettes = (settings.cigsPerDay * elapsedMs) / DAY_MS;

  let smokedCigarettes = 0;
  let resisted = 0;
  let slips = 0;
  for (const event of events) {
    if (event.at < settings.quitAt) continue; // events before the quit time don't count
    if (event.type === 'slip') {
      slips += 1;
      smokedCigarettes += event.cigarettes;
    } else {
      resisted += 1;
    }
  }

  const avoidedCigarettes = Math.max(0, expectedCigarettes - smokedCigarettes);
  const pricePerCigarette = settings.cigsPerPack > 0 ? settings.packPrice / settings.cigsPerPack : 0;
  const denominator = Math.max(expectedCigarettes, settings.cigsPerDay);
  const smokeFreePct = denominator > 0 ? clamp(1 - smokedCigarettes / denominator, 0, 1) * 100 : 100;

  return {
    elapsedMs,
    expectedCigarettes,
    smokedCigarettes,
    avoidedCigarettes,
    moneySaved: avoidedCigarettes * pricePerCigarette,
    smokeFreePct,
    resisted,
    slips,
    cravingsFaced: resisted + slips,
  };
}

// Rounds DOWN to one decimal so any slip shows below 100%.
export function formatPercent(pct: number): string {
  if (pct >= 100) return '100%';
  return `${(Math.floor(pct * 10) / 10).toFixed(1)}%`;
}
