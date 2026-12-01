const DAY_MS = 86_400_000; // underscores are just digit separators

// Builds a quit timestamp from "N days ago at HH:MM", never later than now.
export function computeQuitAt(nowMs: number, daysAgo: number, hour: number, minute: number): number {
  const d = new Date(nowMs);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return Math.min(d.getTime(), nowMs);
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

// The inverse: splits a timestamp back into the three stepper values.
export function splitQuitAt(
  quitAt: number,
  nowMs: number,
): { daysAgo: number; hour: number; minute: number } {
  const q = new Date(quitAt);
  // Math.round absorbs 23h/25h days around daylight-saving changes.
  const daysAgo = Math.max(0, Math.round((startOfDay(nowMs) - startOfDay(quitAt)) / DAY_MS));
  return { daysAgo, hour: q.getHours(), minute: q.getMinutes() - (q.getMinutes() % 5) };
}
