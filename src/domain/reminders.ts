import { shiftWindow } from './settingsDraft';
import type { DangerWindow } from './types';

export const REMINDER_LEAD_MINUTES = 10;

// 07:30 window with a 10-minute lead → 07:20. Wraps around midnight (00:05 → 23:55).
export function reminderTime(window: DangerWindow, leadMinutes = REMINDER_LEAD_MINUTES): { hour: number; minute: number } {
  const shifted = shiftWindow(window, -leadMinutes);
  return { hour: shifted.hour, minute: shifted.minute };
}
