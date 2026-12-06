import { create } from 'zustand';
import { Fmt } from '../core/utils/formatters';
import { ApiClient } from '../data/api/apiClient';
import type { GoldPrice, PriceSource } from '../data/models';

export interface PriceState {
  api: ApiClient;
  sources: PriceSource[];
  pricesBySource: Record<string, GoldPrice[]>;
  loading: boolean;
  error: string;
  lastUpdated: string;
  historyCache: Record<string, GoldPrice[]>;
  loadingHistory: Record<string, boolean>;

  setApi: (api: ApiClient) => void;
  reset: (api?: ApiClient) => void;
  load: (options?: { force?: boolean }) => Promise<void>;
  hasData: () => boolean;
  pricesFor: (source: string) => GoldPrice[];
  allPrices: () => GoldPrice[];
  sourceByName: (name: string) => PriceSource | null;
  referencePrice: (
    source: string,
    options?: { weight?: number; material?: string },
  ) => GoldPrice | null;
  buybackPerGram: (
    source: string,
    options?: { material?: string },
  ) => number | null;
  valuationPerGram: (
    source: string,
    options?: { material?: string },
  ) => number | null;
  isLoadingHistory: (key: string) => boolean;
  priceOnDate: (
    source: string,
    options: { weight: number; date: Date; material?: string },
  ) => Promise<GoldPrice | null>;
  history: (
    source: string,
    options?: { weight?: number; material?: string; force?: boolean },
  ) => Promise<GoldPrice[]>;
}

function bestRow(rows: GoldPrice[]): GoldPrice {
  const priced = rows.filter((p) => p.sellPrice != null);
  if (priced.length === 0) return rows[0];
  priced.sort((a, b) => (a.sellPrice as number) - (b.sellPrice as number));
  return priced[0];
}

function dayStamp(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export const usePriceStore = create<PriceState>((set, get) => ({
  api: new ApiClient(),
  sources: [],
  pricesBySource: {},
  loading: false,
  error: '',
  lastUpdated: '',
  historyCache: {},
  loadingHistory: {},

  setApi: (api) => set({ api }),

  reset: (api) =>
    set({
      api: api ?? new ApiClient(),
      sources: [],
      pricesBySource: {},
      loading: false,
      error: '',
      lastUpdated: '',
      historyCache: {},
      loadingHistory: {},
    }),

  load: async (options = {}) => {
    const force = options.force ?? false;
    if (get().loading) return;
    set({ loading: true, error: '' });

    try {
      const api = get().api;
      let sources = get().sources;
      if (sources.length === 0 || force) {
        sources = await api.sources();
        set({ sources });
      }

      const results = await Promise.all(
        sources.map(async (s): Promise<[string, GoldPrice[]] | null> => {
          try {
            return [s.name, await api.prices(s.name)];
          } catch {
            return null;
          }
        }),
      );

      const map: Record<string, GoldPrice[]> = {};
      for (const entry of results) {
        if (entry) {
          map[entry[0]] = entry[1];
        }
      }

      if (Object.keys(map).length > 0) {
        set((state) => ({
          pricesBySource: map,
          historyCache: force ? {} : state.historyCache,
          lastUpdated: Fmt.dateTime(new Date()),
        }));
      } else if (get().error.length === 0) {
        set({ error: 'Data harga tidak tersedia saat ini.' });
      }
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    } finally {
      set({ loading: false });
    }
  },

  hasData: () => Object.keys(get().pricesBySource).length > 0,

  pricesFor: (source) => get().pricesBySource[source] ?? [],

  allPrices: () => Object.values(get().pricesBySource).flat(),

  sourceByName: (name) => get().sources.find((s) => s.name === name) ?? null,

  referencePrice: (source, options = {}) => {
    const material = (options.material ?? 'gold').toLowerCase();
    const rows = get()
      .pricesFor(source)
      .filter((p) => p.material.toLowerCase() === material);
    if (rows.length === 0) return null;

    if (options.weight !== undefined) {
      const exact = rows.filter((p) => p.weight === options.weight);
      if (exact.length > 0) return bestRow(exact);
    }
    const oneGram = rows.filter((p) => p.weight === 1);
    if (oneGram.length > 0) return bestRow(oneGram);
    return bestRow(rows);
  },

  buybackPerGram: (source, options = {}) => {
    const material = (options.material ?? 'gold').toLowerCase();
    const rows = get()
      .pricesFor(source)
      .filter(
        (p) =>
          p.material.toLowerCase() === material && p.buybackPrice != null,
      );
    if (rows.length === 0) return null;
    const oneGram = rows.filter((p) => p.weight === 1);
    const pool = [...(oneGram.length > 0 ? oneGram : rows)];
    pool.sort((a, b) => a.weight - b.weight);
    return pool[0].buybackPrice;
  },

  valuationPerGram: (source, options = {}) => {
    const material = options.material ?? 'gold';
    const buyback = get().buybackPerGram(source, { material });
    if (buyback != null) return buyback;
    return (
      get().referencePrice(source, { weight: 1, material })?.sellPrice ?? null
    );
  },

  isLoadingHistory: (key) => Boolean(get().loadingHistory[key]),

  priceOnDate: async (source, options) => {
    const material = options.material ?? 'gold';
    const items = await get().history(source, {
      weight: options.weight,
      material,
    });
    const targetDay = dayStamp(options.date);
    let bestDay: number | null = null;
    let best: GoldPrice | null = null;

    for (const p of items) {
      const parsed = Fmt.parseDate(p.recordedDate);
      if (!parsed) continue;
      const priceDay = dayStamp(parsed);
      if (priceDay > targetDay) continue;
      if (bestDay === null || priceDay > bestDay) {
        bestDay = priceDay;
        best = p;
      } else if (priceDay === bestDay) {
        const bestSell = best?.sellPrice ?? null;
        const sell = p.sellPrice;
        if (sell != null && (bestSell == null || sell < bestSell)) {
          best = p;
        }
      }
    }
    return best;
  },

  history: async (source, options = {}) => {
    const force = options.force ?? false;
    const key = `${source}|${options.weight ?? ''}|${options.material ?? ''}`;
    const cached = get().historyCache[key];
    if (!force && cached) return cached;

    set((state) => ({
      loadingHistory: { ...state.loadingHistory, [key]: true },
    }));

    try {
      const page = await get().api.history(source, {
        length: 200,
        weight: options.weight,
        material: options.material,
      });
      set((state) => ({
        historyCache: { ...state.historyCache, [key]: page.items },
      }));
      return page.items;
    } finally {
      set((state) => {
        const next = { ...state.loadingHistory };
        delete next[key];
        return { loadingHistory: next };
      });
    }
  },
}));
