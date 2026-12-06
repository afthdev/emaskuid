import {
  transactionFromRecord,
  transactionToRecord,
  type Transaction,
} from '../models';
import type { AppDatabase } from '../local/localDatabase';

/** CRUD for locally stored savings transactions. */
export class TransactionRepository {
  private readonly db: AppDatabase;

  constructor(db: AppDatabase) {
    this.db = db;
  }

  async all(): Promise<Transaction[]> {
    const rows = await this.db.getAllRecords();
    rows.sort((a, b) => {
      const byDate = b.date.localeCompare(a.date);
      if (byDate !== 0) return byDate;
      return (b.id ?? 0) - (a.id ?? 0);
    });
    return rows.map(transactionFromRecord);
  }

  async insert(tx: Transaction): Promise<Transaction> {
    const record = transactionToRecord(tx);
    delete record.id;
    const id = await this.db.insertRecord(record);
    return { ...tx, id };
  }

  async update(tx: Transaction): Promise<void> {
    if (tx.id === undefined) {
      throw new Error('Cannot update transaction without id');
    }
    await this.db.updateRecord(transactionToRecord(tx));
  }

  async delete(id: number): Promise<void> {
    await this.db.deleteRecord(id);
  }
}
