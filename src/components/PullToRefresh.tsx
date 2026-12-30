import { useRef, useState, type ReactNode, type TouchEvent } from 'react';

interface PullToRefreshProps {
  onRefresh: () => void | Promise<void>;
  children: ReactNode;
}

const THRESHOLD = 68;
const MAX_PULL = 96;

/** Touch pull-to-refresh wrapper mirroring Flutter's RefreshIndicator. */
export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const startY = useRef<number | null>(null);
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (refreshing) return;
    if (window.scrollY <= 0) {
      startY.current = e.touches[0].clientY;
    } else {
      startY.current = null;
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (startY.current === null || refreshing) return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta > 0 && window.scrollY <= 0) {
      setPullY(Math.min(MAX_PULL, delta * 0.45));
    } else {
      setPullY(0);
    }
  };

  const handleTouchEnd = async () => {
    if (startY.current === null) return;
    startY.current = null;
    if (pullY >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      setPullY(44);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullY(0);
      }
    } else {
      setPullY(0);
    }
  };

  const handleTouchCancel = () => {
    startY.current = null;
    if (!refreshing) {
      setPullY(0);
    }
  };

  return (
    <div
      style={{ flex: 1, position: 'relative' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      {(pullY > 6 || refreshing) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: pullY,
            overflow: 'hidden',
            transition: startY.current === null ? 'height 180ms ease' : 'none',
          }}
        >
          <div
            className="spinner"
            style={{
              width: 22,
              height: 22,
              borderWidth: 2.5,
              opacity: refreshing ? 1 : Math.min(1, pullY / THRESHOLD),
            }}
          />
        </div>
      )}
      {children}
    </div>
  );
}
