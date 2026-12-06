export type ThemeModeSetting = 'system' | 'light' | 'dark';

const K_PRIMARY = 'primary_vendor';
const K_WATCHLIST = 'watchlist_sources';
const K_THEME = 'theme_mode';
const K_HIDE_NOMINAL = 'hide_nominal';

class MemoryStorage implements Storage {
  private readonly map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) ?? null) : null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

function defaultStorage(): Storage {
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage;
    }
  } catch {
    // Storage access blocked (e.g. private browsing restrictions).
  }
  return new MemoryStorage();
}

/**
 * Small persistent key-value store: primary toko, watchlist, theme, privacy flag.
 * Note: Stores only non-sensitive UI preferences (no auth tokens or secrets).
 */
export class PrefsStore {
  private readonly storage: Storage;

  constructor(storage?: Storage) {
    this.storage = storage ?? defaultStorage();
  }

  static createMemory(): PrefsStore {
    return new PrefsStore(new MemoryStorage());
  }

  get primaryVendor(): string | null {
    return this.storage.getItem(K_PRIMARY);
  }

  setPrimaryVendor(source: string | null): void {
    if (source == null || source.length === 0) {
      this.storage.removeItem(K_PRIMARY);
    } else {
      this.storage.setItem(K_PRIMARY, source);
    }
  }

  get watchlist(): string[] {
    const raw = this.storage.getItem(K_WATCHLIST);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((x): x is string => typeof x === 'string');
      }
      return [];
    } catch {
      return [];
    }
  }

  setWatchlist(sources: string[]): void {
    this.storage.setItem(K_WATCHLIST, JSON.stringify(sources));
  }

  get themeMode(): ThemeModeSetting {
    const v = this.storage.getItem(K_THEME);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
    return 'system';
  }

  setThemeMode(mode: ThemeModeSetting): void {
    this.storage.setItem(K_THEME, mode);
  }

  get hideNominal(): boolean {
    return this.storage.getItem(K_HIDE_NOMINAL) === 'true';
  }

  setHideNominal(value: boolean): void {
    this.storage.setItem(K_HIDE_NOMINAL, value ? 'true' : 'false');
  }
}
