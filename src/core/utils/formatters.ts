const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

const intFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 4,
});

const percentFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 2,
});

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** All user-facing value formatting lives here so screens stay dumb. */
export const Fmt = {
  /**
   * Groups digits as the user types: "23450000" -> "23.450.000".
   * Allows one comma with up to 2 decimals: "23450000,5" -> "23.450.000,5".
   */
  formatNumberInput(raw: string): string {
    const cleaned = raw.replace(/[^0-9,]/g, '');
    if (cleaned.length === 0) return '';
    const parts = cleaned.split(',');
    const intPart = parts[0];
    let buffer = '';
    for (let i = 0; i < intPart.length; i++) {
      if (i > 0 && (intPart.length - i) % 3 === 0) buffer += '.';
      buffer += intPart[i];
    }
    if (parts.length > 1) {
      const dec = parts[1].length > 2 ? parts[1].slice(0, 2) : parts[1];
      return `${buffer},${dec}`;
    }
    return buffer;
  },

  /** Parses a formatted number ("24.500.000" / "24.500.000,50") into a number. */
  parseNumberInput(text: string): number {
    const cleaned = text.replace(/\./g, '').replace(',', '.').trim();
    if (cleaned.length === 0) return 0;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  },

  /** Formats a known value for an input field: 24500000 -> "24.500.000". */
  formatNumberValue(value: number): string {
    if (value === Math.round(value)) {
      return Fmt.formatNumberInput(String(Math.trunc(value)));
    }
    return Fmt.formatNumberInput(value.toFixed(2).replace('.', ','));
  },

  rupiah(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) return '-';
    const rounded = Math.round(value);
    if (rounded === 0) return 'Rp0';
    const neg = rounded < 0;
    const digits = intFormatter.format(Math.abs(rounded));
    return `${neg ? '-' : ''}Rp${digits}`;
  },

  rupiahCompact(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) return '-';
    const abs = Math.abs(value);
    if (abs < 1_000_000) return Fmt.rupiah(value);

    const neg = value < 0;
    let divisor = 1_000_000;
    let suffix = ' jt';
    if (abs >= 1_000_000_000_000) {
      divisor = 1_000_000_000_000;
      suffix = ' T';
    } else if (abs >= 1_000_000_000) {
      divisor = 1_000_000_000;
      suffix = ' M';
    }
    const scaled = abs / divisor;
    const maxFractionDigits = scaled < 10 ? 2 : 1;
    const formatted = new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: maxFractionDigits,
      minimumFractionDigits: 0,
    }).format(scaled);
    return `${neg ? '-' : ''}Rp${formatted}${suffix}`;
  },

  /** Weight in grams, without trailing ".0" (e.g. 0,5 gr / 10 gr). */
  gram(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) return '-';
    return `${decimalFormatter.format(value)} gr`;
  },

  /** Signed rupiah, e.g. "+Rp10.000" / "-Rp10.000". */
  signedRupiah(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) return '-';
    const sign = value > 0 ? '+' : '';
    return `${sign}${Fmt.rupiah(value)}`;
  },

  percent(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) return '-';
    const sign = value > 0 ? '+' : '';
    return `${sign}${percentFormatter.format(value)}%`;
  },

  date(value: Date | null | undefined): string {
    if (!value || Number.isNaN(value.getTime())) return '-';
    return `${value.getDate()} ${MONTHS_ID[value.getMonth()]} ${value.getFullYear()}`;
  },

  dateShort(value: Date | null | undefined): string {
    if (!value || Number.isNaN(value.getTime())) return '-';
    return `${value.getDate()} ${MONTHS_ID[value.getMonth()]}`;
  },

  dateTime(value: Date | null | undefined): string {
    if (!value || Number.isNaN(value.getTime())) return '-';
    return `${Fmt.date(value)}, ${pad2(value.getHours())}:${pad2(value.getMinutes())}`;
  },

  /** Parses both `2026-10-15` (as local date) and full ISO timestamps. */
  parseDate(raw: string | null | undefined): Date | null {
    if (!raw || raw.trim().length === 0) return null;
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
    if (dateOnly) {
      const year = Number(dateOnly[1]);
      const month = Number(dateOnly[2]);
      const day = Number(dateOnly[3]);
      const d = new Date(year, month - 1, day);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  },

  /** Formats a local Date into YYYY-MM-DD for native <input type="date">. */
  toInputDate(value: Date): string {
    return `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
  },

  /** Makes rows of raw `materialType` strings readable. */
  shortMaterialType(raw: string | null | undefined): string {
    if (!raw || raw.trim().length === 0) return 'Emas';
    const cleaned = raw.trim().replace(/\s+/g, ' ');
    if (cleaned.toLowerCase() === 'unknown') return 'Emas';
    if (cleaned.length <= 42) return cleaned;
    return `${cleaned.slice(0, 39)}...`;
  },
} as const;
