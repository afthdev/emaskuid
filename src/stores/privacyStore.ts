import { create } from 'zustand';
import { PrefsStore } from '../data/local/prefsStore';

export interface PrivacyState {
  prefs: PrefsStore;
  hidden: boolean;

  init: (prefs: PrefsStore) => void;
  toggle: () => void;
}

const defaultPrefs = new PrefsStore();

/**
 * Controls whether the user's own money figures are shown or masked.
 * Public market prices are never affected — only savings-side nominals.
 */
export const usePrivacyStore = create<PrivacyState>((set, get) => ({
  prefs: defaultPrefs,
  hidden: defaultPrefs.hideNominal,

  init: (prefs) => set({ prefs, hidden: prefs.hideNominal }),

  toggle: () => {
    const next = !get().hidden;
    get().prefs.setHideNominal(next);
    set({ hidden: next });
  },
}));
