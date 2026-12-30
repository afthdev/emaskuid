import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeCheck,
  LineChart,
  Percent,
  PiggyBank,
  Plus,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  PriceText,
  PrivacyToggleButton,
  PullToRefresh,
  StatTile,
} from '../../components';
import { TestIds } from '../../core/testing/testIds';
import { Fmt } from '../../core/utils/formatters';
import {
  transactionTotal,
  txTypeLabel,
  type Transaction,
} from '../../data/models';
import { usePriceStore } from '../../stores/priceStore';
import { useTransactionStore } from '../../stores/transactionStore';
import { useWatchlistStore } from '../../stores/watchlistStore';

function gainLossColor(value: number | null | undefined): string {
  if (value == null || value === 0) return 'var(--on-surface-variant)';
  return value > 0 ? 'var(--gain)' : 'var(--loss)';
}

export function SavingsPage() {
  const navigate = useNavigate();

  const transactions = useTransactionStore((s) => s.transactions);
  const loadWallet = useTransactionStore((s) => s.load);
  const sortedTx = useTransactionStore((s) => s.sorted);
  const getPortfolio = useTransactionStore((s) => s.portfolio);

  const loadPrices = usePriceStore((s) => s.load);
  const valuationPerGram = usePriceStore((s) => s.valuationPerGram);

  const primary = useWatchlistStore((s) => s.primary);

  const perGram = primary ? (valuationPerGram(primary) ?? 0) : 0;
  const hasPrice = perGram > 0;
  const portfolio = getPortfolio();
  const value = hasPrice ? portfolio.portfolioValue(perGram) : 0;
  const pl = hasPrice ? portfolio.unrealized(perGram) : 0;
  const plPct = hasPrice ? portfolio.unrealizedPercent(perGram) : 0;

  const handleRefresh = async () => {
    await loadPrices({ force: true });
    await loadWallet();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar">
        <h1 className="app-bar-title">Tabungan Emas</h1>
        <div className="app-bar-actions">
          <PrivacyToggleButton testId={TestIds.savingsPrivacyToggle} />
        </div>
      </header>

      <PullToRefresh onRefresh={handleRefresh}>
        <div style={{ padding: '8px 16px 96px' }}>
          {/* Summary Card */}
          <div
            data-testid={TestIds.savingsSummaryCard}
            className="card"
            style={{ padding: 18 }}
          >
            <div style={{ color: 'var(--on-surface-variant)', fontSize: 13.5 }}>
              Total Emas Tersimpan
            </div>
            <div style={{ marginTop: 4 }}>
              <PriceText
                testId={TestIds.savingsGrams}
                value={Fmt.gram(portfolio.gramsHeld)}
                sensitive
                style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2 }}
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginTop: 16,
              }}
            >
              <StatTile
                testId={TestIds.savingsAvgPrice}
                label="Harga rata-rata"
                value={Fmt.rupiah(portfolio.avgBuyPrice)}
                icon={<BadgeCheck size={13} />}
                dense
                sensitive
              />
              <StatTile
                testId={TestIds.savingsNetInvested}
                label="Modal tersimpan"
                value={Fmt.rupiahCompact(portfolio.netInvested)}
                icon={<Wallet size={13} />}
                dense
                sensitive
              />
            </div>

            <hr className="divider" style={{ margin: '14px 0' }} />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 8,
              }}
            >
              <StatTile
                testId={TestIds.savingsCurrentValue}
                label="Nilai saat ini"
                value={hasPrice ? Fmt.rupiahCompact(value) : '—'}
                icon={<TrendingUp size={13} />}
                dense
                sensitive
              />
              <StatTile
                testId={TestIds.savingsProfitLoss}
                label="Untung/Rugi"
                value={hasPrice ? Fmt.signedRupiah(pl) : '—'}
                valueColor={hasPrice ? gainLossColor(pl) : undefined}
                icon={<LineChart size={13} />}
                dense
                sensitive
              />
              <StatTile
                testId={TestIds.savingsChangePercent}
                label="Perubahan"
                value={hasPrice ? Fmt.percent(plPct) : '—'}
                valueColor={hasPrice ? gainLossColor(plPct) : undefined}
                icon={<Percent size={13} />}
                dense
                sensitive
              />
            </div>

            <div
              style={{
                marginTop: 12,
                fontSize: 12,
                color: 'var(--on-surface-variant)',
                lineHeight: 1.4,
              }}
            >
              {hasPrice
                ? 'Untung/rugi dihitung dari harga buyback toko pada hari ini.'
                : 'Pilih toko utama di tab Pasar untuk melihat nilai & untung/rugi.'}
            </div>
          </div>

          {/* Transaction History Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginTop: 20,
              marginBottom: 10,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, flex: 1 }}>
              Riwayat Transaksi
            </h2>
            <span style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>
              {transactions.length} entri
            </span>
          </div>

          {transactions.length === 0 ? (
            <div
              data-testid={TestIds.savingsEmpty}
              className="card"
              style={{
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: 10,
              }}
            >
              <PiggyBank
                size={44}
                strokeWidth={1.6}
                style={{ color: 'var(--outline)' }}
              />
              <div style={{ fontSize: 14 }}>
                Belum ada transaksi. Tekan &quot;Tambah&quot; untuk mulai mencatat.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sortedTx().map((tx) => (
                <SavingsTxTile
                  key={tx.id ?? tx.date.getTime()}
                  tx={tx}
                  onEdit={() =>
                    navigate(`/transaction/${tx.id ?? 'edit'}/edit`, {
                      state: { existing: tx },
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </PullToRefresh>

      {/* Floating Action Button */}
      <button
        type="button"
        className="fab"
        data-testid={TestIds.savingsAddButton}
        aria-label="Tambah transaksi"
        title="Tambah transaksi"
        onClick={() => navigate('/transaction/new')}
      >
        <Plus size={24} />
      </button>
    </div>
  );
}

function SavingsTxTile({
  tx,
  onEdit,
}: {
  tx: Transaction;
  onEdit: () => void;
}) {
  const isBuy = tx.type === 'buy';
  return (
    <div
      data-testid={TestIds.savingsTxItem(tx.id ?? tx.date.getTime())}
      className="card card--interactive"
      role="button"
      tabIndex={0}
      onClick={onEdit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit();
        }
      }}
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
        <div style={{ fontWeight: 700, fontSize: 15 }}>
          {txTypeLabel(tx.type)} {Fmt.gram(tx.weight)}
        </div>
        <div
          style={{
            fontSize: 12.5,
            color: 'var(--on-surface-variant)',
            marginTop: 2,
            lineHeight: 1.4,
          }}
        >
          <div>{tx.vendorName}</div>
          <div>
            {Fmt.date(tx.date)}
            {tx.note && tx.note.length > 0 ? ` • ${tx.note}` : ''}
          </div>
        </div>
      </div>

      <div
        style={{
          flexShrink: 0,
          whiteSpace: 'nowrap',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 2,
        }}
      >
        <PriceText
          value={Fmt.rupiah(transactionTotal(tx))}
          sensitive
          align="right"
          style={{ fontWeight: 800, fontSize: 15 }}
        />
        <PriceText
          value={`@ ${Fmt.rupiah(tx.pricePerGram)}/gr`}
          sensitive
          align="right"
          color="var(--on-surface-variant)"
          style={{ fontSize: 11, fontWeight: 500 }}
        />
      </div>
    </div>
  );
}
