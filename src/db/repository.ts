import { getDb } from './database';
import {
  DEFAULT_DANGER_WINDOWS,
  type CravingEvent,
  type Countermeasure,
  type DangerWindow,
  type MilestoneSelfie,
  type NewCravingEvent,
  type Settings,
  type Trigger,
  type WishItem,
} from '@/domain/types';

// Row types mirror the SQL columns exactly (snake_case).
type SettingsRow = {
  cigs_per_day: number;
  pack_price: number;
  cigs_per_pack: number;
  currency: string;
  quit_at: number;
  danger_windows: string;
  voice_note_uri: string | null;
  onboarded: number;
  reminders_enabled: number;
};

type EventRow = {
  id: number;
  type: string;
  at: number;
  cigarettes: number;
  trigger_kind: string | null;
  missing_countermeasure: string | null;
  source: string;
  note: string | null;
};

type SelfieRow = {
  milestone_id: string;
  uri: string;
  taken_at: number;
};

type WishRow = {
  id: number;
  title: string;
  price: number;
  created_at: number;
};

function parseWindows(json: string): DangerWindow[] {
  try {
    const value: unknown = JSON.parse(json);
    return Array.isArray(value) ? (value as DangerWindow[]) : DEFAULT_DANGER_WINDOWS;
  } catch {
    return DEFAULT_DANGER_WINDOWS;
  }
}

function rowToSettings(row: SettingsRow): Settings {
  return {
    cigsPerDay: row.cigs_per_day,
    packPrice: row.pack_price,
    cigsPerPack: row.cigs_per_pack,
    currency: row.currency,
    quitAt: row.quit_at,
    dangerWindows: parseWindows(row.danger_windows),
    voiceNoteUri: row.voice_note_uri,
    onboarded: row.onboarded === 1,
    remindersEnabled: row.reminders_enabled === 1,
  };
}

function rowToEvent(row: EventRow): CravingEvent {
  return {
    id: row.id,
    type: row.type === 'slip' ? 'slip' : 'resisted',
    at: row.at,
    cigarettes: row.cigarettes,
    trigger: row.trigger_kind as Trigger | null,
    missing: row.missing_countermeasure as Countermeasure | null,
    source: row.source === 'sos' ? 'sos' : 'manual',
    note: row.note,
  };
}

// ---------- settings ----------

export async function loadSettings(): Promise<Settings | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<SettingsRow>('SELECT * FROM settings WHERE id = 1');
  return row ? rowToSettings(row) : null;
}

export async function saveSettings(s: Settings): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO settings
       (id, cigs_per_day, pack_price, cigs_per_pack, currency, quit_at, danger_windows,
        voice_note_uri, onboarded, reminders_enabled)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       cigs_per_day = excluded.cigs_per_day,
       pack_price = excluded.pack_price,
       cigs_per_pack = excluded.cigs_per_pack,
       currency = excluded.currency,
       quit_at = excluded.quit_at,
       danger_windows = excluded.danger_windows,
       voice_note_uri = excluded.voice_note_uri,
       onboarded = excluded.onboarded,
       reminders_enabled = excluded.reminders_enabled`,
    [
      s.cigsPerDay,
      s.packPrice,
      s.cigsPerPack,
      s.currency,
      s.quitAt,
      JSON.stringify(s.dangerWindows),
      s.voiceNoteUri,
      s.onboarded ? 1 : 0,
      s.remindersEnabled ? 1 : 0,
    ],
  );
}

// ---------- events ----------

export async function insertEvent(event: NewCravingEvent): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO events (type, at, cigarettes, trigger_kind, missing_countermeasure, source, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [event.type, event.at, event.cigarettes, event.trigger, event.missing, event.source, event.note],
  );
  return result.lastInsertRowId;
}

export async function listEvents(sinceMs = 0): Promise<CravingEvent[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<EventRow>(
    'SELECT * FROM events WHERE at >= ? ORDER BY at DESC',
    [sinceMs],
  );
  return rows.map(rowToEvent);
}

export async function deleteEvent(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM events WHERE id = ?', [id]);
}

export async function countEventsByType(): Promise<{ resisted: number; slip: number }> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ type: string; n: number }>(
    'SELECT type, COUNT(*) AS n FROM events GROUP BY type',
  );
  const counts = { resisted: 0, slip: 0 };
  for (const row of rows) {
    if (row.type === 'resisted' || row.type === 'slip') {
      counts[row.type] = row.n;
    }
  }
  return counts;
}

export async function insertEvents(events: readonly NewCravingEvent[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const event of events) {
      await db.runAsync(
        `INSERT INTO events (type, at, cigarettes, trigger_kind, missing_countermeasure, source, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [event.type, event.at, event.cigarettes, event.trigger, event.missing, event.source, event.note],
      );
    }
  });
}

// ---------- selfies ----------

export async function upsertSelfie(selfie: MilestoneSelfie): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO milestone_selfies (milestone_id, uri, taken_at) VALUES (?, ?, ?)
     ON CONFLICT (milestone_id) DO UPDATE SET uri = excluded.uri, taken_at = excluded.taken_at`,
    [selfie.milestoneId, selfie.uri, selfie.takenAt],
  );
}

export async function listSelfies(): Promise<MilestoneSelfie[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<SelfieRow>('SELECT * FROM milestone_selfies');
  return rows.map((r) => ({ milestoneId: r.milestone_id, uri: r.uri, takenAt: r.taken_at }));
}

export async function deleteSelfie(milestoneId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM milestone_selfies WHERE milestone_id = ?', [milestoneId]);
}

// ---------- wishlist ----------

export async function listWishlist(): Promise<WishItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<WishRow>('SELECT * FROM wishlist ORDER BY price ASC');
  return rows.map((r) => ({ id: r.id, title: r.title, price: r.price, createdAt: r.created_at }));
}

export async function addWishItem(title: string, price: number): Promise<WishItem> {
  const db = await getDb();
  const createdAt = Date.now();
  const result = await db.runAsync(
    'INSERT INTO wishlist (title, price, created_at) VALUES (?, ?, ?)',
    [title, price, createdAt],
  );
  return { id: result.lastInsertRowId, title, price, createdAt };
}

export async function deleteWishItem(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM wishlist WHERE id = ?', [id]);
}

// ---------- danger zone ----------

export async function resetAllData(): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync(
      'DELETE FROM events; DELETE FROM settings; DELETE FROM milestone_selfies; DELETE FROM wishlist;',
    );
  });
}
