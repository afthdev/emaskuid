import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Check,
  ShoppingBag,
  ShoppingCart,
  Tag,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AsyncStateView,
  Pill,
  PriceText,
  StatTile,
  VendorAvatar,
} from '../../components';
import { TestIds } from '../../core/testing/testIds';
import { Fmt } from '../../core/utils/formatters';
import {
  goldPriceSpread,
  type GoldPrice,
  type PriceSource,
} from '../../data/models';
import { usePriceStore } from '../../stores/priceStore';

interface CompareEntry {
  source: PriceSource;
  price: GoldPrice;
}

const MATERIAL = 'gold';

export function ComparePage() {
  const navigate = useNavigate();
  const [selectedWeight, setSelectedWeight] = useState<number | null>(null);
  const activeWeightChipRef = useRef<HTMLButtonElement | null>(null);
  const didScrollWeightRef = useRef(false);

  const sources = usePriceStore((s) => s.sources);
  const pricesBySource = usePriceStore((s) => s.pricesBySource);
  const loading = usePriceStore((s) => s.loading);
  const error = usePriceStore((s) => s.error);
  const loadPrices = usePriceStore((s) => s.load);

  const allPrices = useMemo(
    () => Object.values(pricesBySource).flat(),
    [pricesBySource],
  );

  const weights = useMemo(() => {
    const set = new Set<number>();
    for (const p of allPrices) {
      if (p.material.toLowerCase() === MATERIAL && p.sellPrice != null) {
        set.add(p.weight);
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [allPrices]);

  const weight =
    selectedWeight ??
    (weights.includes(1) ? 1 : (weights.length > 0 ? weights[0] : null));

  useEffect(() => {
    if (didScrollWeightRef.current || weight === null) return;
    const chip = activeWeightChipRef.current;
    if (chip) {
      didScrollWeightRef.current = true;
      if (typeof chip.scrollIntoView === 'function') {
        chip.scrollIntoView({
          behavior: 'auto',
          inline: 'center',
          block: 'nearest',
        });
      }
    }
  }, [weight, weights]);

  const comparison = useMemo(() => {
    if (weight === null) return null;

    const entries: CompareEntry[] = [];
    for (const source of sources) {
      const rows = (pricesBySource[source.name] ?? []).filter(
        (p) =>
          p.material.toLowerCase() === MATERIAL &&
          p.weight === weight &&
          p.sellPrice != null,
      );
      if (rows.length === 0) continue;
      rows.sort((a, b) => (a.sellPrice as number) - (b.sellPrice as number));
      entries.push({ source, price: rows[0] });
    }

    if (entries.length === 0) {
      return { entries, bestBuy: null, bestSell: null };
    }

    // A buyback above the selling price is an inverted/implausible quote
    // (e.g. the FX-style kursdolar source) and must not win best-price picks.
    const sane = entries.filter((e) => (goldPriceSpread(e.price) ?? 0) >= 0);
    const ranked = sane.length === 0 ? entries : sane;

    const bestBuy = ranked.reduce((a, b) =>
      (a.price.sellPrice as number) <= (b.price.sellPrice as number) ? a : b,
    );
    const withBuyback = ranked.filter((e) => e.price.buybackPrice != null);
    const bestSell =
      withBuyback.length === 0
        ? null
        : withBuyback.reduce((a, b) =>
            (a.price.buybackPrice as number) >= (b.price.buybackPrice as number)
              ? a
              : b,
          );

    entries.sort(
      (a, b) => (a.price.sellPrice as number) - (b.price.sellPrice as number),
    );
    return { entries, bestBuy, bestSell };
  }, [sources, pricesBySource, weight]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar">
        <h1 className="app-bar-title">Banding Harga</h1>
      </header>

      <AsyncStateView
        loading={loading}
        hasData={allPrices.length > 0}
        error={error}
        emptyMessage="Belum ada harga untuk dibandingkan."
        onRetry={() => loadPrices({ force: true })}
      >
        <div style={{ padding: '8px 16px 28px' }}>
          {/* Weight Filter Card */}
          <div className="card" style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
              Berat
            </div>
            {weights.length === 0 ? (
              <span>—</span>
            ) : (
              <div className="h-scroll" style={{ gap: 8 }}>
                {weights.map((w) => {
                  const isSelected = weight === w;
                  return (
                    <button
                      key={w}
                      ref={isSelected ? activeWeightChipRef : undefined}
                      type="button"
                      data-testid={TestIds.compareWeightChip(w)}
                      className={`chip${isSelected ? ' chip--selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedWeight(w)}
                    >
                      {isSelected && <Check size={14} />}
                      <span>{Fmt.gram(w)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ height: 16 }} />

          {comparison && comparison.entries.length === 0 ? (
            <div
              style={{
                padding: '40px 0',
                textAlign: 'center',
                color: 'var(--on-surface-variant)',
              }}
            >
              <span data-testid={TestIds.compareNoVendor}>
                Tidak ada toko dengan berat ini.
              </span>
            </div>
          ) : comparison && comparison.bestBuy ? (
            <>
              {/* Summary Card */}
              <div
                data-testid={TestIds.compareSummary}
                className="card"
                style={{ padding: 16 }}
              >
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 12 }}>
                  Ringkasan {Fmt.gram(weight)}
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 12,
                  }}
                >
                  <HighlightBox
                    testId={TestIds.compareBestBuy}
                    icon={<ShoppingCart size={18} />}
                    title="Beli termurah"
                    vendor={comparison.bestBuy.source.displayName}
                    value={Fmt.rupiah(comparison.bestBuy.price.sellPrice)}
                    color="var(--gain)"
                    bg="var(--gain-bg)"
                  />
                  <HighlightBox
                    testId={TestIds.compareBestSell}
                    icon={<Tag size={18} />}
                    title="Jual tertinggi"
                    vendor={comparison.bestSell?.source.displayName ?? '—'}
                    value={Fmt.rupiah(comparison.bestSell?.price.buybackPrice)}
                    color="var(--primary)"
                    bg="var(--primary-tint-soft)"
                  />
                </div>
              </div>

              {/* Vendor Count */}
              <div
                data-testid={TestIds.compareVendorCount}
                style={{
                  marginTop: 16,
                  marginBottom: 8,
                  color: 'var(--on-surface-variant)',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {comparison.entries.length} toko
              </div>

              {/* Vendor Comparison Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {comparison.entries.map((entry) => {
                  const isBestBuy = entry === comparison.bestBuy;
                  const isBestSell =
                    comparison.bestSell !== null &&
                    entry === comparison.bestSell;
                  const spread = goldPriceSpread(entry.price);

                  return (
                    <div
                      key={entry.source.name}
                      data-testid={TestIds.compareVendorItem(entry.source.name)}
                      className="card card--interactive"
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        navigate(
                          `/vendor/${encodeURIComponent(entry.source.name)}`,
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(
                            `/vendor/${encodeURIComponent(entry.source.name)}`,
                          );
                        }
                      }}
                      style={{ padding: 14 }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <VendorAvatar
                          name={entry.source.displayName}
                          imageUrl={entry.source.favicon}
                          size={38}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: 14 }}>
                            {entry.source.displayName}
                          </div>
                          <div
                            className="clamp-1"
                            style={{
                              fontSize: 11,
                              color: 'var(--on-surface-variant)',
                              marginTop: 1,
                            }}
                          >
                            {Fmt.shortMaterialType(entry.price.materialType)}
                          </div>
                        </div>
                        {isBestBuy ? (
                          <Pill
                            text="Termurah"
                            color="var(--gain)"
                            background="var(--gain-bg)"
                            icon={<ArrowDown size={13} />}
                          />
                        ) : isBestSell ? (
                          <Pill
                            text="Jual terbaik"
                            color="var(--primary)"
                            background="var(--primary-tint)"
                            icon={<ArrowUp size={13} />}
                          />
                        ) : null}
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                          gap: 8,
                          marginTop: 12,
                          padding: '0 6px',
                        }}
                      >
                        <StatTile
                          label="Harga beli"
                          value={Fmt.rupiah(entry.price.sellPrice)}
                          icon={<ShoppingBag size={13} />}
                          valueColor={isBestBuy ? 'var(--gain)' : undefined}
                          dense
                        />
                        <StatTile
                          label="Buyback"
                          value={Fmt.rupiah(entry.price.buybackPrice)}
                          icon={<Tag size={13} />}
                          valueColor={isBestSell ? 'var(--primary)' : undefined}
                          dense
                        />
                        <StatTile
                          label="Selisih"
                          value={Fmt.rupiahCompact(spread)}
                          icon={<ArrowLeftRight size={13} />}
                          dense
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      </AsyncStateView>
    </div>
  );
}

function HighlightBox({
  testId,
  icon,
  title,
  vendor,
  value,
  color,
  bg,
}: {
  testId: string;
  icon: React.ReactNode;
  title: string;
  vendor: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <div
      data-testid={testId}
      style={{
        padding: 12,
        borderRadius: 14,
        backgroundColor: bg,
        minWidth: 0,
      }}
    >
      <div style={{ color, display: 'inline-flex' }}>{icon}</div>
      <div
        style={{
          marginTop: 8,
          fontSize: 11.5,
          color,
          fontWeight: 700,
        }}
      >
        {title}
      </div>
      <div
        className="clamp-1"
        style={{
          marginTop: 2,
          fontWeight: 800,
          fontSize: 14,
        }}
      >
        {vendor}
      </div>
      <div style={{ marginTop: 2 }}>
        <PriceText value={value} style={{ fontSize: 13, fontWeight: 700 }} />
      </div>
    </div>
  );
}
