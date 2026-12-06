import { Navigate, Route, Routes } from 'react-router-dom';
import { SnackbarHost } from './components';
import { ComparePage } from './screens/compare/ComparePage';
import { DashboardPage } from './screens/dashboard/DashboardPage';
import { MarketPage } from './screens/market/MarketPage';
import { VendorDetailPage } from './screens/market/VendorDetailPage';
import { NewsDetailPage } from './screens/news/NewsDetailPage';
import { NewsPage } from './screens/news/NewsPage';
import { SavingsPage } from './screens/savings/SavingsPage';
import { TransactionFormPage } from './screens/savings/TransactionFormPage';
import { MainShell } from './screens/shell/MainShell';

export function AppRoutes() {
  return (
    <div className="app-shell-outer">
      <div className="app-shell-frame">
        <Routes>
          <Route element={<MainShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/market" element={<MarketPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/savings" element={<SavingsPage />} />
            <Route path="/news" element={<NewsPage />} />
          </Route>
          <Route path="/vendor/:source" element={<VendorDetailPage />} />
          <Route path="/transaction/new" element={<TransactionFormPage />} />
          <Route
            path="/transaction/:id/edit"
            element={<TransactionFormPage />}
          />
          <Route path="/news/detail" element={<NewsDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <SnackbarHost />
      </div>
    </div>
  );
}
