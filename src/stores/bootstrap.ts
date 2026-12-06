import { ApiClient } from '../data/api/apiClient';
import { AppDatabase } from '../data/local/localDatabase';
import { PrefsStore } from '../data/local/prefsStore';
import { TransactionRepository } from '../data/repositories/transactionRepository';
import { useNewsStore } from './newsStore';
import { usePriceStore } from './priceStore';
import { usePrivacyStore } from './privacyStore';
import { useTransactionStore } from './transactionStore';
import { useWatchlistStore } from './watchlistStore';

let initialized = false;

export async function bootstrapApp(): Promise<void> {
  if (initialized) return;
  initialized = true;

  const api = new ApiClient();
  const prefs = new PrefsStore();

  useWatchlistStore.getState().init(prefs);
  usePrivacyStore.getState().init(prefs);
  usePriceStore.getState().setApi(api);
  useNewsStore.getState().setApi(api);

  try {
    const database = await AppDatabase.open();
    const repo = new TransactionRepository(database);
    await useTransactionStore.getState().init(repo);
  } catch {
    // IndexedDB unavailable in restricted environments; keep empty in-memory list.
  }

  // Kick off initial network loads in parallel (mirrors GetX controllers' onInit).
  void usePriceStore.getState().load();
  void useNewsStore.getState().load();
}
