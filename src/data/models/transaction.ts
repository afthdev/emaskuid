import { asDouble, asOptionalString } from './jsonUtils';
import type { TxType } from './transactionType';

/** A locally stored savings transaction (buy/sell gold). */
export interface Transaction {
  readonly id?: number;
  readonly type: TxType;
  readonly vendorSource: string;
  readonly vendorName: string;
  readonly materialType?: string | null;
  /** Grams. */
  readonly weight: number;
  /** Rupiah per gram. */
  readonly pricePerGram: number;
  readonly date: Date;
  readonly note?: string | null;
}

/** Row shape persisted in IndexedDB (matches the original SQLite schema). */
export interface TransactionRecord {
  id?: number;
  type: TxType;
  vendor_source: string;
  vendor_name: string;
  material_type: string | null;
  weight: number;
  price_per_gram: number;
  date: string;
  note: string | null;
}

export function transactionTotal(tx: Pick<Transaction, 'weight' | 'pricePerGram'>): number {
  return tx.weight * tx.pricePerGram;
}

export function transactionToRecord(tx: Transaction): TransactionRecord {
  const record: TransactionRecord = {
    type: tx.type,
    vendor_source: tx.vendorSource,
    vendor_name: tx.vendorName,
    material_type: tx.materialType ?? null,
    weight: tx.weight,
    price_per_gram: tx.pricePerGram,
    date: tx.date.toISOString(),
    note: tx.note ?? null,
  };
  if (tx.id !== undefined) {
    record.id = tx.id;
  }
  return record;
}

export function transactionFromRecord(record: TransactionRecord): Transaction {
  const parsedDate = new Date(record.date);
  return {
    id: typeof record.id === 'number' ? record.id : undefined,
    type: record.type === 'sell' ? 'sell' : 'buy',
    vendorSource: record.vendor_source ?? '',
    vendorName: record.vendor_name ?? '',
    materialType: asOptionalString(record.material_type),
    weight: asDouble(record.weight),
    pricePerGram: asDouble(record.price_per_gram),
    date: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
    note: asOptionalString(record.note),
  };
}
