'use client';

import { useEffect, useState } from 'react';

/**
 * Arte 16:9 com fallback (YouTube maxres → hqdefault → imagem local do catálogo).
 */
export default function ArtworkImage({
  src,
  fallbackSrc,
  alt,
  className,
  loading = 'lazy',
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      draggable={false}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) setCurrentSrc(fallbackSrc);
      }}
      className={className}
    />
  );
}
