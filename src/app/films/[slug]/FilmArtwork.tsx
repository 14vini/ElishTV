'use client';

import { useEffect, useState } from 'react';

/**
 * Arte de fundo do filme com fallback em cascata:
 * maxresdefault do YouTube → hqdefault → imagem local do catálogo.
 */
export default function FilmArtwork({
  src,
  fallbackSrc,
  finalFallback,
  alt,
}: {
  src: string;
  fallbackSrc?: string;
  finalFallback: string;
  alt: string;
}) {
  const [current, setCurrent] = useState(src);

  useEffect(() => {
    setCurrent(src);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      onError={() => {
        setCurrent((value) => {
          if (fallbackSrc && value !== fallbackSrc) return fallbackSrc;
          if (value !== finalFallback) return finalFallback;
          return value;
        });
      }}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
