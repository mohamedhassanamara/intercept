// Pure data types shared by every layer. No React, no SQLite imports here.

export type DangerWindow = {
  id: string;
  label: string;
  hour: number; // 0-23, local time
  minute: number; // 0-59
  enabled: boolean;
};

export type Settings = {
  cigsPerDay: number;
  packPrice: number;
  cigsPerPack: number;
  currency: string; // ISO 4217 code, e.g. "EUR", "TND"
  quitAt: number; // epoch ms
  dangerWindows: DangerWindow[];
  voiceNoteUri: string | null;
  onboarded: boolean;
  remindersEnabled: boolean;
};

export const TRIGGERS = [
  'stress',
  'coffee',
  'after_meal',
  'alcohol',
  'social',
  'boredom',
  'work_break',
  'other',
] as const;
export type Trigger = (typeof TRIGGERS)[number];

export const COUNTERMEASURES = [
  'sos_session',
  'gum_or_snack',
  'water',
  'walk',
  'leave_situation',
  'call_someone',
  'nothing_planned',
  'other',
] as const;
export type Countermeasure = (typeof COUNTERMEASURES)[number];

export type EventType = 'resisted' | 'slip';
export type EventSource = 'sos' | 'manual';

export type CravingEvent = {
  id: number;
  type: EventType;
  at: number; // epoch ms
  cigarettes: number; // 0 for resisted urges
  trigger: Trigger | null;
  missing: Countermeasure | null;
  source: EventSource;
  note: string | null;
};

export type NewCravingEvent = Omit<CravingEvent, 'id'>;

export type MilestoneSelfie = {
  milestoneId: string;
  uri: string;
  takenAt: number;
};

export type WishItem = {
  id: number;
  title: string;
  price: number;
  createdAt: number;
};

export const DEFAULT_DANGER_WINDOWS: DangerWindow[] = [
  { id: 'morning_coffee', label: 'Morning coffee', hour: 7, minute: 30, enabled: true },
  { id: 'work_break', label: 'Work break', hour: 10, minute: 30, enabled: false },
  { id: 'after_lunch', label: 'After lunch', hour: 13, minute: 0, enabled: true },
  { id: 'after_dinner', label: 'After dinner', hour: 19, minute: 30, enabled: true },
  { id: 'evening_drink', label: 'Evening drink', hour: 21, minute: 30, enabled: false },
];

export const DEFAULT_SETTINGS: Settings = {
  cigsPerDay: 15,
  packPrice: 0,
  cigsPerPack: 20,
  currency: 'EUR',
  quitAt: 0,
  dangerWindows: DEFAULT_DANGER_WINDOWS,
  voiceNoteUri: null,
  onboarded: false,
  remindersEnabled: false,
};
