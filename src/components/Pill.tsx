import type { ReactNode } from 'react';

interface PillProps {
  text: string;
  color?: string;
  background?: string;
  icon?: ReactNode;
}

export function Pill({ text, color, background, icon }: PillProps) {
  const fg = color ?? 'var(--primary)';
  const bg = background ?? 'var(--primary-tint)';
  return (
    <span className="pill" style={{ color: fg, backgroundColor: bg }}>
      {icon}
      <span>{text}</span>
    </span>
  );
}
