import { X } from 'lucide-react';
import { useSnackbarStore } from '../stores/snackbarStore';

/** Non-blocking toast banner replacing Get.snackbar (never uses window.alert). */
export function SnackbarHost() {
  const current = useSnackbarStore((s) => s.current);
  const dismiss = useSnackbarStore((s) => s.dismiss);

  if (!current) return null;

  return (
    <div className="snackbar-wrap" role="status" aria-live="polite">
      <div className="snackbar">
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{current.title}</div>
          <div style={{ fontSize: 12.5, opacity: 0.9, marginTop: 2 }}>
            {current.message}
          </div>
        </div>
        <button
          type="button"
          aria-label="Tutup notifikasi"
          onClick={dismiss}
          style={{
            border: 'none',
            background: 'transparent',
            color: 'inherit',
            cursor: 'pointer',
            width: 44,
            height: 44,
            margin: '-6px -8px -6px 0',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
