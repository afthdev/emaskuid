import { create } from 'zustand';

export interface SnackbarMessage {
  id: number;
  title: string;
  message: string;
}

export interface SnackbarState {
  current: SnackbarMessage | null;
  show: (title: string, message: string) => void;
  dismiss: () => void;
}

let seq = 0;
let dismissTimer: ReturnType<typeof setTimeout> | null = null;

export const useSnackbarStore = create<SnackbarState>((set) => ({
  current: null,

  show: (title, message) => {
    if (dismissTimer) {
      globalThis.clearTimeout(dismissTimer);
    }
    const id = ++seq;
    set({ current: { id, title, message } });
    dismissTimer = globalThis.setTimeout(() => {
      set((state) => (state.current?.id === id ? { current: null } : state));
    }, 3500);
  },

  dismiss: () => {
    if (dismissTimer) {
      globalThis.clearTimeout(dismissTimer);
      dismissTimer = null;
    }
    set({ current: null });
  },
}));
