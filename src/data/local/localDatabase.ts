import type { TransactionRecord } from '../models';

const DEFAULT_DB_NAME = 'emasku.db';
const DB_VERSION = 1;
const STORE_TRANSACTIONS = 'transactions';

export interface OpenDatabaseOptions {
  factory?: IDBFactory;
  name?: string;
}

/**
 * Opens (and migrates) the local IndexedDB database.
 * Mirrors the original SQLite `emasku.db` schema (`transactions` table + `idx_tx_date` index).
 */
export class AppDatabase {
  private readonly db: IDBDatabase;

  private constructor(db: IDBDatabase) {
    this.db = db;
  }

  static open(options: OpenDatabaseOptions = {}): Promise<AppDatabase> {
    const factory = options.factory ?? globalThis.indexedDB;
    const name = options.name ?? DEFAULT_DB_NAME;

    return new Promise((resolve, reject) => {
      const request = factory.open(name, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_TRANSACTIONS)) {
          const store = db.createObjectStore(STORE_TRANSACTIONS, {
            keyPath: 'id',
            autoIncrement: true,
          });
          store.createIndex('idx_tx_date', 'date', { unique: false });
        }
      };

      request.onsuccess = () => resolve(new AppDatabase(request.result));
      request.onerror = () =>
        reject(request.error ?? new Error('Failed to open IndexedDB'));
    });
  }

  getAllRecords(): Promise<TransactionRecord[]> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_TRANSACTIONS, 'readonly');
      const store = tx.objectStore(STORE_TRANSACTIONS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as TransactionRecord[]);
      req.onerror = () =>
        reject(req.error ?? new Error('Failed to read transactions'));
    });
  }

  insertRecord(record: Omit<TransactionRecord, 'id'>): Promise<number> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_TRANSACTIONS, 'readwrite');
      const store = tx.objectStore(STORE_TRANSACTIONS);
      const req = store.add(record);
      req.onsuccess = () => resolve(Number(req.result));
      req.onerror = () =>
        reject(req.error ?? new Error('Failed to insert transaction'));
    });
  }

  updateRecord(record: TransactionRecord): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_TRANSACTIONS, 'readwrite');
      const store = tx.objectStore(STORE_TRANSACTIONS);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error('Failed to update transaction'));
    });
  }

  deleteRecord(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE_TRANSACTIONS, 'readwrite');
      const store = tx.objectStore(STORE_TRANSACTIONS);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error('Failed to delete transaction'));
    });
  }

  close(): void {
    this.db.close();
  }
}
