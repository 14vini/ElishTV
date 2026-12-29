'use client';

import { useEffect, useState } from 'react';

/**
 * Miniatura 16:9 com fallback em cascata (YouTube maxres → hqdefault, ou imagem local).
 * Mantém o `src` atual até a imagem de fallback também falhar, sem quebrar o layout.
 */
export default function ThumbnailImg({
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
