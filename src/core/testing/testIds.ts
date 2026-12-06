/**
 * Stable automation & test ids (`data-testid`).
 *
 * Format: `<screen>.<region>.<element>`, lowercase, dot separated.
 * Preserves a 1:1 contract with the original Flutter TestIds suite.
 */
function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/** `1.0` and `1` must produce the same id, so weights never drift. */
function num(value: number): string {
  return value === Math.round(value) ? String(Math.trunc(value)) : String(value);
}

export const TestIds = {
  // ---------------------------------------------------------------- shell
  tabDashboard: 'shell.tab.dashboard',
  tabMarket: 'shell.tab.market',
  tabCompare: 'shell.tab.compare',
  tabSavings: 'shell.tab.savings',
  tabNews: 'shell.tab.news',

  // ------------------------------------------------ shared async states
  stateLoading: 'common.state.loading',
  stateError: 'common.state.error',
  stateEmpty: 'common.state.empty',
  actionRetry: 'common.action.retry',

  // ------------------------------------------------------------ dashboard
  dashPortfolioCard: 'dashboard.header.portfolio_card',
  dashBalance: 'dashboard.header.balance',
  dashGrams: 'dashboard.header.grams',
  dashBuyback: 'dashboard.header.buyback',
  dashProfitLoss: 'dashboard.header.profit_loss',
  dashPrivacyToggle: 'dashboard.action.privacy_toggle',
  dashAbout: 'dashboard.action.about',
  dashViewAllTx: 'dashboard.action.view_all_tx',
  dashAddTransaction: 'dashboard.action.add_transaction',
  dashCompare: 'dashboard.action.compare',
  dashEmptyWatchlist: 'dashboard.watchlist.empty',
  dashEmptyTx: 'dashboard.tx.empty',
  dashAboutDialog: 'dashboard.dialog.about',
  dashAboutClose: 'dashboard.dialog.about_close',

  // -------------------------------------------------------------- savings
  savingsSummaryCard: 'savings.summary.card',
  savingsGrams: 'savings.summary.grams',
  savingsAvgPrice: 'savings.summary.avg_price',
  savingsNetInvested: 'savings.summary.net_invested',
  savingsCurrentValue: 'savings.summary.current_value',
  savingsProfitLoss: 'savings.summary.profit_loss',
  savingsChangePercent: 'savings.summary.change_percent',
  savingsPrivacyToggle: 'savings.action.privacy_toggle',
  savingsAddButton: 'savings.action.add',
  savingsEmpty: 'savings.tx.empty',

  // -------------------------------------------------------- transaction form
  formBuySegment: 'tx_form.type.buy',
  formSellSegment: 'tx_form.type.sell',
  formVendor: 'tx_form.field.vendor',
  formWeight: 'tx_form.field.weight',
  formDate: 'tx_form.field.date',
  formPrice: 'tx_form.field.price',
  formNote: 'tx_form.field.note',
  formTotal: 'tx_form.summary.total',
  formMarketPriceHint: 'tx_form.hint.market_price',
  formMarketPriceLoading: 'tx_form.hint.market_price_loading',
  formUseMarketPrice: 'tx_form.action.use_market_price',
  formSubmit: 'tx_form.action.submit',
  formDelete: 'tx_form.action.delete',

  // --------------------------------------------------------------- market
  marketSearch: 'market.field.search',

  // -------------------------------------------------------- vendor detail
  vendorHeader: 'vendor.header.card',
  vendorPrimaryButton: 'vendor.action.set_primary',
  vendorWatchToggle: 'vendor.action.watch',
  vendorChartCard: 'vendor.chart.card',
  vendorChartLoading: 'vendor.chart.loading',
  vendorChartEmpty: 'vendor.chart.empty',

  // -------------------------------------------------------------- compare
  compareSummary: 'compare.summary.card',
  compareBestBuy: 'compare.summary.best_buy',
  compareBestSell: 'compare.summary.best_sell',
  compareVendorCount: 'compare.summary.vendor_count',
  compareNoVendor: 'compare.state.no_vendor',

  // ----------------------------------------------------------------- news
  newsDetailTitle: 'news_detail.title',
  newsDetailContent: 'news_detail.content',
  newsDetailLoading: 'news_detail.state.loading',
  newsDetailError: 'news_detail.state.error',
  newsDetailRetry: 'news_detail.action.retry',

  // ------------------------------------------------- dynamic id helpers
  dashWatchCard: (source: string) => `dashboard.watchlist.card.${source}`,
  dashTxItem: (id: string | number) => `dashboard.tx.item.${id}`,

  savingsTxItem: (id: string | number) => `savings.tx.item.${id}`,

  marketVendorItem: (source: string) => `market.vendor.item.${source}`,
  marketWatchToggle: (source: string) => `market.vendor.watch_toggle.${source}`,

  vendorMaterialSegment: (material: string) =>
    `vendor.filter.material.${material}`,
  vendorWeightChip: (weight: number) => `vendor.filter.weight.${num(weight)}`,
  vendorTypeChip: (type: string) => `vendor.filter.type.${slug(type)}`,
  vendorPriceRow: (weight: number, type: string) =>
    `vendor.price.row.${num(weight)}.${slug(type)}`,

  compareWeightChip: (weight: number) => `compare.filter.weight.${num(weight)}`,
  compareVendorItem: (source: string) => `compare.vendor.item.${source}`,

  newsItem: (url: string) => `news.item.${slug(url)}`,
  newsSummaryButton: (url: string) => `news.item.${slug(url)}.summary_button`,
} as const;
