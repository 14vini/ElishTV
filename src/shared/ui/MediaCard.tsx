'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Film } from '@/lib/catalog';
import { cn } from '@/lib/utils';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Card artwork with a fade-in once the image finishes loading.
 * - SSR / no-JS: no `data-loaded` attribute, so the image is visible by default.
 * - Client: hidden in a layout effect only when the image is not ready yet, then faded in
 *   on load (covers lazy images below the fold). Images already cached stay visible.
 */
export function CardImage({
  src,
  alt,
  className,
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState<'true' | 'false' | undefined>(undefined);

  useIsomorphicLayoutEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) return;
    setLoaded('false');
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      draggable={false}
      data-loaded={loaded}
      onLoad={() => setLoaded('true')}
      onError={() => setLoaded('true')}
      className={cn('atv-card-media', className)}
    />
  );
}

export default function MediaCard({
  film,
  meta,
  rank,
  showProgress = false,
  className,
}: {
  film: Film;
  meta?: string;
  rank?: number;
  showProgress?: boolean;
  className?: string;
}) {
  const label = meta ?? `${film.type} · ${film.year} · ${film.duration}`;
  const progress = showProgress && film.progress !== undefined ? film.progress : null;

  return (
    <Link
      href={`/films/${film.slug}`}
      className={cn(
        'group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
        <CardImage src={film.image} alt={film.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
        <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        {rank !== undefined ? (
          <span
            aria-hidden="true"
            className="absolute bottom-gutter-xs left-gutter-md font-display text-display-lg leading-none text-on-media tabular-nums drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]"
          >
            {rank}
          </span>
        ) : null}
        {progress !== null ? (
          <div
            role="progressbar"
            aria-label="Progresso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="absolute inset-x-0 bottom-0 h-1 bg-white/20"
          >
            <div className="h-full bg-accent" style={{ width: `${progress * 100}%` }} />
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-gutter-xs px-gutter-xs">
        <h3 className="line-clamp-1 font-title text-title-md text-on-surface">{film.title}</h3>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums">
          {progress !== null && film.remaining ? `${film.remaining} · ${label}` : label}
        </p>
      </div>
    </Link>
  );
}
