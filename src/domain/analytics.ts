import { HOUR_MS, MINUTE_MS } from './time';
import type { CravingEvent, DangerWindow, NewCravingEvent } from './types';

export function startOfLocalDay(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export type DayBucket = {
  dayStart: number;
  label: string; // "14/11"
  resisted: number;
  slips: number;
};

// One bucket per local day, oldest first, ending today.
export function dailyCounts(events: readonly CravingEvent[], days: number, nowMs: number): DayBucket[] {
  const today = new Date(startOfLocalDay(nowMs));
  const buckets: DayBucket[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i); // DST-safe day arithmetic
    buckets.push({ dayStart: d.getTime(), label: `${d.getDate()}/${d.getMonth() + 1}`, resisted: 0, slips: 0 });
  }
  const indexByDay = new Map(buckets.map((b, i) => [b.dayStart, i]));
  for (const event of events) {
    const i = indexByDay.get(startOfLocalDay(event.at));
    if (i === undefined) continue;
    if (event.type === 'slip') buckets[i].slips += 1;
    else buckets[i].resisted += 1;
  }
  return buckets;
}

export type HourBucket = {
  hour: number; // 0-23 local time
  resisted: number;
  slips: number;
  total: number;
};

export function hourlyHazard(events: readonly CravingEvent[], sinceMs: number): HourBucket[] {
  const buckets: HourBucket[] = Array.from({ length: 24 }, (_, hour) => ({ hour, resisted: 0, slips: 0, total: 0 }));
  for (const event of events) {
    if (event.at < sinceMs) continue;
    const bucket = buckets[new Date(event.at).getHours()];
    if (event.type === 'slip') bucket.slips += 1;
    else bucket.resisted += 1;
    bucket.total += 1;
  }
  return buckets;
}

export function peakHour(buckets: readonly HourBucket[]): HourBucket | null {
  let best: HourBucket | null = null;
  for (const b of buckets) {
    if (b.total > 0 && (best === null || b.total > best.total)) best = b;
  }
  return best;
}

export type RangeSummary = {
  resisted: number;
  slips: number;
  perDay: number;
  resistedShare: number | null; // 0..1, null when nothing logged
};

export function summarize(buckets: readonly DayBucket[]): RangeSummary {
  let resisted = 0;
  let slips = 0;
  for (const b of buckets) {
    resisted += b.resisted;
    slips += b.slips;
  }
  const total = resisted + slips;
  return {
    resisted,
    slips,
    perDay: buckets.length > 0 ? total / buckets.length : 0,
    resistedShare: total > 0 ? resisted / total : null,
  };
}

// Hours covered by enabled danger windows (a window covers its own hour).
export function dangerHours(windows: readonly DangerWindow[]): Set<number> {
  return new Set(windows.filter((w) => w.enabled).map((w) => w.hour));
}

// Development helper: realistic fake history with peaks after waking, lunch and dinner.
export function makeDemoEvents(nowMs: number, days: number, random: () => number = Math.random): NewCravingEvent[] {
  const hourWeights = [0, 0, 0, 0, 0, 0, 1, 4, 5, 3, 2, 2, 3, 6, 3, 2, 2, 2, 3, 4, 6, 4, 3, 1];
  const totalWeight = hourWeights.reduce((sum, w) => sum + w, 0);
  const pickHour = (): number => {
    let r = random() * totalWeight;
    for (let h = 0; h < 24; h += 1) {
      r -= hourWeights[h];
      if (r < 0) return h;
    }
    return 12;
  };

  const events: NewCravingEvent[] = [];
  const today = startOfLocalDay(nowMs);
  for (let d = days - 1; d >= 0; d -= 1) {
    const day = new Date(today);
    day.setDate(day.getDate() - d);
    // Older days have more cravings: ~10 per day fading to ~3.
    const count = Math.round(3 + 7 * (d / days) + random() * 2);
    for (let i = 0; i < count; i += 1) {
      const at = day.getTime() + pickHour() * HOUR_MS + Math.floor(random() * 60) * MINUTE_MS;
      if (at > nowMs) continue;
      const slip = random() < 0.05;
      events.push({
        type: slip ? 'slip' : 'resisted',
        at,
        cigarettes: slip ? 1 : 0,
        trigger: null,
        missing: null,
        source: random() < 0.4 ? 'sos' : 'manual',
        note: null,
      });
    }
  }
  return events;
}
