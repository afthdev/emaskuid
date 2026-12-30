import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { TestIds } from '../core/testing/testIds';
import { Fmt } from '../core/utils/formatters';
import type { GoldPrice } from '../data/models';

interface PriceLineChartProps {
  history: GoldPrice[];
}

interface Point {
  x: number;
  y: number;
  price: number;
  date: string;
}

/**
 * Monotone cubic interpolation (Fritsch-Carlson) so the curve is smooth
 * without overshooting local extrema (mirrors fl_chart preventCurveOverShooting).
 */
function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  const n = points.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = points[i + 1].x - points[i].x;
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    dy.push(dyi);
    slope.push(dxi === 0 ? 0 : dyi / dxi);
  }

  const tangents = new Array<number>(n).fill(0);
  tangents[0] = slope[0];
  tangents[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slope[i - 1] + slope[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / slope[i];
      const b = tangents[i + 1] / slope[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const t = 3 / h;
        tangents[i] = t * a * slope[i];
        tangents[i + 1] = t * b * slope[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const step = dx[i] / 3;
    const cp1x = points[i].x + step;
    const cp1y = points[i].y + tangents[i] * step;
    const cp2x = points[i + 1].x - step;
    const cp2y = points[i + 1].y - tangents[i + 1] * step;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }
  return d;
}

/** 1:1 interactive gold area-line chart matching VendorDetailPage's fl_chart. */
export function PriceLineChart({ history }: PriceLineChartProps) {
  const gradientId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(460);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) {
        setMeasuredWidth(next);
      }
    };

    updateWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const next = Math.round(entry.contentRect.width);
        if (next > 0) {
          setMeasuredWidth(next);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const data = history.filter((p) => p.sellPrice != null);
  if (data.length < 2) {
    return (
      <div
        data-testid={TestIds.vendorChartEmpty}
        style={{
          height: 210,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--on-surface-variant)',
          fontSize: 13.5,
        }}
      >
        Riwayat belum cukup untuk grafik.
      </div>
    );
  }

  // API returns newest first; chart wants chronological order.
  const ordered = [...data].reverse();
  const values = ordered.map((e) => e.sellPrice as number);
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const pad = Math.max((maxV - minV) * 0.15, maxV * 0.005);
  const minY = minV - pad;
  const maxY = maxV + pad;
  const spanY = Math.max(maxY - minY, 1);

  const width = Math.max(220, measuredWidth);
  const height = 210;
  const padLeft = 64;
  const padRight = 12;
  const padTop = 10;
  const padBottom = 26;
  const plotW = Math.max(40, width - padLeft - padRight);
  const plotH = height - padTop - padBottom;

  const points: Point[] = ordered.map((item, i) => {
    const ratioX = ordered.length === 1 ? 0 : i / (ordered.length - 1);
    const ratioY = ((item.sellPrice as number) - minY) / spanY;
    return {
      x: padLeft + ratioX * plotW,
      y: padTop + (1 - ratioY) * plotH,
      price: item.sellPrice as number,
      date: item.recordedDate,
    };
  });

  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} L ${points[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`;

  const yTicks = [0, 1, 2, 3, 4].map((step) => {
    const val = minY + (spanY * step) / 4;
    const y = padTop + (1 - step / 4) * plotH;
    return { val, y };
  });

  const labelEvery = Math.max(1, Math.floor(ordered.length / 4));
  const xTickIndices: number[] = [];
  for (let i = 0; i < ordered.length; i += labelEvery) {
    xTickIndices.push(i);
  }

  const updateActive = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clamped = Math.max(padLeft, Math.min(padLeft + plotW, relX));
    const idx = Math.round(((clamped - padLeft) / plotW) * (points.length - 1));
    setActiveIdx(Math.max(0, Math.min(points.length - 1, idx)));
  };

  const activePoint = activeIdx !== null ? points[activeIdx] : null;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: 210,
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: '100%',
          height: '100%',
          touchAction: 'pan-y',
          display: 'block',
          overflow: 'hidden',
        }}
        onPointerMove={updateActive}
        onPointerDown={updateActive}
        onPointerLeave={() => setActiveIdx(null)}
        role="img"
        aria-label="Grafik riwayat harga emas"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A227" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {yTicks.map((t, i) => (
          <g key={i}>
            <line
              x1={padLeft}
              y1={t.y}
              x2={width - padRight}
              y2={t.y}
              stroke="var(--outline-variant)"
              strokeOpacity={0.5}
              strokeWidth={1}
            />
            <text
              x={padLeft - 6}
              y={t.y + 3}
              textAnchor="end"
              fill="var(--on-surface-variant)"
              fontSize={10.5}
            >
              {Fmt.rupiahCompact(t.val)}
            </text>
          </g>
        ))}

        {/* X labels */}
        {xTickIndices.map((idx, tickPos) => {
          const p = points[idx];
          const anchor =
            tickPos === 0
              ? 'start'
              : tickPos === xTickIndices.length - 1
                ? 'end'
                : 'middle';
          return (
            <text
              key={idx}
              x={p.x}
              y={height - 6}
              textAnchor={anchor}
              fill="var(--on-surface-variant)"
              fontSize={10.5}
            >
              {Fmt.dateShort(Fmt.parseDate(p.date))}
            </text>
          );
        })}

        {/* Area gradient fill */}
        <path d={areaPath} fill={`url(#${gradientId})`} />

        {/* Gold price curve */}
        <path
          d={linePath}
          fill="none"
          stroke="#C9A227"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Active hover/touch indicator */}
        {activePoint && (
          <g>
            <line
              x1={activePoint.x}
              y1={padTop}
              x2={activePoint.x}
              y2={padTop + plotH}
              stroke="#C9A227"
              strokeDasharray="3 3"
              strokeWidth={1.2}
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r={4.5}
              fill="#C9A227"
              stroke="var(--surface)"
              strokeWidth={2}
            />
          </g>
        )}
      </svg>

      {/* Tooltip */}
      {activePoint && (
        <div
          style={{
            position: 'absolute',
            top: 6,
            left:
              activePoint.x / width > 0.6
                ? 'auto'
                : `${Math.max(14, (activePoint.x / width) * 100)}%`,
            right: activePoint.x / width > 0.6 ? 10 : 'auto',
            padding: '7px 10px',
            borderRadius: 10,
            background: 'var(--inverse-surface)',
            color: 'var(--on-inverse-surface)',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            zIndex: 4,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 12 }}>
            {Fmt.rupiah(activePoint.price)}
          </div>
          <div style={{ fontWeight: 500, fontSize: 11, opacity: 0.8 }}>
            {Fmt.date(Fmt.parseDate(activePoint.date))}
          </div>
        </div>
      )}
    </div>
  );
}
