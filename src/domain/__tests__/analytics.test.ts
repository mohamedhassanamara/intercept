import { dailyCounts, hourlyHazard, makeDemoEvents, peakHour, summarize } from '../analytics';
import { makeEvent, sequence } from './helpers';

const NOW = new Date(2026, 2, 10, 18, 0).getTime(); // 10 Mar 2026 18:00 local

describe('dailyCounts', () => {
  it('creates one bucket per day ending today, oldest first', () => {
    const buckets = dailyCounts([], 7, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets[6].label).toBe('10/3');
    expect(buckets[0].label).toBe('4/3');
  });

  it('puts events in their local day and ignores older ones', () => {
    const events = [
      makeEvent({ type: 'resisted', at: new Date(2026, 2, 10, 9, 0).getTime() }),
      makeEvent({ type: 'slip', at: new Date(2026, 2, 10, 23, 59).getTime(), cigarettes: 1 }),
      makeEvent({ type: 'resisted', at: new Date(2026, 2, 9, 0, 1).getTime() }),
      makeEvent({ type: 'resisted', at: new Date(2026, 0, 1, 12, 0).getTime() }),
    ];
    const buckets = dailyCounts(events, 7, NOW);
    expect(buckets[6]).toMatchObject({ resisted: 1, slips: 1 });
    expect(buckets[5]).toMatchObject({ resisted: 1, slips: 0 });
    expect(summarize(buckets)).toMatchObject({ resisted: 2, slips: 1 });
  });
});

describe('hourlyHazard and peakHour', () => {
  it('counts by local hour and finds the peak', () => {
    const events = [
      makeEvent({ type: 'resisted', at: new Date(2026, 2, 8, 13, 5).getTime() }),
      makeEvent({ type: 'resisted', at: new Date(2026, 2, 9, 13, 40).getTime() }),
      makeEvent({ type: 'slip', at: new Date(2026, 2, 9, 20, 0).getTime(), cigarettes: 1 }),
    ];
    const hours = hourlyHazard(events, 0);
    expect(hours).toHaveLength(24);
    expect(hours[13].total).toBe(2);
    expect(hours[20].slips).toBe(1);
    expect(peakHour(hours)?.hour).toBe(13);
  });

  it('has no peak when nothing is logged', () => {
    expect(peakHour(hourlyHazard([], 0))).toBeNull();
  });
});

describe('makeDemoEvents', () => {
  it('is deterministic with a fixed random source and never in the future', () => {
    const a = makeDemoEvents(NOW, 30, sequence([0.1, 0.5, 0.9, 0.3]));
    const b = makeDemoEvents(NOW, 30, sequence([0.1, 0.5, 0.9, 0.3]));
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(0);
    expect(a.every((e) => e.at <= NOW)).toBe(true);
  });
});
