import { beforeEach, describe, expect, it } from 'vitest';
import { ApiClient } from '../src/data/api/apiClient';
import { usePriceStore } from '../src/stores/priceStore';

function mockValuationApi(): ApiClient {
  return new ApiClient({
    baseUrl: 'https://test.local',
    fetchFn: async (input) => {
      const path = new URL(input).pathname;
      let body: string;
      if (path === '/api/prices') {
        body = JSON.stringify({
          data: [
            { name: 'v', displayName: 'V' },
            { name: 'nb', displayName: 'NB' },
          ],
        });
      } else if (path === '/api/prices/v') {
        body = JSON.stringify({
          success: true,
          data: [
            {
              source: 'v',
              material: 'gold',
              materialType: 'A',
              weight: 1,
              sellPrice: 2_500_000,
              buybackPrice: 2_400_000,
              currency: 'IDR',
              recordedDate: '2026-10-15',
            },
          ],
        });
      } else {
        body = JSON.stringify({
          success: true,
          data: [
            {
              source: 'nb',
              material: 'gold',
              materialType: 'B',
              weight: 1,
              sellPrice: 2_500_000,
              buybackPrice: null,
              currency: 'IDR',
              recordedDate: '2026-10-15',
            },
          ],
        });
      }
      return new Response(body, {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    },
  });
}

describe('valuationPerGram', () => {
  beforeEach(() => {
    usePriceStore.getState().reset(mockValuationApi());
  });

  it('valuation uses the buyback price, not the selling price', async () => {
    await usePriceStore.getState().load();
    expect(usePriceStore.getState().buybackPerGram('v')).toBe(2_400_000);
    expect(usePriceStore.getState().valuationPerGram('v')).toBe(2_400_000);
  });

  it('valuation falls back to selling price when buyback is missing', async () => {
    await usePriceStore.getState().load();
    expect(usePriceStore.getState().buybackPerGram('nb')).toBeNull();
    expect(usePriceStore.getState().valuationPerGram('nb')).toBe(2_500_000);
  });
});
