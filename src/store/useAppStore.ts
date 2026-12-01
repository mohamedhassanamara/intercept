import { create } from 'zustand';
import * as repo from '@/db/repository';
import {
  DEFAULT_SETTINGS,
  type CravingEvent,
  type MilestoneSelfie,
  type NewCravingEvent,
  type Settings,
  type WishItem,
} from '@/domain/types';
import { deleteDocumentFile, deleteDocumentFolder } from '@/services/media';

type AppState = {
  ready: boolean;
  error: string | null;
  settings: Settings | null;
  events: CravingEvent[]; // newest first
  selfies: Record<string, MilestoneSelfie>;
  wishlist: WishItem[];

  boot: () => Promise<void>;
  saveSettings: (patch: Partial<Settings>) => Promise<void>;
  logEvent: (event: NewCravingEvent) => Promise<CravingEvent>;
  removeEvent: (id: number) => Promise<void>;
  setSelfie: (selfie: MilestoneSelfie) => Promise<void>;
  removeSelfie: (milestoneId: string) => Promise<void>;
  addWish: (title: string, price: number) => Promise<void>;
  removeWish: (id: number) => Promise<void>;
  resetAll: () => Promise<void>;
  importEvents: (events: NewCravingEvent[]) => Promise<void>;
};

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const useAppStore = create<AppState>()((set, get) => ({
  ready: false,
  error: null,
  settings: null,
  events: [],
  selfies: {},
  wishlist: [],

  boot: async () => {
    try {
      const [settings, events, selfies, wishlist] = await Promise.all([
        repo.loadSettings(),
        repo.listEvents(),
        repo.listSelfies(),
        repo.listWishlist(),
      ]);
      set({
        settings,
        events,
        selfies: Object.fromEntries(selfies.map((s) => [s.milestoneId, s])),
        wishlist,
        ready: true,
        error: null,
      });
    } catch (error) {
      set({ error: toMessage(error), ready: false });
    }
  },

  saveSettings: async (patch) => {
    const next: Settings = { ...(get().settings ?? DEFAULT_SETTINGS), ...patch };
    await repo.saveSettings(next);
    set({ settings: next });
  },

  logEvent: async (input) => {
    const id = await repo.insertEvent(input);
    const event: CravingEvent = { ...input, id };
    set((state) => ({
      events: [event, ...state.events].sort((a, b) => b.at - a.at),
    }));
    return event;
  },

  removeEvent: async (id) => {
    await repo.deleteEvent(id);
    set((state) => ({ events: state.events.filter((e) => e.id !== id) }));
  },

  importEvents: async (input) => {
    await repo.insertEvents(input);
    const events = await repo.listEvents();
    set({ events });
  },

  setSelfie: async (selfie) => {
    const previous = get().selfies[selfie.milestoneId];
    await repo.upsertSelfie(selfie);
    // Only delete the old file after the database points at the new one.
    if (previous && previous.uri !== selfie.uri) deleteDocumentFile(previous.uri);
    set((state) => ({ selfies: { ...state.selfies, [selfie.milestoneId]: selfie } }));
  },

  removeSelfie: async (milestoneId) => {
    const previous = get().selfies[milestoneId];
    await repo.deleteSelfie(milestoneId);
    if (previous) deleteDocumentFile(previous.uri);
    set((state) => {
      const next = { ...state.selfies };
      delete next[milestoneId];
      return { selfies: next };
    });
  },

  addWish: async (title, price) => {
    const item = await repo.addWishItem(title, price);
    set((state) => ({
      wishlist: [...state.wishlist, item].sort((a, b) => a.price - b.price),
    }));
  },

  removeWish: async (id) => {
    await repo.deleteWishItem(id);
    set((state) => ({ wishlist: state.wishlist.filter((w) => w.id !== id) }));
  },

  resetAll: async () => {
    await repo.resetAllData();
    deleteDocumentFolder('voice');
    deleteDocumentFolder('selfies');
    set({ settings: null, events: [], selfies: {}, wishlist: [] });
  },
}));
