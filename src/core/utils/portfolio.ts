import { transactionTotal, type Transaction } from '../../data/models';

/** Pure portfolio math over a list of transactions. No React, no DB — testable. */
export class Portfolio {
  readonly transactions: readonly Transaction[];

  constructor(transactions: readonly Transaction[]) {
    this.transactions = transactions;
  }

  private get buys(): Transaction[] {
    return this.transactions.filter((t) => t.type === 'buy');
  }

  private get sells(): Transaction[] {
    return this.transactions.filter((t) => t.type === 'sell');
  }

  /** Grams currently held. */
  get gramsHeld(): number {
    return this.transactions.reduce(
      (sum, t) => sum + (t.type === 'buy' ? t.weight : -t.weight),
      0,
    );
  }

  get totalBuyWeight(): number {
    return this.buys.reduce((s, t) => s + t.weight, 0);
  }

  get totalBuyCost(): number {
    return this.buys.reduce((s, t) => s + transactionTotal(t), 0);
  }

  get totalSellProceeds(): number {
    return this.sells.reduce((s, t) => s + transactionTotal(t), 0);
  }

  get avgBuyPrice(): number {
    return this.totalBuyWeight === 0
      ? 0
      : this.totalBuyCost / this.totalBuyWeight;
  }

  /** Cash still tied up in gold (buys minus anything already sold). */
  get netInvested(): number {
    return this.totalBuyCost - this.totalSellProceeds;
  }

  portfolioValue(pricePerGram: number): number {
    return this.gramsHeld * pricePerGram;
  }

  unrealized(pricePerGram: number): number {
    return this.portfolioValue(pricePerGram) - this.netInvested;
  }

  unrealizedPercent(pricePerGram: number): number {
    if (this.netInvested === 0) return 0;
    return (this.unrealized(pricePerGram) / this.netInvested) * 100;
  }
}
