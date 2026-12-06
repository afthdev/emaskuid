import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IDBFactory } from 'fake-indexeddb';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { MASKED_PRICE, PriceText } from '../src/components';
import { TestIds } from '../src/core/testing/testIds';
import { ApiClient } from '../src/data/api/apiClient';
import { AppDatabase } from '../src/data/local/localDatabase';
import { PrefsStore } from '../src/data/local/prefsStore';
import { TransactionRepository } from '../src/data/repositories/transactionRepository';
import { ComparePage } from '../src/screens/compare/ComparePage';
import { MarketPage } from '../src/screens/market/MarketPage';
import { VendorDetailPage } from '../src/screens/market/VendorDetailPage';
import { NewsPage } from '../src/screens/news/NewsPage';
import { TransactionFormPage } from '../src/screens/savings/TransactionFormPage';
import { useNewsStore } from '../src/stores/newsStore';
import { usePriceStore } from '../src/stores/priceStore';
import { usePrivacyStore } from '../src/stores/privacyStore';
import { useTransactionStore } from '../src/stores/transactionStore';
import { useWatchlistStore } from '../src/stores/watchlistStore';

function fakeApi(): ApiClient {
  return new ApiClient({
    baseUrl: 'https://test.local',
    fetchFn: async (input) => {
      const path = new URL(input).pathname;
      let body = '{"success":true,"data":[]}';

      if (path === '/api/prices') {
        body = JSON.stringify({
          data: [
            { name: 'alpha', displayName: 'Alpha Gold', url: '/api/prices/alpha' },
            { name: 'beta', displayName: 'Beta Emas', url: '/api/prices/beta' },
            { name: 'badquote', displayName: 'Bad Quote', url: '/api/prices/badquote' },
          ],
        });
      } else if (path.endsWith('/history')) {
        body = JSON.stringify({
          success: true,
          data: [
            {
              source: 'alpha',
              material: 'gold',
              materialType: 'ANTAM',
              weight: 1,
              weightUnit: 'gr',
              sellPrice: 1_010_000,
              buybackPrice: 960_000,
              currency: 'IDR',
              recordedDate: '2026-10-15',
            },
            {
              source: 'alpha',
              material: 'gold',
              materialType: 'ANTAM',
              weight: 1,
              weightUnit: 'gr',
              sellPrice: 1_005_000,
              buybackPrice: 955_000,
              currency: 'IDR',
              recordedDate: '2026-10-14',
            },
            {
              source: 'alpha',
              material: 'gold',
              materialType: 'ANTAM',
              weight: 1,
              weightUnit: 'gr',
              sellPrice: 1_000_000,
              buybackPrice: 950_000,
              currency: 'IDR',
              recordedDate: '2026-10-13',
            },
          ],
          pagination: { page: 1, length: 200, total: 3, totalPages: 1 },
        });
      } else if (path === '/api/news/investor-id') {
        body = JSON.stringify({
          success: true,
          data: [
            {
              title: 'Harga Emas Naik Hari Ini',
              url: 'https://x/1',
              publishedAt: '1 jam yang lalu',
              summary: 'Emas menguat.',
              category: 'Market',
              displayName: 'Investor.id',
            },
          ],
          source: 'investor-id',
        });
      } else if (path === '/api/prices/alpha') {
        body = JSON.stringify({
          success: true,
          data: [
            {
              source: 'alpha',
              material: 'gold',
              materialType: 'ANTAM',
              weight: 1,
              weightUnit: 'gr',
              sellPrice: 1_010_000,
              buybackPrice: 960_000,
              currency: 'IDR',
              recordedDate: '2026-10-15',
            },
            {
              source: 'alpha',
              material: 'gold',
              materialType: 'UBS',
              weight: 5,
              weightUnit: 'gr',
              sellPrice: 5_000_000,
              buybackPrice: 4_800_000,
              currency: 'IDR',
              recordedDate: '2026-10-15',
            },
          ],
        });
      } else if (path === '/api/prices/beta') {
        body = JSON.stringify({
          success: true,
          data: [
            {
              source: 'beta',
              material: 'gold',
              materialType: 'UBS',
              weight: 1,
              weightUnit: 'gr',
              sellPrice: 990_000,
              buybackPrice: 965_000,
              currency: 'IDR',
              recordedDate: '2026-10-15',
            },
          ],
        });
      } else if (path === '/api/prices/badquote') {
        // Inverted quote (buyback > sellPrice): must NOT win best-price picks
        body = JSON.stringify({
          success: true,
          data: [
            {
              source: 'badquote',
              material: 'gold',
              materialType: 'FX',
              weight: 1,
              weightUnit: 'gr',
              sellPrice: 800_000,
              buybackPrice: 1_200_000,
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

describe('Pages smoke tests', () => {
  beforeEach(async () => {
    const prefs = PrefsStore.createMemory();
    useWatchlistStore.getState().init(prefs);
    usePrivacyStore.getState().init(prefs);

    const api = fakeApi();
    usePriceStore.getState().reset(api);
    useNewsStore.getState().reset(api);

    const db = await AppDatabase.open({
      factory: new IDBFactory(),
      name: `smoke_${Math.random()}.db`,
    });
    await useTransactionStore.getState().init(new TransactionRepository(db));
  });

  it('market lists vendors with 1gr price', async () => {
    await usePriceStore.getState().load();
    render(
      <MemoryRouter>
        <MarketPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Alpha Gold')).toBeInTheDocument();
    expect(screen.getByText('Beta Emas')).toBeInTheDocument();
    expect(screen.getAllByText(/1 gr/).length).toBeGreaterThan(0);
  });

  it('sensitive price is masked when privacy is on', async () => {
    const { rerender } = render(<PriceText value="Rp1.000" sensitive />);
    expect(screen.getByText('Rp1.000')).toBeInTheDocument();

    act(() => {
      usePrivacyStore.getState().toggle();
    });
    rerender(<PriceText value="Rp1.000" sensitive />);
    expect(screen.getByText(MASKED_PRICE)).toBeInTheDocument();
  });

  it('bookmark icon updates when tapped', async () => {
    const user = userEvent.setup();
    await usePriceStore.getState().load();
    render(
      <MemoryRouter>
        <MarketPage />
      </MemoryRouter>,
    );

    const toggle = screen.getByTestId(TestIds.marketWatchToggle('alpha'));
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('compare picks cheapest buy and best buyback while excluding inverted quotes', async () => {
    await usePriceStore.getState().load();
    render(
      <MemoryRouter>
        <ComparePage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Banding Harga')).toBeInTheDocument();
    expect(screen.getByText('Beli termurah')).toBeInTheDocument();
    expect(screen.getByTestId(TestIds.compareBestBuy)).toHaveTextContent(
      'Beta Emas',
    );
    expect(screen.getByTestId(TestIds.compareBestSell)).toHaveTextContent(
      'Beta Emas',
    );
  });

  it('news renders article cards', async () => {
    await useNewsStore.getState().load();
    render(
      <MemoryRouter>
        <NewsPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Harga Emas Naik/)).toBeInTheDocument();
  });

  it('vendor detail renders type filters and chart', async () => {
    await usePriceStore.getState().load();
    render(
      <MemoryRouter initialEntries={['/vendor/alpha']}>
        <Routes>
          <Route path="/vendor/:source" element={<VendorDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByTestId(TestIds.vendorHeader)).toHaveTextContent(
      'Alpha Gold',
    );
    expect(screen.getByTestId(TestIds.vendorTypeChip('all'))).toBeInTheDocument();
    expect(
      screen.getByTestId(TestIds.vendorTypeChip('ANTAM')),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: 'Grafik riwayat harga emas' }),
      ).toBeInTheDocument();
    });
  });

  it('transaction form autofills market price and saves a transaction', async () => {
    const user = userEvent.setup();
    await usePriceStore.getState().load();
    render(
      <MemoryRouter initialEntries={['/savings', '/transaction/new']} initialIndex={1}>
        <Routes>
          <Route path="/savings" element={<div>Savings</div>} />
          <Route path="/transaction/new" element={<TransactionFormPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await user.selectOptions(screen.getByTestId(TestIds.formVendor), 'alpha');
    await waitFor(() => {
      expect(screen.getByTestId(TestIds.formPrice)).toHaveValue('1.010.000');
    });

    await user.click(screen.getByTestId(TestIds.formSubmit));
    await waitFor(() => {
      expect(useTransactionStore.getState().transactions).toHaveLength(1);
    });
  });
});
