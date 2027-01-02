'use client';

import { Fragment, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Disc3,
  ExternalLink,
  Music2,
  Play,
} from 'lucide-react';
import { getEraAccent } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { formatDatePt } from '@/lib/format';
import { useEraAccent } from '@/shared/ui/EraSurface';
import { cn } from '@/lib/utils';
import type { Album, Track } from '@/lib/discography';
import SongActions from './SongActions';
import styles from './music.module.css';

const albumPlatformButton =
  'inline-flex min-h-10 items-center gap-2 rounded-full px-4 font-label text-label-lg transition-[opacity,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

function sideFor(index: number, total: number): 'Lado A' | 'Lado B' {
  return index < Math.ceil(total / 2) ? 'Lado A' : 'Lado B';
}

function TrackRow({
  track,
  index,
  active,
  onActivate,
}: {
  track: Track;
  index: number;
  active: boolean;
  onActivate: () => void;
}) {
  const number = String(index + 1).padStart(2, '0');
  const hasClip = Boolean(track.youtubeSlug);
  const numberClass =
    'relative flex size-7 shrink-0 items-center justify-center rounded-full font-label text-label-md tabular-nums transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  const indicator = active ? (
    <span className={cn(styles.eq, 'flex h-3.5 items-end gap-[2px]')} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  ) : (
    <>
      <span className="transition-opacity duration-200 group-hover/track:opacity-0">{number}</span>
      <Play
        className="absolute size-3 fill-current opacity-0 transition-opacity duration-200 group-hover/track:opacity-100"
        aria-hidden="true"
      />
    </>
  );

  return (
    <li
      onMouseEnter={onActivate}
      onFocus={onActivate}
      className={cn(
        'group/track relative flex flex-col gap-2 px-3 py-2 transition-[background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4',
        active ? 'bg-surface-container-high/70' : 'hover:bg-surface-container-high/45',
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-0 w-[3px] rounded-r-full"
          style={{ backgroundColor: 'var(--era-accent, var(--accent))' }}
        />
      ) : null}
      <div className="flex min-w-0 items-center gap-2.5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/track:translate-x-0.5">
        {hasClip ? (
          <Link
            href={`/films/${track.youtubeSlug}#player`}
            aria-label={`Assistir ao clipe de ${track.title}`}
            className={cn(numberClass, active ? 'bg-primary/15 text-primary' : 'text-on-surface-variant hover:bg-primary/15 hover:text-on-surface')}
          >
            {indicator}
          </Link>
        ) : (
          <a
            href={track.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ouvir ${track.title} no YouTube`}
            className={cn(numberClass, active ? 'bg-primary/15 text-primary' : 'text-on-surface-variant hover:bg-primary/15 hover:text-on-surface')}
          >
            {indicator}
          </a>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="min-w-0 break-words font-title text-title-md text-on-surface">
              {track.title}
            </span>
            {hasClip ? (
              <span
                className="rounded-full px-2 py-0.5 font-label text-label-sm text-[10px] uppercase tracking-[0.08em]"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--era-accent, var(--accent)) 16%, transparent)',
                  color: 'color-mix(in srgb, var(--era-accent, var(--accent)) 55%, var(--on-surface))',
                }}
              >
                Clipe
              </span>
            ) : null}
            {track.duration ? (
              <span className="font-label text-label-md text-on-surface-variant tabular-nums sm:hidden">
                {track.duration}
              </span>
            ) : null}
          </span>
        </span>
        {track.duration ? (
          <span className="hidden shrink-0 font-label text-label-md text-on-surface-variant tabular-nums sm:inline">
            {track.duration}
          </span>
        ) : null}
      </div>
      <SongActions item={track} className="pl-9 sm:pl-0" />
    </li>
  );
}

function Tonearm() {
  return (
    <svg
      viewBox="0 0 130 210"
      aria-hidden="true"
      className={cn(styles.tonearm, 'pointer-events-none absolute top-[1%] right-[-1%] h-[48%] w-auto drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]')}
    >
      <circle cx="98" cy="24" r="15" fill="#1c2027" stroke="rgba(224,226,237,0.38)" strokeWidth="2" />
      <circle cx="98" cy="24" r="5" fill="#aac7ff" />
      <path
        d="M98 39 L84 150 L67 172"
        fill="none"
        stroke="rgba(224,226,237,0.86)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="52"
        y="160"
        width="24"
        height="30"
        rx="5"
        transform="rotate(-24 64 175)"
        fill="rgba(224,226,237,0.92)"
      />
    </svg>
  );
}

export default function AlbumsPanel({ albums }: { albums: Album[] }) {
  const [selectedSlug, setSelectedSlug] = useState(albums[0]?.slug ?? '');
  const [activeIndex, setActiveIndex] = useState(() => {
    const firstClip = albums[0]?.tracks.findIndex((track) => Boolean(track.youtubeSlug)) ?? -1;
    return firstClip > 0 ? firstClip : 0;
  });
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRef = useRef<HTMLElement>(null);

  const selected = albums.find((album) => album.slug === selectedSlug) ?? albums[0];
  // Fundo da página acompanha a cor da era do álbum selecionado.
  useEraAccent(selected ? getEraAccent(selected.eraId) : undefined);
  if (!selected) return null;

  const accent = getEraAccent(selected.eraId);
  const clipTotal = selected.tracks.filter((track) => Boolean(track.youtubeSlug)).length;
  const totalTracks = selected.tracks.length;
  const safeActiveIndex = Math.min(Math.max(activeIndex, 0), Math.max(totalTracks - 1, 0));
  const activeTrack = selected.tracks[safeActiveIndex] ?? selected.tracks[0];
  const sideBStart = Math.ceil(totalTracks / 2);
  const progress = totalTracks > 0 ? ((safeActiveIndex + 1) / totalTracks) * 100 : 0;
  const activeHref = activeTrack?.youtubeSlug ? `/films/${activeTrack.youtubeSlug}#player` : activeTrack?.youtubeUrl ?? '#';
  const activeExternal = !activeTrack?.youtubeSlug;
  const activeActionLabel = activeTrack?.youtubeSlug
    ? `Assistir ao clipe de ${activeTrack.title}`
    : `Ouvir ${activeTrack?.title ?? ''} no YouTube`;

  function selectAlbum(index: number, moveFocus = false, ensurePanelVisible = false) {
    const album = albums[index];
    if (!album) return;
    setSelectedSlug(album.slug);
    const firstClip = album.tracks.findIndex((track) => Boolean(track.youtubeSlug));
    setActiveIndex(firstClip >= 0 ? firstClip : 0);
    if (moveFocus) cardRefs.current[index]?.focus();
    if (ensurePanelVisible) {
      window.requestAnimationFrame(() => {
        const panel = panelRef.current;
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        const needsScroll = rect.top < 72 || rect.top > window.innerHeight - 160;
        if (!needsScroll) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    }
  }

  function stepTrack(direction: 1 | -1) {
    if (totalTracks === 0) return;
    setActiveIndex((current) => (current + direction + totalTracks) % totalTracks);
  }

  function handleCardKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const { key } = event;
    if (
      key !== 'ArrowRight' &&
      key !== 'ArrowLeft' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowUp' &&
      key !== 'Home' &&
      key !== 'End'
    ) {
      return;
    }
    event.preventDefault();
    let next = index;
    if (key === 'ArrowRight' || key === 'ArrowDown') next = (index + 1) % albums.length;
    else if (key === 'ArrowLeft' || key === 'ArrowUp') next = (index - 1 + albums.length) % albums.length;
    else if (key === 'Home') next = 0;
    else next = albums.length - 1;
    selectAlbum(next, true);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Gaveta de vinis: cada capa é uma sleeve com o disco saindo ao passar o mouse/focar. */}
      <div className="relative">
        <div
          role="radiogroup"
          aria-label="Escolher lançamento"
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pt-2 pr-10 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-x-5 sm:gap-y-5 sm:overflow-visible sm:px-0 sm:pr-16 lg:grid-cols-5"
        >
          {albums.map((album, index) => {
            const isSelected = album.slug === selected.slug;
            const albumAccent = getEraAccent(album.eraId);
            return (
              <div key={album.slug} className="w-[62vw] shrink-0 snap-start sm:w-auto sm:min-w-0">
                <button
                  ref={(element) => {
                    cardRefs.current[index] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${album.title} — ${album.kind} de ${album.year}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectAlbum(index, false, true)}
                  onKeyDown={(event) => handleCardKeyDown(event, index)}
                  className={cn(
                    styles.vinylCard,
                    isSelected && styles.vinylCardSelected,
                    'group relative flex h-full w-full cursor-pointer flex-col gap-2.5 rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  )}
                  style={{ '--album-accent': albumAccent } as CSSProperties}
                >
                  <span className="relative block w-full select-none" aria-hidden="true">
                    <span
                      data-vinyl-disc
                      className={cn(
                        styles.sleeveDisc,
                        isSelected && styles.sleeveDiscActive,
                        'vinylGrooves absolute top-[7%] left-[7%] aspect-square w-[86%] rounded-full border border-white/15 shadow-[0_18px_36px_-16px_rgba(0,0,0,0.85)]',
                      )}
                      style={{
                        backgroundColor: `color-mix(in srgb, ${albumAccent} 30%, #0b0e15)`,
                      }}
                    >
                      <span
                        className={cn(
                          styles.vinylSpin,
                          'vinylGrooves absolute inset-0 flex items-center justify-center rounded-full border border-white/10',
                        )}
                        style={{
                          backgroundColor: `color-mix(in srgb, ${albumAccent} 36%, #0b0e15)`,
                        }}
                      >
                        <span className="block aspect-square w-[34%] overflow-hidden rounded-full border border-white/25 shadow-inner">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={album.cover}
                            alt=""
                            width={300}
                            height={300}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="h-full w-full object-cover"
                          />
                        </span>
                        <span className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-media" />
                      </span>
                    </span>
                    <span
                      className={cn(
                        'relative z-10 block aspect-square w-full overflow-hidden rounded-xl border bg-surface-container-lowest motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1',
                        isSelected ? styles.sleeveSelected : 'border-outline-variant/20',
                      )}
                      style={isSelected ? { '--album-accent': albumAccent } as CSSProperties : undefined}
                    >
                      {/* Capa original preenchendo o card inteiro, sem corte nem padding. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={album.cover}
                        alt={album.coverAlt}
                        width={600}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span
                      className={cn(
                        getEraTitleClass(album.eraId),
                        'line-clamp-2 min-h-[2.4em] text-[15px] leading-[1.15] sm:text-[16px]',
                      )}
                      style={{ '--era-accent': albumAccent } as CSSProperties}
                    >
                      {album.title}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      {album.year} · {album.tracks.length} faixas · {album.kind}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="block h-0.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width: isSelected ? '2rem' : '0.75rem',
                      backgroundColor: isSelected ? albumAccent : 'transparent',
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className={cn(styles.albumStage, 'min-w-0')}>
        <article
          ref={panelRef}
          key={selected.slug}
          aria-labelledby={`album-title-${selected.slug}`}
          className={cn(styles.albumEnter, 'min-w-0 scroll-mt-24')}
        >
          <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:gap-7">
            {/* Deck de vinil: capa no centro do disco, braço e controle da faixa ativa. */}
            <div
              className={cn(
                styles.playerCard,
                'relative flex h-fit flex-col gap-3 overflow-hidden rounded-3xl border border-white/10 bg-media p-4 text-on-media shadow-[0_34px_80px_-38px_rgba(0,0,0,0.85)] sm:p-5 lg:sticky lg:top-24',
              )}
              style={
                {
                  '--era-accent': accent,
                  '--on-surface': '#e0e2ed',
                  backgroundImage:
                    'radial-gradient(110% 80% at 50% 0%, color-mix(in srgb, var(--era-accent) 22%, transparent), transparent 58%)',
                } as CSSProperties
              }
            >
              <div className="flex items-center justify-between gap-3 font-label text-[10px] tracking-[0.16em] text-on-media-variant uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: accent }} />
                  {sideFor(safeActiveIndex, totalTracks)} · Vinil
                </span>
                <span className="tabular-nums">33⅓ RPM</span>
              </div>

              <div className="relative mx-auto flex aspect-square w-full max-w-[240px] items-center justify-center sm:max-w-[268px]">
                <div className="flex aspect-square w-[84%] shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/55 p-2.5 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.9)]">
                  <div
                    className={cn(
                      styles.vinylSpinAlways,
                      'vinylGrooves relative flex aspect-square w-full shrink-0 items-center justify-center rounded-full border border-white/10',
                    )}
                    style={{
                      backgroundColor: `color-mix(in srgb, ${accent} 38%, #0b0e15)`,
                    }}
                  >
                    <div className="absolute top-1/2 left-1/2 aspect-square w-[38%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-2 border-white/25 shadow-inner">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selected.cover}
                        alt={selected.coverAlt}
                        width={600}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-media ring-1 ring-white/30" />
                  </div>
                </div>
                <Tonearm />
              </div>

              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                <div className="flex items-end justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate font-title text-title-lg text-on-media">
                      {activeTrack?.title ?? selected.title}
                    </span>
                    <span className="truncate font-label text-label-sm text-on-media-variant">
                      {selected.title} · faixa {safeActiveIndex + 1} de {totalTracks}
                    </span>
                  </div>
                  {activeTrack?.duration ? (
                    <span className="shrink-0 font-label text-label-md text-on-media-variant tabular-nums">
                      {activeTrack.duration}
                    </span>
                  ) : null}
                </div>

                <div
                  role="progressbar"
                  aria-label={`Faixa ${safeActiveIndex + 1} de ${totalTracks}`}
                  aria-valuemin={1}
                  aria-valuemax={Math.max(totalTracks, 1)}
                  aria-valuenow={safeActiveIndex + 1}
                  className="h-1 w-full overflow-hidden rounded-full bg-white/12"
                >
                  <span
                    className="block h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: `color-mix(in srgb, ${accent} 72%, white)`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepTrack(-1)}
                      aria-label="Faixa anterior"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-on-media transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    {activeExternal ? (
                      <a
                        href={activeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={activeActionLabel}
                        className="inline-flex size-12 items-center justify-center rounded-full bg-white text-media shadow-[0_12px_28px_-10px_rgba(0,0,0,0.8)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <Play className="ml-0.5 size-5" fill="currentColor" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={activeHref}
                        aria-label={activeActionLabel}
                        className="inline-flex size-12 items-center justify-center rounded-full bg-white text-media shadow-[0_12px_28px_-10px_rgba(0,0,0,0.8)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <Play className="ml-0.5 size-5" fill="currentColor" aria-hidden="true" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => stepTrack(1)}
                      aria-label="Próxima faixa"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-on-media transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>

                  {activeTrack?.youtubeSlug ? (
                    <Link
                      href={`/films/${activeTrack.youtubeSlug}#player`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 px-3.5 font-label text-label-md text-on-media transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Play className="size-3 fill-current" aria-hidden="true" />
                      Assistir clipe
                    </Link>
                  ) : (
                    <a
                      href={activeTrack?.youtubeUrl ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 px-3.5 font-label text-label-md text-on-media transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Coluna do álbum: cabeçalho, plataformas e tracklist. */}
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-label-sm tracking-[0.12em] uppercase"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
                      color: `color-mix(in srgb, ${accent} 55%, var(--on-surface))`,
                    }}
                  >
                    <Disc3 className="size-3.5" aria-hidden="true" />
                    {selected.kind} · {selected.year}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant tabular-nums">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    {formatDatePt(selected.releaseDate, 'long')}
                  </span>
                  <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {selected.tracks.length} faixas
                  </span>
                  {clipTotal > 0 ? (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-label text-label-sm tabular-nums"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
                        color: `color-mix(in srgb, ${accent} 55%, var(--on-surface))`,
                      }}
                    >
                      <Play className="size-2.5 fill-current" aria-hidden="true" />
                      {clipTotal} {clipTotal === 1 ? 'clipe' : 'clipes'}
                    </span>
                  ) : null}
                </div>

                <h2
                  id={`album-title-${selected.slug}`}
                  className={cn(
                    getEraTitleClass(selected.eraId),
                    'text-balance break-words text-[clamp(1.6rem,3vw,2.35rem)] leading-[1.08]',
                  )}
                  style={{ '--era-accent': accent } as CSSProperties}
                >
                  {selected.title}
                </h2>

                <p className="max-w-prose font-body text-body-md text-on-surface-variant">
                  {selected.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <a
                    href={selected.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ouvir ${selected.title} no Spotify`}
                    className={cn(albumPlatformButton, 'bg-primary text-on-primary hover:opacity-90')}
                  >
                    <Music2 className="size-4" aria-hidden="true" />
                    Spotify
                    <ExternalLink className="size-3.5 opacity-70" aria-hidden="true" />
                  </a>
                  <a
                    href={selected.appleMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ouvir ${selected.title} no Apple Music`}
                    className={cn(
                      albumPlatformButton,
                      'border border-outline-variant/30 bg-surface-container-low text-on-surface hover:border-outline/45 hover:bg-surface-container-highest',
                    )}
                  >
                    <Disc3 className="size-4" aria-hidden="true" />
                    Apple Music
                    <ExternalLink className="size-3.5 opacity-70" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <ol
                aria-label={`Faixas de ${selected.title}`}
                className="flex flex-col divide-y divide-outline-variant/15 overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-low/60"
                style={{ '--era-accent': accent } as CSSProperties}
              >
                <li
                  aria-hidden="true"
                  className="flex items-center gap-2 px-4 py-1.5 font-label text-[10px] tracking-[0.16em] text-on-surface-variant uppercase"
                >
                  Lado A
                  <span className="h-px flex-1 bg-outline-variant/15" />
                </li>
                {selected.tracks.map((track, index) => (
                  <Fragment key={`${selected.slug}-${index}-${track.title}`}>
                    {index === sideBStart && sideBStart < totalTracks ? (
                      <li
                        aria-hidden="true"
                        className="flex items-center gap-2 px-4 py-1.5 font-label text-[10px] tracking-[0.16em] text-on-surface-variant uppercase"
                      >
                        Lado B
                        <span className="h-px flex-1 bg-outline-variant/15" />
                      </li>
                    ) : null}
                    <TrackRow
                      track={track}
                      index={index}
                      active={index === safeActiveIndex}
                      onActivate={() => setActiveIndex(index)}
                    />
                  </Fragment>
                ))}
              </ol>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
