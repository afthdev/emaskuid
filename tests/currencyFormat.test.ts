import { describe, expect, it } from 'vitest';
import { Fmt } from '../src/core/utils/formatters';

describe('Fmt number input', () => {
  it('groups thousands while typing', () => {
    expect(Fmt.formatNumberInput('23450000')).toBe('23.450.000');
    expect(Fmt.formatNumberInput('1000')).toBe('1.000');
    expect(Fmt.formatNumberInput('999')).toBe('999');
  });

  it('keeps one comma with up to two decimals', () => {
    expect(Fmt.formatNumberInput('23450000,5')).toBe('23.450.000,5');
    expect(Fmt.formatNumberInput('23450000,50')).toBe('23.450.000,50');
    expect(Fmt.formatNumberInput('23450000,509')).toBe('23.450.000,50');
  });

  it('ignores non-numeric characters', () => {
    expect(Fmt.formatNumberInput('Rp 24.500.000')).toBe('24.500.000');
    expect(Fmt.formatNumberInput('')).toBe('');
  });

  it('parses grouped values back to numbers', () => {
    expect(Fmt.parseNumberInput('23.450.000')).toBe(23_450_000);
    expect(Fmt.parseNumberInput('23.450.000,50')).toBe(23_450_000.5);
  });

  it('formats a known value for the field', () => {
    expect(Fmt.formatNumberValue(24_500_000)).toBe('24.500.000');
    expect(Fmt.formatNumberValue(24_500_000.5)).toBe('24.500.000,50');
  });

  it('formats rupiah, compact rupiah, grams, percents, and Indonesian dates', () => {
    expect(Fmt.rupiah(2_509_000)).toBe('Rp2.509.000');
    expect(Fmt.rupiah(-106_428)).toBe('-Rp106.428');
    expect(Fmt.rupiah(null)).toBe('-');
    expect(Fmt.rupiahCompact(2_362_000)).toBe('Rp2,36 jt');
    expect(Fmt.rupiahCompact(35_200_000)).toBe('Rp35,2 jt');
    expect(Fmt.signedRupiah(224_000)).toBe('+Rp224.000');
    expect(Fmt.gram(0.5)).toBe('0,5 gr');
    expect(Fmt.gram(1000)).toBe('1.000 gr');
    expect(Fmt.percent(0.64)).toBe('+0,64%');
    expect(Fmt.date(Fmt.parseDate('2026-10-15'))).toBe('15 Okt 2026');
    expect(Fmt.dateShort(Fmt.parseDate('2026-10-15'))).toBe('15 Okt');
  });
});
