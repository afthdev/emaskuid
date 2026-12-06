import { FileText, Globe, ImageOff } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AsyncStateView, Pill } from '../../components';
import { TestIds } from '../../core/testing/testIds';
import { toSafeExternalUrl } from '../../core/utils/safeUrl';
import type { NewsItem } from '../../data/models';
import { useNewsStore } from '../../stores/newsStore';
import { useSnackbarStore } from '../../stores/snackbarStore';

export function NewsPage() {
  const navigate = useNavigate();

  const items = useNewsStore((s) => s.items);
  const loading = useNewsStore((s) => s.loading);
  const error = useNewsStore((s) => s.error);
  const loadNews = useNewsStore((s) => s.load);
  const showSnackbar = useSnackbarStore((s) => s.show);

  const openInBrowser = (url: string) => {
    const safeUrl = toSafeExternalUrl(url);
    if (!safeUrl) {
      showSnackbar('Gagal', 'Tautan berita tidak valid.');
      return;
    }
    const win = window.open(safeUrl, '_blank', 'noopener,noreferrer');
    if (!win) {
      showSnackbar('Gagal', 'Tidak bisa membuka browser.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar">
        <h1 className="app-bar-title">Berita Emas</h1>
      </header>

      <AsyncStateView
        loading={loading}
        hasData={items.length > 0}
        error={error}
        emptyMessage="Belum ada berita."
        onRetry={loadNews}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            padding: '8px 16px 24px',
          }}
        >
          {items.map((item) => (
            <NewsCard
              key={item.url}
              item={item}
              onOpenExternal={() => openInBrowser(item.url)}
              onOpenSummary={() =>
                navigate(
                  `/news/detail?url=${encodeURIComponent(item.url)}`,
                  { state: { item } },
                )
              }
            />
          ))}
        </div>
      </AsyncStateView>
    </div>
  );
}

function NewsCard({
  item,
  onOpenExternal,
  onOpenSummary,
}: {
  item: NewsItem;
  onOpenExternal: () => void;
  onOpenSummary: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeCover = toSafeExternalUrl(item.cover);

  return (
    <article
      data-testid={TestIds.newsItem(item.url)}
      className="card card--interactive"
      role="button"
      tabIndex={0}
      onClick={onOpenExternal}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenExternal();
        }
      }}
      style={{ overflow: 'hidden' }}
    >
      {safeCover && (
        <div
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            backgroundColor: 'var(--surface-container-highest)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {imgFailed ? (
            <ImageOff size={28} style={{ color: 'var(--outline)' }} />
          ) : (
            <img
              src={safeCover}
              alt={item.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
        </div>
      )}

      <div style={{ padding: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Pill text={item.category || 'Berita'} />
          <span style={{ fontSize: 11.5, color: 'var(--on-surface-variant)' }}>
            {item.publishedAt}
          </span>
        </div>

        <h3
          className="clamp-3"
          style={{
            margin: '8px 0 0',
            fontWeight: 800,
            fontSize: 15,
            lineHeight: 1.3,
          }}
        >
          {item.title}
        </h3>

        {item.summary.length > 0 && (
          <p
            className="clamp-2"
            style={{
              margin: '6px 0 0',
              fontSize: 12.5,
              color: 'var(--on-surface-variant)',
              lineHeight: 1.4,
            }}
          >
            {item.summary}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            marginTop: 10,
          }}
        >
          <Globe size={14} style={{ flexShrink: 0 }} />
          <span
            className="clamp-1"
            style={{ flex: 1, fontSize: 12, fontWeight: 600 }}
          >
            {item.displayName}
          </span>
          <button
            type="button"
            className="btn-text"
            data-testid={TestIds.newsSummaryButton(item.url)}
            onClick={(e) => {
              e.stopPropagation();
              onOpenSummary();
            }}
            style={{ padding: '4px 8px', fontSize: 12 }}
          >
            <FileText size={15} />
            <span>Ringkasan</span>
          </button>
        </div>
      </div>
    </article>
  );
}
