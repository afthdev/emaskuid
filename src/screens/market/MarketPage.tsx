import { Bookmark, Search, Star } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AsyncStateView, Pill, VendorAvatar } from '../../components';
import { TestIds } from '../../core/testing/testIds';
import { Fmt } from '../../core/utils/formatters';
import type { PriceSource } from '../../data/models';
import { usePriceStore } from '../../stores/priceStore';
import { useWatchlistStore } from '../../stores/watchlistStore';

export function MarketPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const sources = usePriceStore((s) => s.sources);
  const loading = usePriceStore((s) => s.loading);
  const error = usePriceStore((s) => s.error);
  const loadPrices = usePriceStore((s) => s.load);
  const referencePrice = usePriceStore((s) => s.referencePrice);

  const primary = useWatchlistStore((s) => s.primary);
  const watchlist = useWatchlistStore((s) => s.watchlist);
  const toggleWatch = useWatchlistStore((s) => s.toggleWatch);

  const normalizedQuery = query.trim().toLowerCase();
  const items =
    normalizedQuery.length === 0
      ? sources
      : sources.filter(
          (s) =>
            s.displayName.toLowerCase().includes(normalizedQuery) ||
            s.name.toLowerCase().includes(normalizedQuery),
        );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar">
        <h1 className="app-bar-title">Pasar &amp; Toko</h1>
      </header>

      <div style={{ padding: '4px 16px 12px' }}>
        <div className="field-box">
          <span className="field-icon">
            <Search size={20} />
          </span>
          <input
            type="search"
            className="field-input"
            data-testid={TestIds.marketSearch}
            placeholder="Cari toko…"
            aria-label="Cari toko"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <AsyncStateView
          loading={loading}
          hasData={items.length > 0}
          error={sources.length === 0 ? error : null}
          emptyMessage="Tidak ada toko yang cocok."
          onRetry={() => loadPrices({ force: true })}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: '0 16px 20px',
            }}
          >
            {items.map((source) => (
              <VendorTile
                key={source.name}
                source={source}
                isPrimary={primary === source.name}
                watched={watchlist.includes(source.name)}
                refPrice={referencePrice(source.name, { weight: 1 })}
                onOpen={() =>
                  navigate(`/vendor/${encodeURIComponent(source.name)}`)
                }
                onToggleWatch={() => toggleWatch(source.name)}
              />
            ))}
          </div>
        </AsyncStateView>
      </div>
    </div>
  );
}

function VendorTile({
  source,
  isPrimary,
  watched,
  refPrice,
  onOpen,
  onToggleWatch,
}: {
  source: PriceSource;
  isPrimary: boolean;
  watched: boolean;
  refPrice: ReturnType<ReturnType<typeof usePriceStore.getState>['referencePrice']>;
  onOpen: () => void;
  onToggleWatch: () => void;
}) {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        paddingRight: 6,
      }}
    >
      <button
        type="button"
        data-testid={TestIds.marketVendorItem(source.name)}
        className="card-action-btn"
        onClick={onOpen}
        style={{
          flex: 1,
          minWidth: 0,
          gap: 12,
          padding: '14px 8px 14px 14px',
        }}
      >
        <VendorAvatar name={source.displayName} imageUrl={source.favicon} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              className="clamp-1"
              style={{ fontWeight: 800, fontSize: 15 }}
            >
              {source.displayName}
            </span>
            {isPrimary && (
              <Pill
                text="Utama"
                icon={<Star size={12} fill="currentColor" />}
              />
            )}
          </div>
          <div
            className="clamp-1"
            style={{
              marginTop: 3,
              fontSize: 12.5,
              color: 'var(--on-surface-variant)',
            }}
          >
            {refPrice == null
              ? 'Harga belum tersedia'
              : `1 gr ${Fmt.rupiah(refPrice.sellPrice)} • buyback ${Fmt.rupiahCompact(refPrice.buybackPrice)}`}
          </div>
        </div>
      </button>

      <button
        type="button"
        className="icon-btn"
        data-testid={TestIds.marketWatchToggle(source.name)}
        aria-label={watched ? 'Lepas pantauan' : 'Pantau harga'}
        title={watched ? 'Lepas pantauan' : 'Pantau harga'}
        aria-pressed={watched}
        onClick={onToggleWatch}
        style={{
          color: watched ? 'var(--primary)' : 'var(--on-surface-variant)',
        }}
      >
        <Bookmark
          size={21}
          fill={watched ? 'currentColor' : 'none'}
        />
      </button>
    </div>
  );
}
