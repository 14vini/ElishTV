'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, GripHorizontal, Play } from 'lucide-react';
import { getEraTitleClass } from '@/lib/era-brand';
import type { MusicVideoCard } from '@/lib/music-videos';
import { cn, hexToRgba } from '@/lib/utils';
import ThumbnailImg from './ThumbnailImg';

export interface ClipDrawerGroup {
  id: string;
  title: string;
  kicker: string;
  accent: string;
  eraId?: string;
  videos: MusicVideoCard[];
}

function countLabel(count: number): string {
  return `${count} ${count === 1 ? 'clipe' : 'clipes'}`;
}

function ClipCard({
  video,
  selected,
  onSelect,
}: {
  video: MusicVideoCard;
  selected: boolean;
  onSelect: (slug: string) => void;
}) {
  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);

  function handlePointerMove(event: ReactPointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 9).toFixed(2)),
      ry: Number((px * 11).toFixed(2)),
    });
  }

  const frameVars = {
    '--rx': tilt ? `${tilt.rx}deg` : undefined,
    '--ry': tilt ? `${tilt.ry}deg` : undefined,
  } as CSSProperties;

  return (
    <Link
      href={`/films/${video.slug}#player`}
      aria-label={`Abrir ${video.title} no player (${video.year}, ${video.albumTitle})`}
      aria-current={selected ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') onSelect(video.slug);
      }}
      onFocus={() => onSelect(video.slug)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt(null)}
      onBlur={() => setTilt(null)}
      className="group/card block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div
        style={{
          ...frameVars,
          boxShadow: selected
            ? `0 0 0 2px ${video.accent}, 0 0 0 5px ${hexToRgba(video.accent, 0.22)}, 0 20px 44px -16px ${hexToRgba(video.accent, 0.65)}`
            : undefined,
        }}
        className={cn(
          'relative aspect-video w-full overflow-hidden rounded-xl border border-outline-variant/25 bg-surface-container',
          'transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform [transform-style:preserve-3d]',
          '[transform:perspective(900px)_rotateX(var(--rx,3deg))_rotateY(var(--ry,-4deg))_translateZ(var(--tz,0px))_scale(var(--sc,1))]',
          'group-hover/card:[--tz:16px] group-hover/card:[--sc:1.035] group-focus-visible/card:[--tz:16px] group-focus-visible/card:[--sc:1.035]',
          'group-hover/card:shadow-[var(--card-hover-shadow)]',
          'motion-reduce:transition-none motion-reduce:group-hover/card:[--tz:0px] motion-reduce:group-hover/card:[--sc:1] motion-reduce:group-focus-visible/card:[--tz:0px] motion-reduce:group-focus-visible/card:[--sc:1]',
          selected && 'border-transparent',
        )}
      >
        <ThumbnailImg
          src={video.thumbnail}
          fallbackSrc={video.fallbackThumbnail}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/card:scale-[1.06] motion-safe:group-focus-visible/card:scale-[1.06] motion-reduce:transition-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-media/75 via-media/5 to-media/20"
        />
        {/* Brilho que varre o card no hover/focus */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(115deg,transparent_36%,rgba(255,255,255,0.3)_50%,transparent_64%)] opacity-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:translate-x-full group-hover/card:opacity-100 group-focus-visible/card:translate-x-full group-focus-visible/card:opacity-100 motion-reduce:hidden"
        />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-visible/card:opacity-100 motion-reduce:hidden"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-media/70 text-on-media shadow-[0_10px_26px_-8px_rgba(0,0,0,0.75)] ring-1 ring-white/25 backdrop-blur-sm">
            <Play className="size-4 translate-x-0.5" fill="currentColor" />
          </span>
        </span>

        {selected ? (
          <span
            className="pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-label text-[10px] leading-4 font-semibold tracking-[0.06em] text-media uppercase shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)]"
            style={{ backgroundColor: video.accent }}
          >
            <Play className="size-2.5" fill="currentColor" aria-hidden="true" />
            No palco
          </span>
        ) : null}

        <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media backdrop-blur-sm tabular-nums">
          {video.year}
        </span>
        {video.duration ? (
          <span className="pointer-events-none absolute right-2 bottom-2 rounded-md bg-media/80 px-1.5 py-0.5 font-label text-label-sm text-on-media backdrop-blur-sm tabular-nums">
            {video.duration}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-0.5 px-0.5 pt-2">
        <h3 className="line-clamp-2 font-title text-title-md text-on-surface transition-colors duration-state-change group-hover/card:text-on-surface">
          {video.title}
        </h3>
        <p className="line-clamp-1 font-label text-label-md text-on-surface-variant tabular-nums">
          {video.year} · {video.albumTitle}
        </p>
      </div>
    </Link>
  );
}

/**
 * Gaveta física de clipes: puxador + bandeja com bevel, elevação 3D no hover
 * (desktop) e fileira horizontal com scroll/swipe. O conteúdo fica sempre visível.
 */
export default function ClipDrawer({
  group,
  selectedSlug,
  onSelect,
}: {
  group: ClipDrawerGroup;
  selectedSlug: string;
  onSelect: (slug: string) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const headingId = `clip-drawer-${group.id}`;
  const eraTitleClass = group.eraId ? getEraTitleClass(group.eraId) : '';
  const accentVars = { '--era-accent': group.accent } as CSSProperties;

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
  }, [group.videos.length]);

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

  return (
    <section
      aria-labelledby={headingId}
      className="group/drawer relative [perspective:1400px]"
      style={accentVars}
    >
      <div
        className={cn(
          'relative rounded-[22px] border border-outline-variant/25 p-2.5 [transform-style:preserve-3d] sm:p-3.5',
          'bg-gradient-to-b from-surface-container/95 via-surface-container/85 to-surface-container-low/95',
          'shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]',
          'transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
          'hover:border-outline-variant/45 hover:shadow-[0_34px_72px_-28px_rgba(0,0,0,0.75),0_0_46px_-18px_var(--era-accent)]',
          'hover:[transform:translate3d(0,-6px,22px)_rotateX(1.2deg)]',
          'motion-reduce:transition-none motion-reduce:hover:[transform:none]',
        )}
      >
        {/* Bevel superior da bandeja */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        <header className="flex items-center justify-between gap-3 px-1 pt-0.5 pb-1 sm:px-2">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            {/* Puxador da gaveta */}
            <span
              aria-hidden="true"
              className="hidden h-9 w-12 shrink-0 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-highest/70 text-on-surface-variant shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_6px_14px_-8px_rgba(0,0,0,0.5)] sm:inline-flex"
            >
              <GripHorizontal className="size-4" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="flex items-center gap-1.5 font-label text-label-sm tracking-[0.14em] text-on-surface-variant uppercase">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: group.accent }}
                />
                <span className="truncate">{group.kicker}</span>
              </span>
              <h2
                id={headingId}
                className={cn(
                  'text-balance text-[clamp(1.3rem,2.3vw,1.8rem)] leading-[1.06]',
                  eraTitleClass || 'font-headline font-semibold text-on-surface',
                )}
              >
                {group.title}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="font-label text-label-md whitespace-nowrap text-on-surface-variant tabular-nums">
              {countLabel(group.videos.length)}
            </span>
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                aria-label={`Rolar ${group.title} para a esquerda`}
                title="Rolar para a esquerda"
                disabled={!edges.prev}
                onClick={() => scrollByCard(-1)}
                className="inline-flex size-9 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-high/80 text-on-surface transition-[opacity,background-color,transform] duration-200 hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Rolar ${group.title} para a direita`}
                title="Rolar para a direita"
                disabled={!edges.next}
                onClick={() => scrollByCard(1)}
                className="inline-flex size-9 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-high/80 text-on-surface transition-[opacity,background-color,transform] duration-200 hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <div
          ref={trackRef}
          role="group"
          aria-label={`Clipes da gaveta ${group.title}`}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth px-1 pt-4 pb-5 sm:gap-4"
        >
          {group.videos.map((video, index) => (
            <div
              key={video.slug}
              className={cn(
                'w-[204px] shrink-0 snap-start transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[228px] lg:w-[244px]',
                'group-hover/drawer:[transform:translate3d(0,-5px,0)_rotate(var(--fan-angle))]',
                'motion-reduce:transition-none motion-reduce:group-hover/drawer:[transform:none]',
              )}
              style={
                {
                  '--fan-angle': index % 2 === 0 ? '-1.1deg' : '1.1deg',
                  transitionDelay: `${Math.min(index, 9) * 18}ms`,
                } as CSSProperties
              }
            >
              <ClipCard video={video} selected={selectedSlug === video.slug} onSelect={onSelect} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
