import type { GoldPrice } from './goldPrice';

/** Paginated payload of `/api/prices/:source/history`. */
export interface HistoryPage {
  readonly items: GoldPrice[];
  readonly page: number;
  readonly totalPages: number;
}
