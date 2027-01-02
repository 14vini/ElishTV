'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getEra, getFilmArtwork, type Film } from '@/lib/catalog';
import { cn } from '@/lib/utils';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Card artwork with a fade-in once the image finishes loading.
 * - SSR / no-JS: no `data-loaded` attribute, so the image is visible by default.
 * - Client: hidden in a layout effect only when the image is not ready yet, then faded in
 *   on load (covers lazy images below the fold). Images already cached stay visible.
 * - On error, walks through `fallbackSrc` and `finalFallbackSrc` in order (e.g. YouTube
 *   maxres → hqdefault → local catalog photo).
 */
export function CardImage({
  src,
  alt,
  className,
  loading,
  fallbackSrc,
  finalFallbackSrc,
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackSrc?: string;
  finalFallbackSrc?: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState<'true' | 'false' | undefined>(undefined);
  const [attempt, setAttempt] = useState<{ src: string; index: number }>({ src, index: 0 });

  const chain = [src, fallbackSrc, finalFallbackSrc].filter(
    (item, index, list): item is string => Boolean(item) && list.indexOf(item) === index,
  );
  const index = attempt.src === src ? Math.min(attempt.index, Math.max(chain.length - 1, 0)) : 0;
  const currentSrc = chain[index] ?? src;

  useIsomorphicLayoutEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      // Já carregada (cache) ou com erro anterior à hidratação: resolve sem esperar evento.
      if (img.naturalWidth > 0) {
        setLoaded('true');
        return;
      }
      if (index < chain.length - 1) {
        setAttempt({ src, index: index + 1 });
        return;
      }
      setLoaded('true');
      return;
    }
    setLoaded('false');
  }, [currentSrc, index, chain.length, src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={currentSrc}
      alt={alt}
      loading={loading}
      draggable={false}
      data-loaded={loaded}
      onLoad={() => setLoaded('true')}
      onError={() => {
        if (index < chain.length - 1) {
          setAttempt({ src, index: index + 1 });
        } else {
          setLoaded('true');
        }
      }}
      className={cn('atv-card-media', className)}
    />
  );
}

export default function MediaCard({
  film,
  meta,
  rank,
  showProgress = false,
  showBadges = false,
  stacked = false,
  className,
}: {
  film: Film;
  meta?: string;
  /** Posição no ranking: exibe o número grande vazado ao lado da capa (estilo Top 10). */
  rank?: number;
  showProgress?: boolean;
  /** Exibe selos de qualidade (4K, Dolby...) na capa e era/ano/duração nos metadados. */
  showBadges?: boolean;
  /** Exibe duas camadas decorativas atrás da miniatura, como uma pilha de cards (usado em /eras). */
  stacked?: boolean;
  className?: string;
}) {
  const label = meta ?? `${film.type} · ${film.year} · ${film.duration}`;
  const progress = showProgress && film.progress !== undefined ? film.progress : null;
  const artwork = getFilmArtwork(film);
  const era = getEra(film.eraId);
  const ranked = rank !== undefined;

  return (
    <Link
      href={`/films/${film.slug}`}
      className={cn(
        'group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      {/* Wrapper: em modo stacked reserva espaço abaixo para as camadas da pilha (sem layout shift). */}
      <div
        className={cn(
          'relative',
          stacked && 'pb-4',
          ranked && 'pl-[3.6rem] sm:pl-[4.2rem]',
        )}
      >
        {ranked ? (
          <span
            aria-hidden="true"
            data-rank={rank}
            data-double={rank >= 10 ? 'true' : undefined}
            style={
              {
                '--rank-stroke': `color-mix(in srgb, ${era?.color ?? 'var(--accent)'} 62%, var(--on-surface))`,
              } as React.CSSProperties
            }
            className="atv-rank-number pointer-events-none absolute bottom-0 left-0 z-0 select-none"
          >
            {rank}
          </span>
        ) : null}
        {stacked ? (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 aspect-video translate-x-2 translate-y-3 scale-x-[0.94] rounded-md border border-outline-variant/35 bg-surface-container-high/65 shadow-[0_14px_28px_-22px_rgba(0,0,0,0.6)] motion-safe:transition-[translate,rotate] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-3 motion-safe:group-hover:translate-y-[13px] motion-safe:group-hover:rotate-[1.25deg] motion-safe:group-focus-visible:translate-x-3 motion-safe:group-focus-visible:translate-y-[13px] motion-safe:group-focus-visible:rotate-[1.25deg]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5] aspect-video translate-x-1 translate-y-1.5 scale-x-[0.97] rounded-md border border-outline-variant/40 bg-surface-container-high/85 shadow-[0_10px_22px_-20px_rgba(0,0,0,0.55)] motion-safe:transition-[translate,rotate] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:translate-x-2 motion-safe:group-hover:translate-y-[7px] motion-safe:group-hover:-rotate-[1.25deg] motion-safe:group-focus-visible:translate-x-2 motion-safe:group-focus-visible:translate-y-[7px] motion-safe:group-focus-visible:-rotate-[1.25deg]"
            />
          </>
        ) : null}
        <div
          className={cn(
            'atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container',
            'z-10',
          )}
        >
          <CardImage
            src={artwork.src}
            fallbackSrc={artwork.fallbackSrc}
            finalFallbackSrc={film.image}
            alt={film.imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
          {showBadges ? (
            <div className="pointer-events-none absolute top-2 left-2 z-[2] flex flex-wrap gap-1">
              {film.formats.slice(0, 2).map((format) => (
                <span
                  key={format}
                  className="rounded-sm border border-white/10 bg-media/80 px-1.5 py-0.5 font-label text-label-sm leading-none text-on-media backdrop-blur-sm"
                >
                  {format}
                </span>
              ))}
            </div>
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
      </div>
      <div
        className={cn(
          'flex flex-col gap-gutter-xs',
          ranked
            ? 'pr-gutter-xs pl-[calc(3.6rem+4px)] sm:pl-[calc(4.2rem+4px)]'
            : 'px-gutter-xs',
        )}
      >
        <h3 className="line-clamp-1 font-title text-title-md text-on-surface">
          {ranked ? <span className="sr-only">Top {rank}: </span> : null}
          {film.title}
        </h3>
        {showBadges ? (
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-label text-label-md text-on-surface-variant tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{
                  backgroundColor: era?.color ?? 'var(--accent)',
                  boxShadow: `0 0 10px color-mix(in srgb, ${era?.color ?? 'var(--accent)'} 65%, transparent)`,
                }}
              />
              {era?.numeral ?? film.eraId}
            </span>
            <span aria-hidden="true">·</span>
            <span>{film.year}</span>
            {progress === null ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{film.duration}</span>
              </>
            ) : null}
          </p>
        ) : (
          <p className="font-label text-label-md text-on-surface-variant tabular-nums">
            {progress !== null && film.remaining ? `${film.remaining} · ${label}` : label}
          </p>
        )}
      </div>
    </Link>
  );
}
