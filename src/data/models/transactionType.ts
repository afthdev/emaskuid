export type TxType = 'buy' | 'sell';

export function txTypeLabel(type: TxType): string {
  return type === 'buy' ? 'Beli' : 'Jual';
}
