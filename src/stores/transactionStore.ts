import { create } from 'zustand';
import { Portfolio } from '../core/utils/portfolio';
import type { Transaction } from '../data/models';
import type { TransactionRepository } from '../data/repositories/transactionRepository';

export interface TransactionState {
  repo: TransactionRepository | null;
  transactions: Transaction[];
  loading: boolean;

  init: (repo: TransactionRepository) => Promise<void>;
  reset: (repo?: TransactionRepository | null) => void;
  load: () => Promise<void>;
  add: (tx: Transaction) => Promise<void>;
  edit: (tx: Transaction) => Promise<void>;
  remove: (id: number) => Promise<void>;
  sorted: () => Transaction[];
  portfolio: () => Portfolio;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  repo: null,
  transactions: [],
  loading: false,

  init: async (repo) => {
    set({ repo });
    await get().load();
  },

  reset: (repo = null) => set({ repo, transactions: [], loading: false }),

  load: async () => {
    const repo = get().repo;
    if (!repo) return;
    set({ loading: true });
    try {
      const items = await repo.all();
      set({ transactions: items });
    } finally {
      set({ loading: false });
    }
  },

  add: async (tx) => {
    const repo = get().repo;
    if (!repo) return;
    const saved = await repo.insert(tx);
    set((state) => ({ transactions: [saved, ...state.transactions] }));
  },

  edit: async (tx) => {
    const repo = get().repo;
    if (!repo) return;
    await repo.update(tx);
    set((state) => ({
      transactions: state.transactions.map((e) => (e.id === tx.id ? tx : e)),
    }));
  },

  remove: async (id) => {
    const repo = get().repo;
    if (!repo) return;
    await repo.delete(id);
    set((state) => ({
      transactions: state.transactions.filter((e) => e.id !== id),
    }));
  },

  sorted: () => {
    const list = [...get().transactions];
    list.sort((a, b) => b.date.getTime() - a.date.getTime());
    return list;
  },

  portfolio: () => new Portfolio(get().transactions),
}));
