import { AlertCircle, ArrowLeft, Globe, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { TestIds } from '../../core/testing/testIds';
import { toSafeExternalUrl } from '../../core/utils/safeUrl';
import type { NewsDetail, NewsItem } from '../../data/models';
import { useNewsStore } from '../../stores/newsStore';

interface NewsDetailPageProps {
  item?: NewsItem;
}

export function NewsDetailPage({ item: itemProp }: NewsDetailPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const newsItems = useNewsStore((s) => s.items);
  const fetchDetail = useNewsStore((s) => s.detail);

  const routeState = location.state as { item?: NewsItem } | null;
  const urlParam = searchParams.get('url') ?? '';

  const item: NewsItem = useMemo(() => {
    if (itemProp) return itemProp;
    if (routeState?.item) return routeState.item;
    const matched = newsItems.find((n) => n.url === urlParam);
    if (matched) return matched;
    return {
      title: 'Berita',
      url: urlParam,
      publishedAt: '',
      summary: '',
      category: '',
      displayName: 'Investor.id',
    };
  }, [itemProp, routeState, newsItems, urlParam]);

  const [detail, setDetail] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!item.url) {
      setLoading(false);
      setError('Detail berita tidak tersedia.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDetail(item.url);
      setDetail(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [fetchDetail, item.url]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const safeCover = toSafeExternalUrl(detail?.cover ?? item.cover);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <header className="app-bar app-bar--with-back">
        <button
          type="button"
          className="icon-btn"
          aria-label="Kembali"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="app-bar-title">Berita</h1>
      </header>

      <article
        style={{
          padding: '8px 16px calc(28px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {safeCover && !imgFailed && (
          <div
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: 18,
              overflow: 'hidden',
              backgroundColor: 'var(--surface-container-highest)',
              marginBottom: 16,
            }}
          >
            <img
              src={safeCover}
              alt={detail?.title ?? item.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        )}

        <h2
          data-testid={TestIds.newsDetailTitle}
          style={{
            margin: 0,
            fontSize: 21,
            fontWeight: 800,
            lineHeight: 1.3,
          }}
        >
          {detail?.title || item.title}
        </h2>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            marginTop: 10,
            fontSize: 12.5,
            color: 'var(--on-surface-variant)',
            flexWrap: 'wrap',
          }}
        >
          <Globe size={15} />
          <span style={{ fontWeight: 600 }}>{item.displayName}</span>
          {detail?.author && (
            <>
              <span>•</span>
              <span>{detail.author}</span>
            </>
          )}
          <span style={{ flex: 1 }} />
          <span style={{ fontSize: 12 }}>
            {detail?.publishedAt || item.publishedAt}
          </span>
        </div>

        <hr className="divider" style={{ margin: '14px 0' }} />

        {loading ? (
          <div
            data-testid={TestIds.newsDetailLoading}
            style={{
              padding: '40px 0',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div className="spinner" />
          </div>
        ) : error ? (
          <div
            data-testid={TestIds.newsDetailError}
            style={{
              padding: 16,
              borderRadius: 14,
              backgroundColor: 'var(--error-container-soft)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={20} style={{ color: 'var(--error)' }} />
              <span style={{ fontWeight: 700, fontSize: 14.5 }}>
                Gagal memuat isi berita
              </span>
            </div>
            {item.summary && (
              <p style={{ margin: '8px 0 0', lineHeight: 1.5, fontSize: 14 }}>
                {item.summary}
              </p>
            )}
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn-outlined"
                data-testid={TestIds.newsDetailRetry}
                onClick={() => void loadDetail()}
              >
                <RefreshCw size={16} />
                <span>Coba lagi</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid={TestIds.newsDetailContent}
            style={{
              fontSize: 15,
              lineHeight: 1.6,
              whiteSpace: 'pre-line',
              userSelect: 'text',
            }}
          >
            {(detail?.content ?? '').trim().length === 0
              ? item.summary
              : detail!.content.trim()}
          </div>
        )}

        {detail?.tags && detail.tags.length > 0 && (
          <div
            style={{
              marginTop: 20,
              fontSize: 12.5,
              color: 'var(--primary)',
              fontWeight: 600,
            }}
          >
            {detail.tags}
          </div>
        )}
      </article>
    </div>
  );
}
