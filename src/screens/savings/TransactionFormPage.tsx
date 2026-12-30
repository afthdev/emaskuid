import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Calculator,
  Calendar,
  Check,
  ChevronDown,
  FileText,
  History,
  Save,
  Scale,
  Store,
  Trash2,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { TestIds } from '../../core/testing/testIds';
import { Fmt } from '../../core/utils/formatters';
import type { GoldPrice, Transaction, TxType } from '../../data/models';
import { usePriceStore } from '../../stores/priceStore';
import { useSnackbarStore } from '../../stores/snackbarStore';
import { useTransactionStore } from '../../stores/transactionStore';

interface TransactionFormPageProps {
  existing?: Transaction;
}

export function TransactionFormPage({
  existing: existingProp,
}: TransactionFormPageProps) {
  const navigate = useNavigate();
  const params = useParams<{ id: string }>();
  const location = useLocation();

  const transactions = useTransactionStore((s) => s.transactions);
  const addTx = useTransactionStore((s) => s.add);
  const editTx = useTransactionStore((s) => s.edit);
  const removeTx = useTransactionStore((s) => s.remove);

  const sources = usePriceStore((s) => s.sources);
  const pricesBySource = usePriceStore((s) => s.pricesBySource);
  const sourceByName = usePriceStore((s) => s.sourceByName);
  const priceOnDate = usePriceStore((s) => s.priceOnDate);
  const showSnackbar = useSnackbarStore((s) => s.show);

  const routeState = location.state as { existing?: Transaction } | null;
  const existing = useMemo(() => {
    if (existingProp) return existingProp;
    if (routeState?.existing) {
      const e = routeState.existing;
      return { ...e, date: e.date instanceof Date ? e.date : new Date(e.date) };
    }
    if (params.id) {
      const numericId = Number(params.id);
      if (Number.isFinite(numericId)) {
        return transactions.find((t) => t.id === numericId);
      }
    }
    return undefined;
  }, [existingProp, routeState, params.id, transactions]);

  const isEdit = existing !== undefined;

  const [type, setType] = useState<TxType>(() => existing?.type ?? 'buy');
  const [source, setSource] = useState<string>(() => existing?.vendorSource ?? '');
  const [weight, setWeight] = useState<number | null>(
    () => existing?.weight ?? null,
  );
  const [date, setDate] = useState<Date>(() => existing?.date ?? new Date());
  const [priceText, setPriceText] = useState<string>(() =>
    existing
      ? Fmt.formatNumberValue(existing.weight * existing.pricePerGram)
      : '',
  );
  const [note, setNote] = useState<string>(() => existing?.note ?? '');

  // Set once the user types a price, so date changes stop overwriting it.
  const [priceEdited, setPriceEdited] = useState<boolean>(() => isEdit);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [suggested, setSuggested] = useState<GoldPrice | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errors, setErrors] = useState<{
    vendor?: string;
    weight?: string;
    price?: string;
  }>({});

  const requestIdRef = useRef(0);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const weightsFor = useCallback(
    (srcName: string): number[] => {
      if (!srcName || Object.keys(pricesBySource).length === 0) return [];
      const set = new Set<number>();
      for (const p of pricesBySource[srcName] ?? []) {
        if (p.material.toLowerCase() === 'gold') set.add(p.weight);
      }
      return Array.from(set).sort((a, b) => a - b);
    },
    [pricesBySource],
  );

  const availableWeights = useMemo(() => {
    const list = weightsFor(source);
    const set = new Set<number>(list);
    if (weight !== null) set.add(weight);
    return Array.from(set).sort((a, b) => a - b);
  }, [weightsFor, source, weight]);

  const refreshSuggestion = useCallback(
    async (
      targetSource: string,
      targetWeight: number | null,
      targetDate: Date,
      isUserEdited: boolean,
    ) => {
      if (!targetSource || targetWeight === null) {
        setSuggested(null);
        setLoadingPrice(false);
        return;
      }
      const id = ++requestIdRef.current;
      setLoadingPrice(true);
      let found: GoldPrice | null = null;
      try {
        found = await priceOnDate(targetSource, {
          weight: targetWeight,
          date: targetDate,
        });
      } catch {
        found = null;
      }
      if (id !== requestIdRef.current) return;
      setSuggested(found);
      setLoadingPrice(false);
      if (!isUserEdited && found?.sellPrice != null) {
        setPriceText(Fmt.formatNumberValue(found.sellPrice));
      }
    },
    [priceOnDate],
  );

  // Prices may arrive after the toko was picked; settle a default weight.
  useEffect(() => {
    const list = weightsFor(source);
    if (source && weight === null && list.length > 0) {
      const nextWeight = list.includes(1) ? 1 : list[0];
      setWeight(nextWeight);
      void refreshSuggestion(source, nextWeight, date, priceEdited);
    }
  }, [source, weight, weightsFor, date, priceEdited, refreshSuggestion]);

  const enteredPrice = Fmt.parseNumberInput(priceText);
  const total = enteredPrice;
  const pricePerGram = weight && weight > 0 ? enteredPrice / weight : 0;

  const handleVendorChanged = (nextSource: string) => {
    const list = weightsFor(nextSource);
    const nextWeight =
      list.length === 0 ? null : list.includes(1) ? 1 : list[0];
    setSource(nextSource);
    setWeight(nextWeight);
    setPriceEdited(false);
    setSuggested(null);
    setErrors((e) => ({ ...e, vendor: undefined, weight: undefined }));
    void refreshSuggestion(nextSource, nextWeight, date, false);
  };

  const handleWeightChanged = (raw: string) => {
    const parsed = raw ? Number(raw) : null;
    setWeight(parsed);
    setErrors((e) => ({ ...e, weight: undefined }));
    void refreshSuggestion(source, parsed, date, priceEdited);
  };

  const handleDateChanged = (raw: string) => {
    const parsed = Fmt.parseDate(raw);
    if (!parsed) return;
    setDate(parsed);
    void refreshSuggestion(source, weight, parsed, priceEdited);
  };

  const handlePriceChanged = (raw: string) => {
    const formatted = Fmt.formatNumberInput(raw);
    setPriceText(formatted);
    setPriceEdited(true);
    setErrors((e) => ({ ...e, price: undefined }));
  };

  const handleUseMarketPrice = () => {
    if (suggested?.sellPrice == null) return;
    setPriceText(Fmt.formatNumberValue(suggested.sellPrice));
    setPriceEdited(false);
    setErrors((e) => ({ ...e, price: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { vendor?: string; weight?: string; price?: string } = {};
    if (!source) nextErrors.vendor = 'Wajib diisi';
    if (weight === null) nextErrors.weight = 'Pilih berat';
    if (enteredPrice <= 0) nextErrors.price = 'Harga harus lebih dari 0';
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (!source || weight === null) {
        showSnackbar('Belum lengkap', 'Pilih toko dan berat terlebih dahulu.');
      }
      return;
    }

    const resolvedSource = sourceByName(source);
    const tx: Transaction = {
      id: existing?.id,
      type,
      vendorSource: source,
      vendorName: resolvedSource?.displayName ?? source,
      materialType: suggested?.materialType ?? existing?.materialType ?? null,
      weight: weight as number,
      pricePerGram,
      date,
      note: note.trim().length === 0 ? null : note.trim(),
    };

    if (isEdit) {
      await editTx(tx);
    } else {
      await addTx(tx);
    }
    navigate(-1);
  };

  const handleDelete = async () => {
    if (existing?.id === undefined) return;
    await removeTx(existing.id);
    navigate(-1);
  };

  const hasCustomCurrentSource =
    source.length > 0 && !sources.some((s) => s.name === source);

  const todayIso = Fmt.toInputDate(new Date());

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
        <h1 className="app-bar-title">
          {isEdit ? 'Ubah Transaksi' : 'Tambah Transaksi'}
        </h1>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{
          padding: '8px 16px calc(28px + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Buy / Sell Segmented Control */}
        <div
          className="segmented"
          role="group"
          aria-label="Jenis transaksi"
          style={{ marginBottom: 4 }}
        >
          <button
            type="button"
            data-testid={TestIds.formBuySegment}
            className={`segmented-item${type === 'buy' ? ' segmented-item--selected' : ''}`}
            aria-pressed={type === 'buy'}
            onClick={() => setType('buy')}
          >
            {type === 'buy' ? (
              <Check size={16} />
            ) : (
              <ArrowDownLeft size={16} />
            )}
            <span>Beli</span>
          </button>
          <button
            type="button"
            data-testid={TestIds.formSellSegment}
            className={`segmented-item${type === 'sell' ? ' segmented-item--selected' : ''}`}
            aria-pressed={type === 'sell'}
            onClick={() => setType('sell')}
          >
            {type === 'sell' ? (
              <Check size={16} />
            ) : (
              <ArrowUpRight size={16} />
            )}
            <span>Jual</span>
          </button>
        </div>

        {/* 1. Toko */}
        <div className="field-group">
          <label className="field-label" htmlFor="tx-vendor">
            Toko
          </label>
          <div className={`field-box${errors.vendor ? ' field-box--error' : ''}`}>
            <span className="field-icon">
              <Store size={20} />
            </span>
            <select
              id="tx-vendor"
              data-testid={TestIds.formVendor}
              className="field-select"
              value={source}
              onChange={(e) => handleVendorChanged(e.target.value)}
            >
              <option value="">Pilih toko…</option>
              {hasCustomCurrentSource && (
                <option value={source}>{source}</option>
              )}
              {sources.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.displayName}
                </option>
              ))}
            </select>
            <span className="field-icon" style={{ pointerEvents: 'none' }}>
              <ChevronDown size={18} />
            </span>
          </div>
          {errors.vendor && <div className="field-error">{errors.vendor}</div>}
        </div>

        {/* 2. Berat */}
        <div className="field-group">
          <label className="field-label" htmlFor="tx-weight">
            Berat
          </label>
          <div className={`field-box${errors.weight ? ' field-box--error' : ''}`}>
            <span className="field-icon">
              <Scale size={20} />
            </span>
            <select
              id="tx-weight"
              data-testid={TestIds.formWeight}
              className="field-select"
              disabled={availableWeights.length === 0}
              value={weight === null ? '' : String(weight)}
              onChange={(e) => handleWeightChanged(e.target.value)}
            >
              <option value="">Pilih berat…</option>
              {availableWeights.map((w) => (
                <option key={w} value={String(w)}>
                  {Fmt.gram(w)}
                </option>
              ))}
            </select>
            <span className="field-affix">gram</span>
            <span className="field-icon" style={{ pointerEvents: 'none' }}>
              <ChevronDown size={18} />
            </span>
          </div>
          {errors.weight && <div className="field-error">{errors.weight}</div>}
        </div>

        {/* 3. Tanggal */}
        <div className="field-group">
          <label className="field-label" htmlFor="tx-date">
            Tanggal
          </label>
          <div
            data-testid={TestIds.formDate}
            className="field-box"
            style={{ position: 'relative', cursor: 'pointer' }}
            onClick={() => {
              const input = dateInputRef.current;
              if (input) {
                if (typeof input.showPicker === 'function') {
                  try {
                    input.showPicker();
                  } catch {
                    input.focus();
                  }
                } else {
                  input.focus();
                }
              }
            }}
          >
            <span className="field-icon">
              <Calendar size={20} />
            </span>
            <span style={{ flex: 1, fontSize: 15 }}>{Fmt.date(date)}</span>
            <span className="field-icon">
              <ChevronDown size={18} />
            </span>
            <input
              ref={dateInputRef}
              id="tx-date"
              type="date"
              min="2000-01-01"
              max={todayIso}
              value={Fmt.toInputDate(date)}
              onChange={(e) => handleDateChanged(e.target.value)}
              aria-label="Tanggal"
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                cursor: 'pointer',
                width: '100%',
                height: '100%',
              }}
            />
          </div>
        </div>

        {/* 4. Harga total */}
        <div className="field-group">
          <label className="field-label" htmlFor="tx-price">
            Harga total
          </label>
          <div className={`field-box${errors.price ? ' field-box--error' : ''}`}>
            <span className="field-icon">
              <Banknote size={20} />
            </span>
            <span className="field-affix">Rp</span>
            <input
              id="tx-price"
              data-testid={TestIds.formPrice}
              type="text"
              inputMode="decimal"
              className="field-input"
              placeholder="0"
              value={priceText}
              onChange={(e) => handlePriceChanged(e.target.value)}
            />
          </div>
          {errors.price && <div className="field-error">{errors.price}</div>}
        </div>

        {/* Historical Market Price Hint */}
        {!source || weight === null ? (
          <div
            data-testid={TestIds.formMarketPriceHint}
            style={{
              fontSize: 12.5,
              color: 'var(--on-surface-variant)',
              lineHeight: 1.4,
            }}
          >
            Pilih toko dan berat untuk memakai harga pasar pada tanggal ini.
          </div>
        ) : loadingPrice ? (
          <div
            data-testid={TestIds.formMarketPriceLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12.5,
              color: 'var(--on-surface-variant)',
            }}
          >
            <div className="spinner spinner--sm" />
            <span>Mencari harga pasar pada {Fmt.date(date)}…</span>
          </div>
        ) : suggested?.sellPrice == null ? (
          <div
            data-testid={TestIds.formMarketPriceHint}
            style={{
              fontSize: 12.5,
              color: 'var(--on-surface-variant)',
              lineHeight: 1.4,
            }}
          >
            Harga pasar untuk tanggal ini tidak tersedia. Isi harga secara
            manual.
          </div>
        ) : (
          <div
            data-testid={TestIds.formMarketPriceHint}
            style={{
              padding: '8px 8px 8px 12px',
              borderRadius: 12,
              backgroundColor: 'var(--primary-container-hint)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <History
              size={18}
              style={{ color: 'var(--primary)', flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{ fontSize: 11.5, color: 'var(--on-surface-variant)' }}
              >
                Harga pasar {Fmt.date(Fmt.parseDate(suggested.recordedDate))}
              </div>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                {Fmt.rupiah(suggested.sellPrice)} untuk{' '}
                {Fmt.gram(suggested.weight)}
              </div>
            </div>
            <button
              type="button"
              className="btn-text"
              data-testid={TestIds.formUseMarketPrice}
              onClick={handleUseMarketPrice}
            >
              Pakai
            </button>
          </div>
        )}

        {/* Total Summary Box */}
        <div
          data-testid={TestIds.formTotal}
          style={{
            padding: 16,
            borderRadius: 16,
            backgroundColor: 'var(--primary-container-soft)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 2,
          }}
        >
          <Calculator
            size={22}
            style={{ color: 'var(--primary)', flexShrink: 0 }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Total</div>
            <div style={{ fontSize: 11.5, color: 'var(--on-surface-variant)' }}>
              @ {Fmt.rupiah(pricePerGram)}/gr
              {weight === null ? '' : ` • ${Fmt.gram(weight)}`}
            </div>
          </div>
          <div
            style={{
              fontWeight: 800,
              fontSize: 17,
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            {Fmt.rupiah(total)}
          </div>
        </div>

        {/* 5. Catatan */}
        <div className="field-group">
          <label className="field-label" htmlFor="tx-note">
            Catatan (opsional)
          </label>
          <div className="field-box field-box--multiline">
            <span className="field-icon" style={{ marginTop: 2 }}>
              <FileText size={20} />
            </span>
            <textarea
              id="tx-note"
              data-testid={TestIds.formNote}
              className="field-textarea"
              rows={2}
              placeholder="Catatan (opsional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        {/* Submit & Delete */}
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="submit"
            className="btn-filled"
            data-testid={TestIds.formSubmit}
          >
            <Save size={18} />
            <span>{isEdit ? 'Simpan Perubahan' : 'Simpan Transaksi'}</span>
          </button>

          {isEdit && !confirmDelete && (
            <button
              type="button"
              className="btn-outlined btn-outlined--tall btn-outlined--danger"
              data-testid={TestIds.formDelete}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={18} />
              <span>Hapus</span>
            </button>
          )}

          {isEdit && confirmDelete && (
            <div
              role="region"
              aria-label="Konfirmasi hapus transaksi"
              style={{
                padding: 14,
                borderRadius: 14,
                backgroundColor: 'var(--error-container-soft)',
                color: 'var(--on-error-container)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.4 }}>
                Hapus transaksi ini secara permanen?
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn-outlined"
                  onClick={() => setConfirmDelete(false)}
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    color: 'var(--on-error-container)',
                    borderColor: 'var(--on-error-container)',
                  }}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn-filled"
                  onClick={handleDelete}
                  style={{
                    flex: 1,
                    minHeight: 44,
                    borderRadius: 12,
                    background: 'var(--error)',
                    color: 'var(--surface)',
                  }}
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
