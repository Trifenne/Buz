import { create } from 'zustand';
import type { Lang } from './i18n';

export type Page = 'home' | 'games' | 'rooms' | 'room' | 'translation' | 'leaderboard' | 'profile' | 'settings' | 'admin' | 'login' | 'signup';

interface UIState {
  page: Page;
  activeRoomId: string | null;
  menuOpen: boolean;
  lang: Lang;
  setPage: (p: Page) => void;
  setRoom: (id: string | null) => void;
  setMenuOpen: (v: boolean) => void;
  setLangUI: (l: Lang) => void;
}

export const useUI = create<UIState>((set) => ({
  page: 'home',
  activeRoomId: null,
  menuOpen: false,
  lang: 'fr',
  setPage: (p) => set({ page: p, menuOpen: false }),
  setRoom: (id) => set({ activeRoomId: id }),
  setMenuOpen: (v) => set({ menuOpen: v }),
  setLangUI: (l) => set({ lang: l }),
}));
