import type { ReactNode } from 'react';
import { PriceText } from './PriceText';

interface StatTileProps {
  label: string;
  value: string;
  valueColor?: string;
  icon?: ReactNode;
  dense?: boolean;
  sensitive?: boolean;
  testId?: string;
}

/** One labelled metric. */
export function StatTile({
  label,
  value,
  valueColor,
  icon,
  dense = false,
  sensitive = false,
  testId,
}: StatTileProps) {
  return (
    <div
      data-testid={testId}
      style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          color: 'var(--on-surface-variant)',
          fontSize: dense ? 11 : 12.5,
          fontWeight: 600,
        }}
      >
        {icon && (
          <span
            style={{
              display: 'inline-flex',
              flexShrink: 0,
              color: 'var(--on-surface-variant)',
            }}
          >
            {icon}
          </span>
        )}
        <span className="clamp-1">{label}</span>
      </div>
      <div style={{ marginTop: 4 }}>
        <PriceText
          value={value}
          sensitive={sensitive}
          color={valueColor ?? 'var(--on-surface)'}
          style={{
            fontSize: dense ? 'clamp(12px, 3.3vw, 14.5px)' : 17,
            fontWeight: 800,
          }}
        />
      </div>
    </div>
  );
}
