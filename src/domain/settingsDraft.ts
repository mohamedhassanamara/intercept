import { parseDecimal } from './format';
import type { DangerWindow, Settings } from './types';

export const CURRENCIES = ['EUR', 'TND', 'USD', 'GBP', 'AED', 'QAR'] as const;
export type Currency = (typeof CURRENCIES)[number];

export function isCurrency(value: string): value is Currency {
  return (CURRENCIES as readonly string[]).includes(value);
}

// What the form edits. priceText stays a string so the user can type "9,".
export type SettingsDraft = {
  cigsPerDay: number;
  cigsPerPack: number;
  priceText: string;
  currency: Currency;
  quitAt: number;
  dangerWindows: DangerWindow[];
};

export function draftFromSettings(s: Settings): SettingsDraft {
  return {
    cigsPerDay: s.cigsPerDay,
    cigsPerPack: s.cigsPerPack,
    priceText: s.packPrice > 0 ? String(s.packPrice) : '',
    currency: isCurrency(s.currency) ? s.currency : 'EUR',
    quitAt: s.quitAt,
    dangerWindows: s.dangerWindows,
  };
}

// Returns a human-readable problem, or null when the draft is valid.
export function validateDraft(d: SettingsDraft): string | null {
  const price = parseDecimal(d.priceText);
  if (price === null || price <= 0) return 'Enter the price of one pack, for example 9.50.';
  if (price > 1000) return 'That pack price looks too high. Check the decimal separator.';
  if (d.cigsPerDay < 1) return 'Cigarettes per day must be at least 1.';
  if (d.cigsPerPack < 1) return 'Cigarettes per pack must be at least 1.';
  return null;
}

export function applyDraft(d: SettingsDraft): Partial<Settings> {
  return {
    cigsPerDay: d.cigsPerDay,
    cigsPerPack: d.cigsPerPack,
    packPrice: parseDecimal(d.priceText) ?? 0,
    currency: d.currency,
    quitAt: d.quitAt,
    dangerWindows: d.dangerWindows,
  };
}

export function shiftWindow(w: DangerWindow, deltaMinutes: number): DangerWindow {
  const total = (((w.hour * 60 + w.minute + deltaMinutes) % 1440) + 1440) % 1440;
  return { ...w, hour: Math.floor(total / 60), minute: total % 60 };
}
