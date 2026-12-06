import { describe, expect, it } from 'vitest';
import { Portfolio } from '../src/core/utils/portfolio';
import {
  goldPriceFromJson,
  goldPriceSpread,
  transactionTotal,
  type GoldPrice,
  type Transaction,
  type TxType,
} from '../src/data/models';

function tx(type: TxType, weight: number, pricePerGram: number): Transaction {
  return {
    type,
    vendorSource: 'v',
    vendorName: 'V',
    weight,
    pricePerGram,
    date: new Date(2026, 0, 1),
  };
}

describe('Portfolio', () => {
  it('empty portfolio is zeroed out', () => {
    const p = new Portfolio([]);
    expect(p.gramsHeld).toBe(0);
    expect(p.avgBuyPrice).toBe(0);
    expect(p.netInvested).toBe(0);
    expect(p.unrealizedPercent(1000)).toBe(0);
  });

  it('holdings = buys minus sells', () => {
    const p = new Portfolio([
      tx('buy', 10, 1_000_000),
      tx('sell', 4, 1_100_000),
    ]);
    expect(p.gramsHeld).toBe(6);
  });

  it('average buy price is weight-weighted', () => {
    const p = new Portfolio([
      tx('buy', 1, 1_000_000),
      tx('buy', 3, 2_000_000),
    ]);
    expect(p.totalBuyWeight).toBe(4);
    expect(p.totalBuyCost).toBe(7_000_000);
    expect(p.avgBuyPrice).toBe(1_750_000);
  });

  it('net invested nets out sell proceeds', () => {
    const p = new Portfolio([
      tx('buy', 2, 1_000_000),
      tx('sell', 1, 1_200_000),
    ]);
    expect(p.totalBuyCost).toBe(2_000_000);
    expect(p.totalSellProceeds).toBe(1_200_000);
    expect(p.netInvested).toBe(800_000);
  });

  it('unrealized gain and percent follow market price', () => {
    const p = new Portfolio([tx('buy', 2, 1_000_000)]);
    expect(p.portfolioValue(1_100_000)).toBe(2_200_000);
    expect(p.unrealized(1_100_000)).toBe(200_000);
    expect(p.unrealizedPercent(1_100_000)).toBe(10);
  });

  it('a transaction entered as a total keeps that total', () => {
    const weight = 10;
    const total = 24_500_000;
    const item = tx('buy', weight, total / weight);
    expect(transactionTotal(item)).toBe(total);
    expect(new Portfolio([item]).totalBuyCost).toBe(total);
  });
});

describe('GoldPrice', () => {
  it('spread is sell minus buyback', () => {
    const p: GoldPrice = {
      source: 's',
      material: 'gold',
      materialType: 'ANTAM',
      weight: 1,
      weightUnit: 'gr',
      sellPrice: 2_500_000,
      buybackPrice: 2_400_000,
      currency: 'IDR',
      recordedDate: '2026-10-15',
      displayName: '',
    };
    expect(goldPriceSpread(p)).toBe(100_000);
  });

  it('zero price is treated as unavailable, not free', () => {
    const p = goldPriceFromJson({
      source: 's',
      material: 'gold',
      materialType: 'ANTAM',
      weight: 1,
      sellPrice: 0,
      buybackPrice: 0,
    });
    expect(p.sellPrice).toBeNull();
    expect(p.buybackPrice).toBeNull();
  });
});
