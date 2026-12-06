import { beforeEach, describe, expect, it } from 'vitest';
import { ApiClient } from '../src/data/api/apiClient';
import { usePriceStore } from '../src/stores/priceStore';

function mockHistoryApi(): ApiClient {
  const body = JSON.stringify({
    success: true,
    data: [
      {
        source: 'v',
        material: 'gold',
        materialType: 'ANTAM',
        weight: 1,
        sellPrice: 1_010_000,
        buybackPrice: 960_000,
        currency: 'IDR',
        recordedDate: '2026-10-15',
      },
      {
        source: 'v',
        material: 'gold',
        materialType: 'ANTAM',
        weight: 1,
        sellPrice: 1_005_000,
        buybackPrice: 955_000,
        currency: 'IDR',
        recordedDate: '2026-10-14',
      },
      {
        source: 'v',
        material: 'gold',
        materialType: 'ANTAM',
        weight: 1,
        sellPrice: 1_000_000,
        buybackPrice: 950_000,
        currency: 'IDR',
        recordedDate: '2026-10-10',
      },
    ],
    pagination: { page: 1, length: 200, total: 3, totalPages: 1 },
  });

  return new ApiClient({
    baseUrl: 'https://test.local',
    fetchFn: async () =>
      new Response(body, {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
  });
}

describe('priceOnDate', () => {
  beforeEach(() => {
    usePriceStore.getState().reset(mockHistoryApi());
  });

  it('exact date returns that day', async () => {
    const p = await usePriceStore.getState().priceOnDate('v', {
      weight: 1,
      date: new Date(2026, 9, 14),
    });
    expect(p?.sellPrice).toBe(1_005_000);
  });

  it('between dates returns the previous recorded price', async () => {
    const p = await usePriceStore.getState().priceOnDate('v', {
      weight: 1,
      date: new Date(2026, 9, 13),
    });
    expect(p?.sellPrice).toBe(1_000_000);
    expect(p?.recordedDate).toBe('2026-10-10');
  });

  it('after the newest record returns the newest price', async () => {
    const p = await usePriceStore.getState().priceOnDate('v', {
      weight: 1,
      date: new Date(2026, 9, 20),
    });
    expect(p?.sellPrice).toBe(1_010_000);
  });

  it('before any record returns null', async () => {
    const p = await usePriceStore.getState().priceOnDate('v', {
      weight: 1,
      date: new Date(2026, 8, 1),
    });
    expect(p).toBeNull();
  });
});
