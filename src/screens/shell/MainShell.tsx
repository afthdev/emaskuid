import {
  ArrowLeftRight,
  Home,
  Newspaper,
  PiggyBank,
  Store,
} from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { OfflineBanner } from '../../components';
import { TestIds } from '../../core/testing/testIds';

const TABS = [
  { path: '/', label: 'Beranda', testId: TestIds.tabDashboard, Icon: Home },
  { path: '/market', label: 'Pasar', testId: TestIds.tabMarket, Icon: Store },
  {
    path: '/compare',
    label: 'Banding',
    testId: TestIds.tabCompare,
    Icon: ArrowLeftRight,
  },
  {
    path: '/savings',
    label: 'Tabungan',
    testId: TestIds.tabSavings,
    Icon: PiggyBank,
  },
  {
    path: '/news',
    label: 'Berita',
    testId: TestIds.tabNews,
    Icon: Newspaper,
  },
] as const;

export function MainShell() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentIndex = Math.max(
    0,
    TABS.findIndex((t) =>
      t.path === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(t.path),
    ),
  );

  return (
    <>
      <OfflineBanner />
      <main className="page-body page-body--with-nav">
        <Outlet />
        <footer className="app-watermark">
          <span>Crafted by afthdev.ai</span>
        </footer>
      </main>
      <nav
        className="bottom-nav"
        aria-label="Navigasi utama"
        data-selected-index={currentIndex}
      >
        {TABS.map(({ path, label, testId, Icon }, idx) => {
          const active = idx === currentIndex;
          return (
            <button
              key={path}
              type="button"
              data-testid={testId}
              className={`bottom-nav-item${active ? ' bottom-nav-item--active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => navigate(path)}
            >
              <span className="bottom-nav-indicator">
                <Icon size={22} strokeWidth={active ? 2.3 : 1.9} />
              </span>
              <span className="bottom-nav-label">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
