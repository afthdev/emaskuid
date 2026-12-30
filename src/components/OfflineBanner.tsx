import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Displays a subtle banner when the PWA is offline. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  );

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingTop: 'calc(7px + env(safe-area-inset-top, 0px))',
        paddingRight: 16,
        paddingBottom: 7,
        paddingLeft: 16,
        background: 'var(--secondary-container)',
        color: 'var(--on-secondary-container)',
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      <WifiOff size={14} />
      <span>Mode offline — data tabungan tetap tersimpan di perangkat.</span>
    </div>
  );
}
