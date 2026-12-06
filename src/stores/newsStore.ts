import { create } from 'zustand';
import { ApiClient } from '../data/api/apiClient';
import type { NewsDetail, NewsItem } from '../data/models';

export interface NewsState {
  api: ApiClient;
  items: NewsItem[];
  loading: boolean;
  error: string;

  setApi: (api: ApiClient) => void;
  reset: (api?: ApiClient) => void;
  load: () => Promise<void>;
  detail: (url: string) => Promise<NewsDetail>;
}

export const useNewsStore = create<NewsState>((set, get) => ({
  api: new ApiClient(),
  items: [],
  loading: false,
  error: '',

  setApi: (api) => set({ api }),

  reset: (api) =>
    set({
      api: api ?? new ApiClient(),
      items: [],
      loading: false,
      error: '',
    }),

  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: '' });
    try {
      const items = await get().api.news();
      set({ items });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    } finally {
      set({ loading: false });
    }
  },

  detail: (url) => get().api.newsDetail(url),
}));
