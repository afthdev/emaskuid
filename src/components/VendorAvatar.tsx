import { useState } from 'react';
import { toSafeExternalUrl } from '../core/utils/safeUrl';

interface VendorAvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: number;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((e) => e.length > 0);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0].slice(0, 1) + parts[1].slice(0, 1)).toUpperCase();
}

/** Toko logo/initial tile. */
export function VendorAvatar({ name, imageUrl, size = 44 }: VendorAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeSrc = toSafeExternalUrl(imageUrl);
  const showImage = safeSrc !== null && !imgFailed;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: 'var(--primary-container)',
        color: 'var(--on-primary-container)',
        overflow: 'hidden',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: size * 0.36,
        userSelect: 'none',
      }}
    >
      {showImage ? (
        <img
          src={safeSrc}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
