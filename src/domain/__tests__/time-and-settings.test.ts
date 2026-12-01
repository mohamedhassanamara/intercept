import { parseDecimal } from '../format';
import { computeQuitAt, splitQuitAt } from '../quitTime';
import { reminderTime } from '../reminders';
import { shiftWindow, validateDraft, type SettingsDraft } from '../settingsDraft';
import type { DangerWindow } from '../types';

const window = (hour: number, minute: number): DangerWindow => ({
  id: 'w',
  label: 'Test',
  hour,
  minute,
  enabled: true,
});

describe('danger window arithmetic', () => {
  it('shifts within the day', () => {
    expect(shiftWindow(window(7, 30), 15)).toMatchObject({ hour: 7, minute: 45 });
  });

  it('wraps around midnight in both directions', () => {
    expect(shiftWindow(window(0, 10), -15)).toMatchObject({ hour: 23, minute: 55 });
    expect(shiftWindow(window(23, 50), 15)).toMatchObject({ hour: 0, minute: 5 });
  });

  it('schedules reminders 10 minutes early', () => {
    expect(reminderTime(window(7, 30))).toEqual({ hour: 7, minute: 20 });
    expect(reminderTime(window(0, 5))).toEqual({ hour: 23, minute: 55 });
  });
});

describe('quit time', () => {
  const now = new Date(2026, 5, 15, 10, 0).getTime();

  it('never returns a future quit time', () => {
    expect(computeQuitAt(now, 0, 23, 0)).toBe(now);
  });

  it('round-trips through split and compute', () => {
    const quitAt = computeQuitAt(now, 3, 7, 30);
    expect(splitQuitAt(quitAt, now)).toEqual({ daysAgo: 3, hour: 7, minute: 30 });
  });
});

describe('settings validation', () => {
  const base: SettingsDraft = {
    cigsPerDay: 15,
    cigsPerPack: 20,
    priceText: '9,50',
    currency: 'EUR',
    quitAt: 0,
    dangerWindows: [],
  };

  it('accepts a comma as decimal separator', () => {
    expect(parseDecimal('9,50')).toBe(9.5);
    expect(validateDraft(base)).toBeNull();
  });

  it('rejects a missing or absurd price', () => {
    expect(validateDraft({ ...base, priceText: '' })).not.toBeNull();
    expect(validateDraft({ ...base, priceText: '950' })).toBeNull();
    expect(validateDraft({ ...base, priceText: '9500' })).not.toBeNull();
  });
});
