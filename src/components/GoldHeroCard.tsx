import type { CSSProperties, ReactNode } from 'react';

interface GoldHeroCardProps {
  children: ReactNode;
  testId?: string;
  style?: CSSProperties;
}

/** Gold gradient hero card used on the dashboard. */
export function GoldHeroCard({ children, testId, style }: GoldHeroCardProps) {
  return (
    <div className="gold-hero-card" data-testid={testId} style={style}>
      {children}
    </div>
  );
}
