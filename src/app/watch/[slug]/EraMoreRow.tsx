'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { cn, hexToRgba } from '@/lib/utils';
import ArtworkImage from './ArtworkImage';

export interface EraMoreItem {
  slug: string;
  title: string;
  year: number;
  duration: string;
  type: string;
  thumbnail: string;
  fallbackThumbnail?: string;
}

/**
 * Fileira compacta "Mais da era" em formato de gaveta 3D: cards 16:9 com arte real,
 * tilt no hover/focus, brilho e scroll horizontal com setas.
 */
export default function EraMoreRow({
  items,
  accent,
}: {
  items: EraMoreItem[];
  accent: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    let cancelled = false;

    const measure = () => {
      frame = 0;
      if (cancelled) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      const prev = track.scrollLeft > 4;
      const next = maxScroll > 4 && track.scrollLeft < maxScroll - 4;
      setEdges((current) => (current.prev === prev && current.next === next ? current : { prev, next }));
    };
    const schedule = () => {
      if (frame || cancelled) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    track.addEventListener('scroll', schedule, { passive: true });
    track.addEventListener('load', schedule, true);
    window.addEventListener('resize', schedule);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : undefined;
    observer?.observe(track);
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      track.removeEventListener('scroll', schedule);
      track.removeEventListener('load', schedule, true);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
    };
  }, [items.length]);

  if (items.length === 0) return null;

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !(card instanceof HTMLElement)) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduce ? 'auto' : 'smooth',
    });
  }

  const accentVars = {
    '--era-accent': accent,
    '--era-glow': hexToRgba(accent, 0.5),
  } as CSSProperties;

  return (
    <section aria-labelledby="heading-more-era" className="flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h2 id="heading-more-era" className="font-headline text-headline-md text-on-surface">
            Mais da era
          </h2>
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            {items.length} {items.length === 1 ? 'título' : 'títulos'}
          </span>
        </div>
        <div className="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            aria-label="Rolar mais da era para a esquerda"
            disabled={!edges.prev}
            onClick={() => scrollByCard(-1)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-high/80 text-on-surface transition-[opacity,background-color,transform] duration-200 hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Rolar mais da era para a direita"
            disabled={!edges.next}
            onClick={() => scrollByCard(1)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-high/80 text-on-surface transition-[opacity,background-color,transform] duration-200 hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="group/drawer relative rounded-2xl border border-outline-variant/25 bg-gradient-to-b from-surface-container/90 to-surface-container-low/90 p-2.5 [perspective:1200px] sm:p-3"
        style={accentVars}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />
        <div
          ref={trackRef}
          role="group"
          aria-label="Mais da era"
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth px-1 pt-3 pb-4"
        >
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/watch/${item.slug}`}
              aria-label={`Abrir ${item.title} no player (${item.year}, ${item.type})`}
              className="group/card block w-[186px] shrink-0 snap-start rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-[212px]"
            >
              <div
                className={cn(
                  'relative aspect-video w-full overflow-hidden rounded-xl border border-outline-variant/25 bg-surface-container',
                  'transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform [transform-style:preserve-3d]',
                  'motion-safe:group-hover/card:[transform:perspective(900px)_rotateX(4deg)_rotateY(-5deg)_translateZ(14px)_scale(1.03)]',
                  'motion-safe:group-hover/card:shadow-[var(--card-hover-shadow)]',
                  'motion-safe:group-focus-visible/card:[transform:perspective(900px)_rotateX(3deg)_rotateY(-4deg)_translateZ(12px)_scale(1.025)]',
                  'motion-reduce:transition-none',
                )}
              >
                <ArtworkImage
                  src={item.thumbnail}
                  fallbackSrc={item.fallbackThumbnail}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/card:scale-[1.06] motion-reduce:transition-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-media/80 via-media/10 to-media/15"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(115deg,transparent_36%,rgba(255,255,255,0.26)_50%,transparent_64%)] opacity-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:translate-x-full group-hover/card:opacity-100 group-focus-visible/card:translate-x-full group-focus-visible/card:opacity-100 motion-reduce:hidden"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-visible/card:opacity-100 motion-reduce:hidden"
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-media/70 text-on-media shadow-[0_10px_24px_-8px_rgba(0,0,0,0.75)] ring-1 ring-white/25 backdrop-blur-sm">
                    <Play className="size-3.5 translate-x-0.5" fill="currentColor" />
                  </span>
                </span>
                {item.duration ? (
                  <span className="pointer-events-none absolute right-2 bottom-2 rounded-md bg-media/80 px-1.5 py-0.5 font-label text-label-sm text-on-media backdrop-blur-sm tabular-nums">
                    {item.duration}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col gap-0.5 px-0.5 pt-2">
                <h3 className="line-clamp-1 font-title text-title-md text-on-surface">{item.title}</h3>
                <p className="line-clamp-1 font-label text-label-md text-on-surface-variant tabular-nums">
                  {item.year} · {item.type}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
