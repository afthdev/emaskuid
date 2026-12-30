import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Info,
  PiggyBank,
  Plus,
  PlusCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AsyncStateView,
  GoldHeroCard,
  PriceText,
  PrivacyToggleButton,
  PullToRefresh,
  SectionTitle,
  VendorAvatar,
} from '../../components';
import { AppConfig } from '../../core/config/appConfig';
import { TestIds } from '../../core/testing/testIds';
import { Fmt } from '../../core/utils/formatters';
import { transactionTotal, txTypeLabel, type Transaction } from '../../data/models';
import { usePriceStore } from '../../stores/priceStore';
import { usePrivacyStore } from '../../stores/privacyStore';
import { useTransactionStore } from '../../stores/transactionStore';
import { useWatchlistStore } from '../../stores/watchlistStore';

export function DashboardPage() {
  const navigate = useNavigate();

  const priceApi = usePriceStore((s) => s.api);
  const priceLoading = usePriceStore((s) => s.loading);
  const priceError = usePriceStore((s) => s.error);
  const pricesBySource = usePriceStore((s) => s.pricesBySource);
  const lastUpdated = usePriceStore((s) => s.lastUpdated);
  const loadPrices = usePriceStore((s) => s.load);
  const sourceByName = usePriceStore((s) => s.sourceByName);
  const referencePrice = usePriceStore((s) => s.referencePrice);
  const valuationPerGram = usePriceStore((s) => s.valuationPerGram);

  const transactions = useTransactionStore((s) => s.transactions);
  const loadWallet = useTransactionStore((s) => s.load);
  const sortedTx = useTransactionStore((s) => s.sorted);
  const getPortfolio = useTransactionStore((s) => s.portfolio);

  const primary = useWatchlistStore((s) => s.primary);
  const watchlist = useWatchlistStore((s) => s.watchlist);
  const hidden = usePrivacyStore((s) => s.hidden);

  const [aboutOpen, setAboutOpen] = useState(false);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);
  const aboutButtonRef = useRef<HTMLButtonElement>(null);
  const aboutDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aboutOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    aboutDialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAboutOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      aboutButtonRef.current?.focus();
    };
  }, [aboutOpen]);

  const hasData = Object.keys(pricesBySource).length > 0;
  const perGram = primary ? (valuationPerGram(primary) ?? 0) : 0;
  const hasPrice = perGram > 0;
  const hasTx = transactions.length > 0;

  const portfolio = getPortfolio();
  const value = hasPrice ? portfolio.portfolioValue(perGram) : 0;
  const pl = hasPrice ? portfolio.unrealized(perGram) : 0;
  const plPct = hasPrice ? portfolio.unrealizedPercent(perGram) : 0;

  const openAbout = async () => {
    setApiHealthy(null);
    setAboutOpen(true);
    try {
      const ok = await priceApi.health();
      setApiHealthy(ok);
    } catch {
      setApiHealthy(false);
    }
  };

  const handleRefresh = async () => {
    await loadPrices({ force: true });
    await loadWallet();
  };

  const primaryDisplayName = primary
    ? (sourceByName(primary)?.displayName ?? primary)
    : 'Toko belum dipilih';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar">
        <h1 className="app-bar-title">{AppConfig.appName}</h1>
        <div className="app-bar-actions">
          <PrivacyToggleButton testId={TestIds.dashPrivacyToggle} />
          <button
            ref={aboutButtonRef}
            type="button"
            className="icon-btn"
            data-testid={TestIds.dashAbout}
            aria-label="Tentang & status API"
            title="Tentang & status API"
            onClick={openAbout}
          >
            <Info size={22} />
          </button>
        </div>
      </header>

      {priceLoading && !hasData ? (
        <AsyncStateView
          loading
          hasData={false}
          onRetry={() => {}}
        >
          <div />
        </AsyncStateView>
      ) : priceError && !hasData ? (
        <AsyncStateView
          loading={false}
          hasData={false}
          error={priceError}
          onRetry={() => loadPrices({ force: true })}
        >
          <div />
        </AsyncStateView>
      ) : (
        <PullToRefresh onRefresh={handleRefresh}>
          <div style={{ paddingBottom: 28 }}>
            {/* Hero Portfolio Card */}
            <div style={{ padding: '8px 16px 0' }}>
              <GoldHeroCard testId={TestIds.dashPortfolioCard}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span
                    className="clamp-1"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      color: 'rgba(255,255,255,0.92)',
                      fontWeight: 600,
                      fontSize: 14,
                    }}
                  >
                    Nilai Tabungan Emas
                  </span>
                  <span
                    style={{
                      padding: '5px 10px',
                      borderRadius: 9,
                      backgroundColor: 'rgba(0,0,0,0.28)',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 700,
                      maxWidth: '48%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flexShrink: 1,
                    }}
                  >
                    {primaryDisplayName}
                  </span>
                </div>

                <div style={{ marginTop: 8 }}>
                  <PriceText
                    testId={TestIds.dashBalance}
                    value={hasPrice ? Fmt.rupiah(value) : '—'}
                    sensitive
                    style={{
                      color: '#FFFFFF',
                      fontSize: 28,
                      fontWeight: 800,
                      lineHeight: 1.2,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginTop: 14,
                  }}
                >
                  <HeroMetric
                    label="Simpanan"
                    value={Fmt.gram(portfolio.gramsHeld)}
                    testId={TestIds.dashGrams}
                    sensitive
                  />
                  <div
                    style={{
                      width: 1,
                      height: 34,
                      margin: '0 8px',
                      background: 'rgba(255,255,255,0.28)',
                      flexShrink: 0,
                    }}
                  />
                  <HeroMetric
                    label="Buyback/gr"
                    value={hasPrice ? Fmt.rupiah(perGram) : '—'}
                    testId={TestIds.dashBuyback}
                  />
                  <div
                    style={{
                      width: 1,
                      height: 34,
                      margin: '0 8px',
                      background: 'rgba(255,255,255,0.28)',
                      flexShrink: 0,
                    }}
                  />
                  <HeroMetric
                    label={
                      hasPrice && !hidden
                        ? `P/L (${Fmt.percent(plPct)})`
                        : 'P/L'
                    }
                    value={hasPrice ? Fmt.signedRupiah(pl) : '—'}
                    testId={TestIds.dashProfitLoss}
                    sensitive
                    color={
                      hasPrice
                        ? pl >= 0
                          ? '#D4FDE0'
                          : '#FFDCE0'
                        : undefined
                    }
                  />
                </div>

                {!hasPrice && (
                  <p
                    style={{
                      margin: '12px 0 0',
                      color: 'rgba(255,255,255,0.92)',
                      fontSize: 12.5,
                      lineHeight: 1.4,
                    }}
                  >
                    Pilih toko utama di tab Pasar untuk menghitung nilai tabungan.
                  </p>
                )}
              </GoldHeroCard>
            </div>

            {/* Quick Actions */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                padding: '14px 16px 0',
              }}
            >
              <button
                type="button"
                className="btn-filled"
                data-testid={TestIds.dashAddTransaction}
                onClick={() => navigate('/transaction/new')}
              >
                <Plus size={18} />
                <span>Transaksi</span>
              </button>
              <button
                type="button"
                className="btn-outlined btn-outlined--tall"
                data-testid={TestIds.dashCompare}
                onClick={() => navigate('/compare')}
              >
                <ArrowLeftRight size={18} />
                <span>Banding</span>
              </button>
            </div>

            {/* Watchlist Section */}
            <SectionTitle
              title="Pantauan Toko"
              action={
                watchlist.length > 0 ? (
                  <span
                    style={{
                      fontSize: 14,
                      color: 'var(--on-surface-variant)',
                    }}
                  >
                    {watchlist.length} toko
                  </span>
                ) : null
              }
            />

            {watchlist.length === 0 ? (
              <div
                data-testid={TestIds.dashEmptyWatchlist}
                style={{ padding: '0 16px' }}
              >
                <div
                  className="card"
                  style={{
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <PlusCircle
                    size={22}
                    style={{ color: 'var(--primary)', flexShrink: 0 }}
                  />
                  <span style={{ fontSize: 14 }}>
                    Belum ada toko dipantau. Tambahkan dari tab Pasar.
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="h-scroll"
                style={{ gap: 12, padding: '0 16px' }}
              >
                {watchlist.map((source) => {
                  const src = sourceByName(source);
                  const ref = referencePrice(source, { weight: 1 });
                  return (
                    <button
                      key={source}
                      type="button"
                      data-testid={TestIds.dashWatchCard(source)}
                      className="card card--interactive"
                      onClick={() =>
                        navigate(`/vendor/${encodeURIComponent(source)}`)
                      }
                      style={{
                        width: 176,
                        height: 132,
                        flexShrink: 0,
                        padding: 14,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        textAlign: 'left',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          width: '100%',
                        }}
                      >
                        <VendorAvatar
                          name={src?.displayName ?? source}
                          imageUrl={src?.favicon}
                          size={34}
                        />
                        <span
                          className="clamp-1"
                          style={{
                            fontWeight: 700,
                            fontSize: 13.5,
                            flex: 1,
                          }}
                        >
                          {src?.displayName ?? source}
                        </span>
                      </div>
                      <div style={{ flex: 1 }} />
                      <span
                        style={{
                          fontSize: 11,
                          color: 'var(--on-surface-variant)',
                        }}
                      >
                        Harga 1 gr
                      </span>
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: 15,
                          marginTop: 2,
                        }}
                      >
                        {Fmt.rupiah(ref?.sellPrice)}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          color: 'var(--on-surface-variant)',
                        }}
                      >
                        Buyback {Fmt.rupiahCompact(ref?.buybackPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Recent Transactions */}
            <SectionTitle
              title="Transaksi Terakhir"
              action={
                hasTx ? (
                  <button
                    type="button"
                    className="btn-text"
                    data-testid={TestIds.dashViewAllTx}
                    onClick={() => navigate('/savings')}
                  >
                    Lihat semua
                  </button>
                ) : null
              }
            />

            {!hasTx ? (
              <div
                data-testid={TestIds.dashEmptyTx}
                style={{ padding: '0 16px' }}
              >
                <div
                  className="card"
                  style={{
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <PiggyBank
                    size={22}
                    style={{ color: 'var(--primary)', flexShrink: 0 }}
                  />
                  <span style={{ fontSize: 14 }}>
                    Belum ada transaksi. Catat pembelian emas pertamamu.
                  </span>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  padding: '0 16px',
                }}
              >
                {sortedTx()
                  .slice(0, 4)
                  .map((t) => (
                    <DashboardTxTile key={t.id ?? t.date.getTime()} tx={t} />
                  ))}
              </div>
            )}

            {/* Last Updated Footer */}
            <div
              style={{
                padding: '18px 16px 0',
                fontSize: 12,
                color: 'var(--on-surface-variant)',
              }}
            >
              {lastUpdated
                ? `Harga diperbarui ${lastUpdated}`
                : 'Harga dari logam-mulia-api'}
            </div>
          </div>
        </PullToRefresh>
      )}

      {/* About & API Health Modal */}
      {aboutOpen && (
        <div
          className="dialog-backdrop"
          onClick={() => setAboutOpen(false)}
        >
          <div
            ref={aboutDialogRef}
            className="dialog-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-dialog-title"
            tabIndex={-1}
            data-testid={TestIds.dashAboutDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="about-dialog-title"
              style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 700 }}
            >
              Tentang {AppConfig.appName}
            </h2>
            <p
              style={{
                margin: '0 0 12px',
                fontSize: 14,
                lineHeight: 1.45,
                color: 'var(--on-surface-variant)',
              }}
            >
              Aplikasi tabungan emas &amp; pembanding harga toko.
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 12,
                fontSize: 14,
              }}
            >
              {apiHealthy === null ? (
                <>
                  <div className="spinner spinner--sm" />
                  <span>Memeriksa status API…</span>
                </>
              ) : apiHealthy ? (
                <>
                  <CheckCircle2 size={18} style={{ color: 'var(--gain)' }} />
                  <span>API online</span>
                </>
              ) : (
                <>
                  <CircleAlert size={18} style={{ color: 'var(--loss)' }} />
                  <span>API tidak terjangkau</span>
                </>
              )}
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--on-surface-variant)',
                marginBottom: 4,
              }}
            >
              Dokumentasi API:
            </div>
            <div
              style={{
                fontSize: 12,
                wordBreak: 'break-all',
                userSelect: 'all',
              }}
            >
              {AppConfig.apiDocsUrl}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: 20,
              }}
            >
              <button
                type="button"
                className="btn-text"
                data-testid={TestIds.dashAboutClose}
                onClick={() => setAboutOpen(false)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HeroMetric({
  label,
  value,
  testId,
  color,
  sensitive = false,
}: {
  label: string;
  value: string;
  testId: string;
  color?: string;
  sensitive?: boolean;
}) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div
        className="clamp-1"
        style={{
          color: 'rgba(255,255,255,0.92)',
          fontSize: 11.5,
        }}
      >
        {label}
      </div>
      <div style={{ marginTop: 4 }}>
        <PriceText
          testId={testId}
          value={value}
          sensitive={sensitive}
          color={color ?? '#FFFFFF'}
          style={{
            fontWeight: 800,
            fontSize: 'clamp(12px, 3.4vw, 15px)',
          }}
        />
      </div>
    </div>
  );
}

function DashboardTxTile({ tx }: { tx: Transaction }) {
  const isBuy = tx.type === 'buy';
  return (
    <div
      data-testid={TestIds.dashTxItem(tx.id ?? tx.date.getTime())}
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 16px',
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 999,
          backgroundColor: isBuy
            ? 'var(--gain-avatar-bg)'
            : 'var(--loss-avatar-bg)',
          color: isBuy ? 'var(--gain)' : 'var(--loss)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {isBuy ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15.5, fontWeight: 500 }}>
          {txTypeLabel(tx.type)} {Fmt.gram(tx.weight)}
        </div>
        <div
          className="clamp-1"
          style={{
            fontSize: 13,
            color: 'var(--on-surface-variant)',
            marginTop: 2,
          }}
        >
          {tx.vendorName} • {Fmt.date(tx.date)}
        </div>
      </div>
      <div style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
        <PriceText
          value={Fmt.rupiah(transactionTotal(tx))}
          sensitive
          align="right"
        />
      </div>
    </div>
  );
}
