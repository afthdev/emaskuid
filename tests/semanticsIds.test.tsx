import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IDBFactory } from 'fake-indexeddb';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { AsyncStateView } from '../src/components';
import { TestIds } from '../src/core/testing/testIds';
import { toSafeExternalUrl } from '../src/core/utils/safeUrl';
import { ApiClient } from '../src/data/api/apiClient';
import { AppDatabase } from '../src/data/local/localDatabase';
import { PrefsStore } from '../src/data/local/prefsStore';
import { TransactionRepository } from '../src/data/repositories/transactionRepository';
import { useNewsStore } from '../src/stores/newsStore';
import { usePriceStore } from '../src/stores/priceStore';
import { usePrivacyStore } from '../src/stores/privacyStore';
import { useTransactionStore } from '../src/stores/transactionStore';
import { useWatchlistStore } from '../src/stores/watchlistStore';

describe('Automation & TestIds contract', () => {
  beforeEach(async () => {
    const prefs = PrefsStore.createMemory();
    useWatchlistStore.getState().init(prefs);
    usePrivacyStore.getState().init(prefs);
    const noopApi = new ApiClient({
      baseUrl: 'https://test.local',
      fetchFn: async () =>
        new Response('{"success":true,"data":[]}', {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    });
    usePriceStore.getState().reset(noopApi);
    useNewsStore.getState().reset(noopApi);
    const db = await AppDatabase.open({
      factory: new IDBFactory(),
      name: `ids_${Math.random()}.db`,
    });
    await useTransactionStore.getState().init(new TransactionRepository(db));
  });

  it('every bottom-navigation tab has a unique id', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    for (const id of [
      TestIds.tabDashboard,
      TestIds.tabMarket,
      TestIds.tabCompare,
      TestIds.tabSavings,
      TestIds.tabNews,
    ]) {
      expect(screen.getAllByTestId(id)).toHaveLength(1);
    }
    expect(screen.getByText('Crafted by afthdev.ai')).toBeInTheDocument();
  });

  it('tapping a tab by its id switches pages', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await user.click(screen.getByTestId(TestIds.tabSavings));
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(nav).toHaveAttribute('data-selected-index', '3');
    expect(screen.getByText('Tabungan Emas')).toBeInTheDocument();
  });

  it('async states are addressable, incl. the retry action', () => {
    const { rerender } = render(
      <AsyncStateView loading hasData={false} onRetry={() => {}}>
        <div />
      </AsyncStateView>,
    );
    expect(screen.getByTestId(TestIds.stateLoading)).toBeInTheDocument();

    rerender(
      <AsyncStateView
        loading={false}
        hasData={false}
        error="jaringan mati"
        onRetry={() => {}}
      >
        <div />
      </AsyncStateView>,
    );
    expect(screen.getByTestId(TestIds.stateError)).toBeInTheDocument();
    expect(screen.getByTestId(TestIds.actionRetry)).toBeInTheDocument();

    rerender(
      <AsyncStateView loading={false} hasData={false} onRetry={() => {}}>
        <div />
      </AsyncStateView>,
    );
    expect(screen.getByTestId(TestIds.stateEmpty)).toBeInTheDocument();
  });

  it('validates external URLs and rejects unsafe schemes', () => {
    expect(toSafeExternalUrl('https://investor.id/market/1')).toBe(
      'https://investor.id/market/1',
    );
    expect(toSafeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(toSafeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(toSafeExternalUrl('')).toBeNull();
  });
});
