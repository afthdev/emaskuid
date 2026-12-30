import {
  ArrowLeft,
  Award,
  Bookmark,
  Check,
  Gem,
  Star,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AsyncStateView,
  PriceLineChart,
  PriceText,
  VendorAvatar,
} from '../../components';
import { TestIds } from '../../core/testing/testIds';
import { Fmt } from '../../core/utils/formatters';
import type { GoldPrice } from '../../data/models';
import { usePriceStore } from '../../stores/priceStore';
import { useWatchlistStore } from '../../stores/watchlistStore';

interface VendorDetailPageProps {
  source?: string;
}

export function VendorDetailPage({ source: sourceProp }: VendorDetailPageProps) {
  const params = useParams<{ source: string }>();
  const navigate = useNavigate();
  const source = sourceProp ?? (params.source ? decodeURIComponent(params.source) : '');

  const loading = usePriceStore((s) => s.loading);
  const error = usePriceStore((s) => s.error);
  const pricesBySource = usePriceStore((s) => s.pricesBySource);
  const loadPrices = usePriceStore((s) => s.load);
  const sourceByName = usePriceStore((s) => s.sourceByName);
  const fetchHistory = usePriceStore((s) => s.history);

  const primary = useWatchlistStore((s) => s.primary);
  const watchlist = useWatchlistStore((s) => s.watchlist);
  const setPrimary = useWatchlistStore((s) => s.setPrimary);
  const toggleWatch = useWatchlistStore((s) => s.toggleWatch);

  const [material, setMaterial] = useState<'gold' | 'silver'>('gold');
  const [selectedWeight, setSelectedWeight] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [history, setHistory] = useState<GoldPrice[]>([]);
  const activeWeightChipRef = useRef<HTMLButtonElement | null>(null);
  const didScrollWeightRef = useRef(false);

  const src = sourceByName(source);
  const rows = useMemo(() => pricesBySource[source] ?? [], [pricesBySource, source]);

  const weights = useMemo(() => {
    const set = new Set<number>();
    for (const p of rows) {
      if (p.material.toLowerCase() === material) set.add(p.weight);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [rows, material]);

  const types = useMemo(() => {
    const set = new Set<string>();
    for (const p of rows) {
      if (p.material.toLowerCase() === material && p.materialType.trim()) {
        set.add(p.materialType.trim());
      }
    }
    return Array.from(set).sort();
  }, [rows, material]);

  const materialRows = useMemo(() => {
    return rows
      .filter((p) => p.material.toLowerCase() === material)
      .sort((a, b) => a.weight - b.weight);
  }, [rows, material]);

  const hasSilver = useMemo(
    () => rows.some((p) => p.material.toLowerCase() === 'silver'),
    [rows],
  );

  // Settle default weight when prices or material change
  useEffect(() => {
    if (weights.length === 0) {
      setSelectedWeight(null);
      return;
    }
    setSelectedWeight((prev) => {
      if (prev !== null && weights.includes(prev)) return prev;
      return weights.includes(1) ? 1 : weights[0];
    });
  }, [weights]);

  // Auto-scroll active weight chip into view once on mount
  useEffect(() => {
    if (didScrollWeightRef.current || selectedWeight === null) return;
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
  }, [selectedWeight, weights]);

  // Fetch history whenever source, material, or selectedWeight changes
  useEffect(() => {
    if (!source || selectedWeight === null) return;
    let cancelled = false;
    setLoadingHistory(true);
    fetchHistory(source, { weight: selectedWeight, material })
      .then((items) => {
        if (!cancelled) setHistory(items);
      })
      .catch(() => {
        if (!cancelled) setHistory([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });
    return () => {
      cancelled = true;
    };
  }, [source, material, selectedWeight, fetchHistory]);

  const isPrimary = primary === source;
  const watched = watchlist.includes(source);
  const latestDate =
    rows.length === 0 ? null : Fmt.parseDate(rows[0].recordedDate);

  const handleSelectMaterial = (next: 'gold' | 'silver') => {
    setMaterial(next);
    setSelectedType(null);
    setHistory([]);
    const nextWeights = Array.from(
      new Set(
        rows
          .filter((p) => p.material.toLowerCase() === next)
          .map((p) => p.weight),
      ),
    ).sort((a, b) => a - b);
    setSelectedWeight(
      nextWeights.includes(1) ? 1 : (nextWeights[0] ?? null),
    );
  };

  const filteredRows = materialRows.filter(
    (p) => selectedType === null || p.materialType.trim() === selectedType,
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar app-bar--with-back">
        <button
          type="button"
          className="icon-btn"
          aria-label="Kembali"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="app-bar-title">Detail Toko</h1>
      </header>

      <AsyncStateView
        loading={loading}
        hasData={rows.length > 0}
        error={error}
        emptyMessage="Toko ini belum mengirim data harga."
        onRetry={() => loadPrices({ force: true })}
      >
        <div
          style={{
            padding: '8px 16px calc(28px + env(safe-area-inset-bottom, 0px))',
          }}
        >
          {/* Header Card */}
          <div
            data-testid={TestIds.vendorHeader}
            className="card"
            style={{ padding: 16 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <VendorAvatar
                name={src?.displayName ?? source}
                imageUrl={src?.favicon}
                size={52}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: 18 }}>
                  {src?.displayName ?? source}
                </div>
                <div
                  style={{
                    marginTop: 2,
                    fontSize: 12.5,
                    color: 'var(--on-surface-variant)',
                  }}
                >
                  {latestDate == null
                    ? 'Data terakhir —'
                    : `Diperbarui ${Fmt.date(latestDate)}`}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 14,
              }}
            >
              <button
                type="button"
                className="btn-filled"
                data-testid={TestIds.vendorPrimaryButton}
                disabled={isPrimary}
                onClick={() => setPrimary(source)}
                style={{ flex: 1 }}
              >
                <Star size={18} fill={isPrimary ? 'currentColor' : 'none'} />
                <span>{isPrimary ? 'Toko Utama' : 'Jadikan Utama'}</span>
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--outlined"
                data-testid={TestIds.vendorWatchToggle}
                aria-label={watched ? 'Lepas pantauan' : 'Pantau'}
                title={watched ? 'Lepas pantauan' : 'Pantau'}
                aria-pressed={watched}
                onClick={() => toggleWatch(source)}
              >
                <Bookmark size={20} fill={watched ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Material Toggle (shown if silver exists) */}
          {hasSilver && (
            <div style={{ marginTop: 16 }}>
              <div className="segmented" role="group" aria-label="Pilih logam">
                <button
                  type="button"
                  data-testid={TestIds.vendorMaterialSegment('gold')}
                  className={`segmented-item${material === 'gold' ? ' segmented-item--selected' : ''}`}
                  onClick={() => handleSelectMaterial('gold')}
                >
                  {material === 'gold' ? (
                    <Check size={16} />
                  ) : (
                    <Award size={16} />
                  )}
                  <span>Emas</span>
                </button>
                <button
                  type="button"
                  data-testid={TestIds.vendorMaterialSegment('silver')}
                  className={`segmented-item${material === 'silver' ? ' segmented-item--selected' : ''}`}
                  onClick={() => handleSelectMaterial('silver')}
                >
                  {material === 'silver' ? (
                    <Check size={16} />
                  ) : (
                    <Gem size={16} />
                  )}
                  <span>Perak</span>
                </button>
              </div>
            </div>
          )}

          {/* Weight Chips (wrapped) */}
          {weights.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                marginTop: 16,
              }}
            >
              {weights.map((w) => {
                const selected = selectedWeight === w;
                return (
                  <button
                    key={w}
                    ref={selected ? activeWeightChipRef : undefined}
                    type="button"
                    data-testid={TestIds.vendorWeightChip(w)}
                    className={`chip${selected ? ' chip--selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => setSelectedWeight(w)}
                  >
                    {selected && <Check size={14} />}
                    <span>{Fmt.gram(w)}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Gold Type Filter ("Jenis emas") */}
          {types.length >= 2 && (
            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: 'var(--on-surface-variant)',
                  marginBottom: 8,
                }}
              >
                Jenis emas
              </div>
              <div className="h-scroll" style={{ gap: 8 }}>
                <button
                  type="button"
                  data-testid={TestIds.vendorTypeChip('all')}
                  className={`chip${selectedType === null ? ' chip--selected' : ''}`}
                  aria-pressed={selectedType === null}
                  onClick={() => setSelectedType(null)}
                >
                  {selectedType === null && <Check size={14} />}
                  <span>Semua</span>
                </button>
                {types.map((type) => {
                  const selected = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      data-testid={TestIds.vendorTypeChip(type)}
                      className={`chip${selected ? ' chip--selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => setSelectedType(type)}
                    >
                      {selected && <Check size={14} />}
                      <span>{Fmt.shortMaterialType(type)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price History Chart Card */}
          <div
            data-testid={TestIds.vendorChartCard}
            className="card"
            style={{ marginTop: 16, padding: '16px 16px 12px 12px' }}
          >
            <div
              style={{
                paddingLeft: 4,
                marginBottom: 8,
                fontWeight: 800,
                fontSize: 15,
              }}
            >
              Riwayat harga{' '}
              {selectedWeight == null ? '' : Fmt.gram(selectedWeight)}
            </div>
            {loadingHistory ? (
              <div
                data-testid={TestIds.vendorChartLoading}
                style={{
                  height: 210,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div className="spinner" />
              </div>
            ) : (
              <PriceLineChart history={history} />
            )}
          </div>

          {/* Latest Prices Table */}
          <h2
            style={{
              margin: '20px 0 8px',
              fontSize: 16,
              fontWeight: 800,
            }}
          >
            Harga terbaru
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredRows.map((p, idx) => {
              const selected = p.weight === selectedWeight;
              return (
                <div
                  key={`${p.weight}-${p.materialType}-${idx}`}
                  data-testid={TestIds.vendorPriceRow(p.weight, p.materialType)}
                  className={`card${selected ? ' card--highlighted' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      textAlign: 'center',
                      padding: '6px 0',
                      borderRadius: 10,
                      background: 'var(--surface-container-highest)',
                      fontWeight: 800,
                      fontSize: 14,
                      flexShrink: 0,
                    }}
                  >
                    {Fmt.gram(p.weight).replace(' gr', '')}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      className="clamp-1"
                      style={{ fontWeight: 600, fontSize: 13 }}
                    >
                      {Fmt.shortMaterialType(p.materialType)}
                    </div>
                    <div
                      className="clamp-1"
                      style={{
                        marginTop: 2,
                        fontSize: 11.5,
                        color: 'var(--on-surface-variant)',
                      }}
                    >
                      Buyback {Fmt.rupiah(p.buybackPrice)}
                    </div>
                  </div>
                  <div style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                    <PriceText
                      value={Fmt.rupiah(p.sellPrice)}
                      align="right"
                      style={{ fontWeight: 800, fontSize: 14 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AsyncStateView>
    </div>
  );
}
