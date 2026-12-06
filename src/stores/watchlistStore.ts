import { create } from 'zustand';
import { PrefsStore } from '../data/local/prefsStore';

export interface WatchlistState {
  prefs: PrefsStore;
  primary: string;
  watchlist: string[];

  init: (prefs: PrefsStore) => void;
  isWatched: (source: string) => boolean;
  setPrimary: (source: string) => void;
  toggleWatch: (source: string) => void;
}

const defaultPrefs = new PrefsStore();

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  prefs: defaultPrefs,
  primary: defaultPrefs.primaryVendor ?? '',
  watchlist: defaultPrefs.watchlist,

  init: (prefs) =>
    set({
      prefs,
      primary: prefs.primaryVendor ?? '',
      watchlist: prefs.watchlist,
    }),

  isWatched: (source) => get().watchlist.includes(source),

  setPrimary: (source) => {
    const { prefs, watchlist } = get();
    const nextWatchlist = watchlist.includes(source)
      ? watchlist
      : [...watchlist, source];
    prefs.setPrimaryVendor(source);
    if (!watchlist.includes(source)) {
      prefs.setWatchlist(nextWatchlist);
    }
    set({ primary: source, watchlist: nextWatchlist });
  },

  toggleWatch: (source) => {
    const { prefs, primary, watchlist } = get();
    const exists = watchlist.includes(source);
    const nextWatchlist = exists
      ? watchlist.filter((s) => s !== source)
      : [...watchlist, source];
    const nextPrimary = exists && primary === source ? '' : primary;

    prefs.setWatchlist(nextWatchlist);
    if (nextPrimary.length === 0) {
      prefs.setPrimaryVendor(null);
    }
    set({ watchlist: nextWatchlist, primary: nextPrimary });
  },
}));
