import { computeProgress, formatPercent } from '../calc';
import { DAY_MS, HOUR_MS } from '../time';
import { makeEvent, QUIT, settings } from './helpers';

describe('computeProgress', () => {
  it('computes time, avoided cigarettes and money with no events', () => {
    const p = computeProgress(settings, [], QUIT + 2 * DAY_MS);
    expect(p.elapsedMs).toBe(2 * DAY_MS);
    expect(p.avoidedCigarettes).toBeCloseTo(40);
    expect(p.moneySaved).toBeCloseTo(20); // 40 cigarettes × 0.50
    expect(p.smokeFreePct).toBe(100);
    expect(p.cravingsFaced).toBe(0);
  });

  it('subtracts slips without ever resetting elapsed time', () => {
    const events = [
      makeEvent({ type: 'slip', at: QUIT + DAY_MS, cigarettes: 3 }),
      makeEvent({ type: 'resisted', at: QUIT + 2 * DAY_MS }),
    ];
    const p = computeProgress(settings, events, QUIT + 10 * DAY_MS); // 200 expected
    expect(p.elapsedMs).toBe(10 * DAY_MS);
    expect(p.smokedCigarettes).toBe(3);
    expect(p.avoidedCigarettes).toBeCloseTo(197);
    expect(p.smokeFreePct).toBeCloseTo(98.5);
    expect(p.resisted).toBe(1);
    expect(p.slips).toBe(1);
    expect(p.cravingsFaced).toBe(2);
  });

  it('floors the denominator at one day so an early slip is not 0%', () => {
    const events = [makeEvent({ type: 'slip', at: QUIT + 60_000, cigarettes: 1 })];
    const p = computeProgress(settings, events, QUIT + HOUR_MS);
    expect(p.smokeFreePct).toBeCloseTo(95); // 1 - 1/20
    expect(p.avoidedCigarettes).toBe(0); // never negative
  });

  it('ignores events logged before the quit time', () => {
    const events = [makeEvent({ type: 'slip', at: QUIT - HOUR_MS, cigarettes: 5 })];
    const p = computeProgress(settings, events, QUIT + DAY_MS);
    expect(p.smokedCigarettes).toBe(0);
    expect(p.slips).toBe(0);
  });

  it('returns zero elapsed time if the clock is before the quit time', () => {
    const p = computeProgress(settings, [], QUIT - DAY_MS);
    expect(p.elapsedMs).toBe(0);
    expect(p.moneySaved).toBe(0);
  });
});

describe('formatPercent', () => {
  it('rounds down so a slip never shows 100%', () => {
    expect(formatPercent(99.96)).toBe('99.9%');
    expect(formatPercent(98.85)).toBe('98.8%');
  });

  it('shows 100% only for a perfect record', () => {
    expect(formatPercent(100)).toBe('100%');
  });
});
