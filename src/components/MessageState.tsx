import { RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { TestIds } from '../core/testing/testIds';

interface MessageStateProps {
  icon: ReactNode;
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
}

/** Centered icon + message + action, used for empty and error states. */
export function MessageState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: MessageStateProps) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 32,
      }}
    >
      <div style={{ color: 'var(--outline)', marginBottom: 14 }}>{icon}</div>
      <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>
        {title}
      </div>
      <div
        style={{
          color: 'var(--on-surface-variant)',
          fontSize: 14,
          maxWidth: 320,
          lineHeight: 1.45,
          marginBottom: 18,
        }}
      >
        {message}
      </div>
      <button
        type="button"
        className="btn-outlined"
        data-testid={TestIds.actionRetry}
        onClick={onAction}
      >
        <RefreshCw size={16} />
        <span>{actionLabel}</span>
      </button>
    </div>
  );
}
