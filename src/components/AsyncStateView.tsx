import { CloudOff, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { TestIds } from '../core/testing/testIds';
import { MessageState } from './MessageState';
import { PullToRefresh } from './PullToRefresh';
import { SkeletonList } from './SkeletonList';

interface AsyncStateViewProps {
  loading: boolean;
  hasData: boolean;
  error?: string | null;
  emptyMessage?: string;
  onRetry: () => void | Promise<void>;
  children: ReactNode;
}

/** Loading / error / empty handling in one place. */
export function AsyncStateView({
  loading,
  hasData,
  error,
  emptyMessage = 'Belum ada data.',
  onRetry,
  children,
}: AsyncStateViewProps) {
  if (loading && !hasData) {
    return (
      <div data-testid={TestIds.stateLoading} style={{ flex: 1 }}>
        <SkeletonList />
      </div>
    );
  }
  if (error && error.length > 0 && !hasData) {
    return (
      <div
        data-testid={TestIds.stateError}
        style={{ flex: 1, display: 'flex' }}
      >
        <MessageState
          icon={<CloudOff size={56} strokeWidth={1.6} />}
          title="Gagal memuat"
          message={error}
          actionLabel="Coba lagi"
          onAction={onRetry}
        />
      </div>
    );
  }
  if (!hasData) {
    return (
      <div
        data-testid={TestIds.stateEmpty}
        style={{ flex: 1, display: 'flex' }}
      >
        <MessageState
          icon={<Inbox size={56} strokeWidth={1.6} />}
          title="Kosong"
          message={emptyMessage}
          actionLabel="Muat ulang"
          onAction={onRetry}
        />
      </div>
    );
  }
  return <PullToRefresh onRefresh={onRetry}>{children}</PullToRefresh>;
}
