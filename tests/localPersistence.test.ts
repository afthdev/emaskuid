import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { AppDatabase } from '../src/data/local/localDatabase';
import { TransactionRepository } from '../src/data/repositories/transactionRepository';

describe('Local persistence (IndexedDB)', () => {
  it('a transaction survives an app restart (real IndexedDB open/close/reopen)', async () => {
    const factory = new IDBFactory();
    const dbName = 'emasku_persist_test.db';

    // First run: user adds a transaction.
    const first = await AppDatabase.open({ factory, name: dbName });
    await new TransactionRepository(first).insert({
      type: 'buy',
      vendorSource: 'logammulia',
      vendorName: 'Logam Mulia',
      weight: 2,
      pricePerGram: 1_000_000,
      date: new Date(2026, 9, 1),
      note: 'cicilan pertama',
    });
    first.close();

    // Second run: fresh open reads the same database.
    const second = await AppDatabase.open({ factory, name: dbName });
    const rows = await new TransactionRepository(second).all();
    expect(rows).toHaveLength(1);
    expect(rows[0].weight).toBe(2);
    expect(rows[0].vendorName).toBe('Logam Mulia');
    expect(rows[0].note).toBe('cicilan pertama');
    second.close();
  });

  it('supports updating and deleting transactions', async () => {
    const factory = new IDBFactory();
    const db = await AppDatabase.open({ factory, name: 'emasku_crud_test.db' });
    const repo = new TransactionRepository(db);

    const saved = await repo.insert({
      type: 'buy',
      vendorSource: 'galeri24',
      vendorName: 'Galeri 24',
      weight: 5,
      pricePerGram: 2_350_000,
      date: new Date(2026, 9, 16),
      note: 'awal',
    });
    expect(saved.id).toBeTypeOf('number');

    await repo.update({ ...saved, note: 'diubah', weight: 10 });
    const afterEdit = await repo.all();
    expect(afterEdit[0].weight).toBe(10);
    expect(afterEdit[0].note).toBe('diubah');

    await repo.delete(saved.id as number);
    expect(await repo.all()).toHaveLength(0);
    db.close();
  });
});
