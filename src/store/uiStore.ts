// UI state: theme palette/mode, global location picker trigger, toast queue, and local heads-up push banners
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { asyncStorageAdapter } from '../services/storage';
import { DEFAULT_PALETTE, type PaletteId } from '../config/theme';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ToastItem {
  id: number;
  msg: string;
  type: 'success' | 'error' | 'info';
}

export type PushApp = 'customer' | 'artist';
export type PushTone = 'rose' | 'gold' | 'plum' | 'green' | 'whatsapp';

export interface PushNotification {
  id: string;
  app: PushApp;
  title: string;
  body: string;
  icon: string;
  tone: PushTone;
  ts: number;
  flag?: string;
  action?: { label: string; kind: string; refId?: string | null } | null;
}

export interface PushFireInput {
  app: PushApp;
  title: string;
  body: string;
  icon: string;
  tone?: PushTone;
  flag?: string;
  dedupeId?: string;
  action?: PushNotification['action'];
}

let nextToastId = 1;

interface UiState {
  themeMode: ThemeMode;
  palette: PaletteId;
  setThemeMode: (mode: ThemeMode) => void;
  setPalette: (palette: PaletteId) => void;

  locSheetOpen: boolean;
  openLocSheet: () => void;
  closeLocSheet: () => void;

  introSeen: boolean;
  setIntroSeen: (seen: boolean) => void;

  toasts: ToastItem[];
  toast: (msg: string, type?: ToastItem['type']) => void;
  dismissToast: (id: number) => void;

  pushes: PushNotification[];
  pushFire: (p: PushFireInput, opts?: { pushEnabled?: boolean; reminderFlags?: Record<string, boolean> }) => boolean;
  pushDismiss: (id: string) => void;
  pushClearApp: (app: PushApp) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      themeMode: 'light',
      palette: DEFAULT_PALETTE,
      setThemeMode: (themeMode) => set({ themeMode }),
      setPalette: (palette) => set({ palette }),

      locSheetOpen: false,
      openLocSheet: () => set({ locSheetOpen: true }),
      closeLocSheet: () => set({ locSheetOpen: false }),

      introSeen: false,
      setIntroSeen: (introSeen) => set({ introSeen }),

      toasts: [],
      toast: (msg, type = 'success') => {
        const id = nextToastId++;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, msg, type }] }));
        setTimeout(() => get().dismissToast(id), 3200);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      pushes: [],
      pushFire: (p, opts) => {
        if (opts?.pushEnabled === false) return false;
        if (opts?.reminderFlags?.master === false) return false;
        if (p.flag && opts?.reminderFlags?.[p.flag] === false) return false;

        const id = p.dedupeId ?? `push:${p.app}:${p.title}:${Date.now()}`;
        if (get().pushes.some((x) => x.id === id)) return false;

        const n: PushNotification = {
          id,
          app: p.app,
          title: p.title,
          body: p.body,
          icon: p.icon,
          tone: p.tone ?? 'plum',
          ts: Date.now(),
          flag: p.flag,
          action: p.action ?? null,
        };
        set((s) => {
          const mine = s.pushes.filter((x) => x.app === p.app).slice(-2);
          const rest = s.pushes.filter((x) => x.app !== p.app);
          return { pushes: [...rest, ...mine, n] };
        });
        return true;
      },
      pushDismiss: (id) => set((s) => ({ pushes: s.pushes.filter((p) => p.id !== id) })),
      pushClearApp: (app) => set((s) => ({ pushes: s.pushes.filter((p) => p.app !== app) })),
    }),
    {
      name: 'veloria.ui',
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({ themeMode: s.themeMode, palette: s.palette, introSeen: s.introSeen }),
    },
  ),
);
