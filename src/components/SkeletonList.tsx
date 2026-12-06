interface SkeletonListProps {
  itemCount?: number;
}

/** Shimmering placeholder rows shown while data loads. */
export function SkeletonList({ itemCount = 7 }: SkeletonListProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: 16,
      }}
      aria-busy="true"
      aria-label="Memuat data"
    >
      {Array.from({ length: itemCount }).map((_, idx) => (
        <div key={idx} className="skeleton-row" />
      ))}
    </div>
  );
}
