import { DEFAULT_SETTINGS, type CravingEvent, type Settings } from '../types';

export const QUIT = new Date(2026, 0, 1, 8, 0).getTime(); // 1 Jan 2026 08:00 local

export const settings: Settings = {
  ...DEFAULT_SETTINGS,
  cigsPerDay: 20,
  packPrice: 10,
  cigsPerPack: 20,
  currency: 'EUR',
  quitAt: QUIT,
  onboarded: true,
};

let nextId = 1;

export function makeEvent(partial: Partial<CravingEvent> & Pick<CravingEvent, 'type' | 'at'>): CravingEvent {
  return {
    id: nextId++,
    cigarettes: 0,
    trigger: null,
    missing: null,
    source: 'manual',
    note: null,
    ...partial,
  };
}

// Returns the given numbers in order, forever. Replaces Math.random in tests.
export function sequence(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length];
}
