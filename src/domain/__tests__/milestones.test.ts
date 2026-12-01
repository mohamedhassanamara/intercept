import { isUnlocked, MILESTONES, nextMilestone } from '../milestones';
import { MINUTE_MS, YEAR_MS } from '../time';

describe('milestones', () => {
  it('is sorted by time', () => {
    const offsets = MILESTONES.map((m) => m.offsetMs);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    expect(MILESTONES.findIndex((m) => m.id === 'mo1')).toBeLessThan(MILESTONES.findIndex((m) => m.id === 'w12'));
  });

  it('every milestone cites at least one source', () => {
    for (const m of MILESTONES) expect(m.sources.length).toBeGreaterThan(0);
  });

  it('reports progress toward the first milestone', () => {
    const progress = nextMilestone(10 * MINUTE_MS);
    expect(progress?.next.id).toBe('m20');
    expect(progress?.fraction).toBeCloseTo(0.5);
    expect(progress?.remainingMs).toBe(10 * MINUTE_MS);
  });

  it('unlocks exactly at the offset', () => {
    const first = MILESTONES[0];
    expect(isUnlocked(first, first.offsetMs - 1)).toBe(false);
    expect(isUnlocked(first, first.offsetMs)).toBe(true);
    expect(nextMilestone(first.offsetMs)?.next.id).toBe(MILESTONES[1].id);
  });

  it('returns null after the last milestone', () => {
    expect(nextMilestone(6 * YEAR_MS)).toBeNull();
  });
});
