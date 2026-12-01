import { DAY_MS, formatCountdown, formatElapsed, HOUR_MS, MINUTE_MS, SECOND_MS } from '../time';

describe('formatElapsed', () => {
  it('formats clocks with and without days', () => {
    expect(formatElapsed(0)).toBe('00:00:00');
    expect(formatElapsed(42 * SECOND_MS)).toBe('00:00:42');
    expect(formatElapsed(4 * HOUR_MS + 12 * MINUTE_MS + 9 * SECOND_MS)).toBe('04:12:09');
    expect(formatElapsed(3 * DAY_MS + 4 * HOUR_MS)).toBe('3d 04:00:00');
  });
});

describe('formatCountdown', () => {
  it('uses the two most useful units', () => {
    expect(formatCountdown(4 * MINUTE_MS + 5 * SECOND_MS)).toBe('4m 05s');
    expect(formatCountdown(3 * HOUR_MS + 12 * MINUTE_MS)).toBe('3h 12m');
    expect(formatCountdown(2 * DAY_MS + 4 * HOUR_MS)).toBe('2d 4h');
  });
});
