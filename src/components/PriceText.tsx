import type { CSSProperties } from 'react';
import { usePrivacyStore } from '../stores/privacyStore';

export const MASKED_PRICE = '••••••';

interface PriceTextProps {
  value: string;
  sensitive?: boolean;
  align?: 'left' | 'right' | 'center';
  color?: string;
  style?: CSSProperties;
  testId?: string;
}

/**
 * A price that never wraps.
 * When `sensitive` is true it is masked while the privacy toggle is on.
 */
export function PriceText({
  value,
  sensitive = false,
  align = 'left',
  color,
  style,
  testId,
}: PriceTextProps) {
  const hidden = usePrivacyStore((s) => s.hidden);
  const text = sensitive && hidden ? MASKED_PRICE : value;

  return (
    <span
      className="price-text"
      data-testid={testId}
      style={{
        fontWeight: 800,
        fontSize: 15,
        textAlign: align,
        color,
        ...style,
      }}
    >
      {text}
    </span>
  );
}
