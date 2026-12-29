'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { CalendarDays, Disc3, ExternalLink, Music2, Play } from 'lucide-react';
import { getEraAccent } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { formatDatePt } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Album, Track } from '@/lib/discography';
import SongActions from './SongActions';
import styles from './music.module.css';

const albumPlatformButton =
  'inline-flex min-h-10 items-center gap-2 rounded-full px-4 font-label text-label-lg transition-[opacity,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

function TrackRow({ track, index }: { track: Track; index: number }) {
  const number = String(index + 1).padStart(2, '0');
  const numberClass =
    'relative flex size-7 shrink-0 items-center justify-center rounded-full font-label text-label-md text-on-surface-variant tabular-nums transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
  const numberContent = (
    <>
      <span className="transition-opacity duration-200 group-hover/track:opacity-0">{number}</span>
      <Play
        className="absolute size-3 fill-current text-primary opacity-0 transition-opacity duration-200 group-hover/track:opacity-100"
        aria-hidden="true"
      />
    </>
  );

  return (
    <li className="group/track relative flex flex-col gap-2 px-3 py-2.5 transition-[background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-container-high/60 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/track:translate-x-0.5">
        {track.youtubeSlug ? (
          <Link
            href={`/watch/${track.youtubeSlug}`}
            aria-label={`Assistir ao clipe de ${track.title}`}
            className={cn(numberClass, 'hover:bg-primary/15')}
          >
            {numberContent}
          </Link>
        ) : (
          <a
            href={track.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ouvir ${track.title} no YouTube`}
            className={cn(numberClass, 'hover:bg-primary/15')}
          >
            {numberContent}
          </a>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="min-w-0 break-words font-title text-title-md text-on-surface">
              {track.title}
            </span>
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
      <SongActions item={track} className="pl-[38px] sm:pl-0" />
    </li>
  );
}

export default function AlbumsPanel({ albums }: { albums: Album[] }) {
  const [selectedSlug, setSelectedSlug] = useState(albums[0]?.slug ?? '');
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selected = albums.find((album) => album.slug === selectedSlug) ?? albums[0];
  if (!selected) return null;

  const accent = getEraAccent(selected.eraId);
  const clipTotal = selected.tracks.filter((track) => Boolean(track.youtubeSlug)).length;

  function selectAlbum(index: number, moveFocus = false) {
    const album = albums[index];
    if (!album) return;
    setSelectedSlug(album.slug);
    if (moveFocus) cardRefs.current[index]?.focus();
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
      <div
        role="radiogroup"
        aria-label="Escolher lançamento"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {albums.map((album, index) => {
          const isSelected = album.slug === selected.slug;
          const albumAccent = getEraAccent(album.eraId);
          return (
            <div key={album.slug} className={cn(styles.stage, 'min-w-0')}>
              <button
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${album.title} — ${album.kind} de ${album.year}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectAlbum(index)}
                onKeyDown={(event) => handleCardKeyDown(event, index)}
                className={cn(
                  styles.tilt,
                  isSelected && styles.tiltSelected,
                  'group relative flex h-full w-full flex-col gap-2.5 rounded-2xl border p-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent sm:p-3',
                  isSelected
                    ? 'border-transparent bg-surface-container-high'
                    : 'border-outline-variant/25 bg-surface-container/80 hover:border-outline/35 hover:bg-surface-container-high',
                )}
                style={
                  {
                    '--album-accent': albumAccent,
                    ...(isSelected
                      ? {
                          borderColor: `color-mix(in srgb, ${albumAccent} 70%, transparent)`,
                          boxShadow: `0 0 0 1px ${albumAccent}, 0 26px 50px -26px color-mix(in srgb, ${albumAccent} 75%, transparent)`,
                        }
                      : {}),
                  } as CSSProperties
                }
              >
                <span className="relative block aspect-square w-full overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-1">
                  {/* Capa original sempre inteira (object-contain), sem corte nem texto sobreposto. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={album.cover}
                    alt={album.coverAlt}
                    width={600}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-label text-[11px] font-medium uppercase tracking-[0.12em] text-on-surface-variant tabular-nums">
                    {album.kind} · {album.year}
                  </span>
                  <span className="line-clamp-2 min-h-10 font-title text-[13px] leading-5 text-on-surface sm:text-sm">
                    {album.title}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="block h-0.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    width: isSelected ? '1.75rem' : '0.75rem',
                    backgroundColor: isSelected ? albumAccent : 'transparent',
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div className={cn(styles.albumStage, 'min-w-0')}>
        <article
          key={selected.slug}
          aria-labelledby={`album-title-${selected.slug}`}
          className={cn(
            styles.albumEnter,
            'relative overflow-hidden rounded-3xl border border-outline-variant/25 bg-surface-container/80 p-4 sm:p-6 lg:p-8',
          )}
          style={
            {
              '--era-accent': accent,
              backgroundImage:
                'radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--era-accent) 15%, transparent), transparent 56%)',
            } as CSSProperties
          }
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,272px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)] xl:gap-8">
            <div className={cn(styles.coverStage, 'mx-auto w-full max-w-[236px] sm:max-w-[280px] lg:mx-0 lg:max-w-none')}>
              <div className={cn(styles.coverFrame, 'rounded-2xl border border-outline-variant/25 p-3 sm:p-4')}>
                <div className="aspect-square w-full overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest">
                  {/* Capa original sempre inteira (object-contain), sem corte nem sobreposição de texto. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.cover}
                    alt={selected.coverAlt}
                    width={1000}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="rounded-full border border-outline-variant/25 bg-surface-container-highest/70 px-2.5 py-1 font-label text-label-sm text-on-surface-variant">
                    {selected.kind}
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
                    'text-balance break-words text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.08]',
                  )}
                  style={{ '--era-accent': accent } as CSSProperties}
                >
                  {selected.title}
                </h2>

                <p className="max-w-prose font-body text-body-md text-on-surface-variant">
                  {selected.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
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

              <ol
                aria-label={`Faixas de ${selected.title}`}
                className="flex flex-col divide-y divide-outline-variant/15 overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-low/60"
              >
                {selected.tracks.map((track, index) => (
                  <TrackRow key={`${selected.slug}-${index}-${track.title}`} track={track} index={index} />
                ))}
              </ol>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
