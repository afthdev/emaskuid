# Automation ids (`data-testid`)

Every interactive or assertable element carries a stable `data-testid` attribute,
sourced from `src/core/testing/testIds.ts`. All strings are preserved **1:1** from
the original Flutter `TestIds` contract so existing E2E selectors migrate cleanly
to Playwright, Cypress, WebdriverIO, or Testing Library.

## Locators

```ts
// Playwright
await page.getByTestId('savings.action.add').click();
await page.getByTestId('tx_form.field.price').fill('1000000');

// Testing Library
screen.getByTestId('savings.action.add');
```

## Naming contract

`<screen>.<region>.<element>`, lowercase, dot separated.

- **Rows are keyed by domain id, never by list index** — `market.vendor.item.alpha`,
  `savings.tx.item.42`, `news.item.https_x_1` (URL slugged).
- Weight chips normalise `1.0` → `1`: `vendor.filter.weight.1`.
- Only the active route/tab renders in the DOM, so ids from inactive tabs never leak.

## Coverage

### Shell — `src/screens/shell/MainShell.tsx`
| id | element |
|---|---|
| `shell.tab.dashboard` | bottom nav: Beranda |
| `shell.tab.market` | bottom nav: Pasar |
| `shell.tab.compare` | bottom nav: Banding |
| `shell.tab.savings` | bottom nav: Tabungan |
| `shell.tab.news` | bottom nav: Berita |

### Shared states — `src/components/AsyncStateView.tsx`, `MessageState.tsx`
| id | element |
|---|---|
| `common.state.loading` | skeleton loading |
| `common.state.error` | error state |
| `common.state.empty` | empty state |
| `common.action.retry` | retry button inside those states |

### Dashboard — `src/screens/dashboard/DashboardPage.tsx`
`dashboard.header.portfolio_card`, `.header.balance`, `.header.grams`,
`.header.buyback`, `.header.profit_loss`, `dashboard.watchlist.card.<source>`,
`dashboard.watchlist.empty`, `dashboard.tx.item.<id>`, `dashboard.tx.empty`,
`dashboard.action.privacy_toggle`, `.action.about`, `.action.view_all_tx`,
`.action.add_transaction`, `.action.compare`, `dashboard.dialog.about`,
`dashboard.dialog.about_close`

### Savings — `src/screens/savings/SavingsPage.tsx`
`savings.summary.card`, `.summary.grams`, `.summary.avg_price`,
`.summary.net_invested`, `.summary.current_value`, `.summary.profit_loss`,
`.summary.change_percent`, `savings.action.add`, `savings.action.privacy_toggle`,
`savings.tx.empty`, `savings.tx.item.<id>`

### Transaction form — `src/screens/savings/TransactionFormPage.tsx`
`tx_form.type.buy`, `tx_form.type.sell`, `tx_form.field.vendor`, `.field.weight`,
`.field.date`, `.field.price`, `.field.note`, `tx_form.summary.total`,
`tx_form.hint.market_price`, `.hint.market_price_loading`,
`tx_form.action.use_market_price`, `tx_form.action.submit`, `tx_form.action.delete`

### Market — `src/screens/market/MarketPage.tsx`
`market.field.search`, `market.vendor.item.<source>`,
`market.vendor.watch_toggle.<source>`

### Vendor detail — `src/screens/market/VendorDetailPage.tsx`
`vendor.header.card`, `vendor.action.set_primary`, `vendor.action.watch`,
`vendor.filter.material.gold|silver`, `vendor.filter.weight.<grams>`,
`vendor.filter.type.all|<type>`, `vendor.chart.card`, `vendor.chart.loading`,
`vendor.chart.empty`, `vendor.price.row.<grams>.<type>`

### Compare — `src/screens/compare/ComparePage.tsx`
`compare.filter.weight.<grams>`, `compare.summary.card`,
`compare.summary.best_buy`, `compare.summary.best_sell`,
`compare.summary.vendor_count`, `compare.state.no_vendor`,
`compare.vendor.item.<source>`

### News — `src/screens/news/NewsPage.tsx` / `NewsDetailPage.tsx`
`news.item.<url-slug>`, `news.item.<url-slug>.summary_button`,
`news_detail.title`, `news_detail.content`, `news_detail.state.loading`,
`news_detail.state.error`, `news_detail.action.retry`
