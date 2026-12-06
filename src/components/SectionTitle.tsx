import type { ReactNode } from 'react';

interface SectionTitleProps {
  title: string;
  action?: ReactNode;
}

export function SectionTitle({ title, action }: SectionTitleProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '20px 16px 10px',
      }}
    >
      <h2
        style={{
          flex: 1,
          margin: 0,
          fontSize: 17,
          fontWeight: 800,
        }}
      >
        {title}
      </h2>
      {action}
    </div>
  );
}
