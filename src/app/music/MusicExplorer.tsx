'use client';

import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { CalendarDays, Disc3, ExternalLink, ListMusic, Music2, Play } from 'lucide-react';
import { formatDatePt } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Album, AllSong, Single, SingleKind, SongKind } from '@/lib/discography';

type View = 'albums' | 'singles' | 'songs';

const VIEWS: Array<{ id: View; label: string; icon: typeof Disc3 }> = [
  { id: 'albums', label: 'Álbuns & EPs', icon: Disc3 },
  { id: 'singles', label: 'Singles & features', icon: Music2 },
  { id: 'songs', label: 'Todas as músicas', icon: ListMusic },
];

const KIND_LABEL: Record<SongKind, string> = {
  track: 'Faixa',
  single: 'Single',
  feature: 'Participação',
  soundtrack: 'Trilha sonora',
};

const KIND_BADGE: Record<SingleKind, string> = {
  single: 'border-outline-variant/30 bg-surface-container-highest text-on-surface-variant',
  feature: 'border-primary/40 bg-primary/10 text-on-surface',
  soundtrack: 'border-accent/40 bg-accent/10 text-on-surface',
};

const tabListClass =
  'no-scrollbar flex w-fit max-w-full flex-wrap items-center gap-1 rounded-2xl border border-outline-variant/25 bg-surface-container p-1 sm:flex-nowrap sm:overflow-x-auto sm:rounded-full';
const tabClass =
  'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-gutter-md font-label text-label-lg whitespace-nowrap transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const tabActive = 'bg-inverse-surface text-inverse-on-surface';
const tabIdle = 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface';

const chipClass =
  'shrink-0 rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const chipActive = 'bg-inverse-surface text-inverse-on-surface';
const chipIdle = 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface';

const platformButton =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md font-label text-label-lg text-on-surface transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 hover:bg-surface-container-highest active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const watchLinkClass =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-label text-label-sm whitespace-nowrap text-on-primary transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const actionLinkClass =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-variant/25 bg-surface-container-low px-2.5 py-1 font-label text-label-sm whitespace-nowrap text-on-surface-variant transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 hover:bg-surface-container-high hover:text-on-surface active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

interface PlayableLinks {
  title: string;
  youtubeSlug?: string;
  youtubeVideoId?: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
}

/** Ações de reprodução: assistir ao videoclipe no arquivo, abrir no YouTube, Spotify ou Apple Music. */
function SongActions({ item }: { item: PlayableLinks }) {
  const label = item.title;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {item.youtubeSlug ? (
        <Link
          href={`/watch/${item.youtubeSlug}`}
          aria-label={`Assistir ao videoclipe de ${label}`}
          className={watchLinkClass}
        >
          <Play className="size-3.5 fill-current" aria-hidden="true" />
          Assistir
        </Link>
      ) : null}
      <a
        href={item.youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          item.youtubeVideoId
            ? `Abrir o videoclipe de ${label} no YouTube`
            : `Procurar ${label} no YouTube`
        }
        title={item.youtubeVideoId ? 'Abrir no YouTube' : 'Procurar no YouTube'}
        className={actionLinkClass}
      >
        <ExternalLink className="size-3.5" aria-hidden="true" />
        YouTube
      </a>
      <a
        href={item.spotifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ouvir ${label} no Spotify`}
        title="Ouvir no Spotify"
        className={actionLinkClass}
      >
        <Music2 className="size-3.5" aria-hidden="true" />
        Spotify
      </a>
      <a
        href={item.appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ouvir ${label} no Apple Music`}
        title="Ouvir no Apple Music"
        className={actionLinkClass}
      >
        <Disc3 className="size-3.5" aria-hidden="true" />
        Apple Music
      </a>
    </div>
  );
}

function KindBadge({ kind }: { kind: SingleKind }) {
  return (
    <span
      className={cn(
        'rounded-full border px-2 py-0.5 font-label text-label-sm whitespace-nowrap',
        KIND_BADGE[kind],
      )}
    >
      {KIND_LABEL[kind]}
    </span>
  );
}

function AlbumCard({ album }: { album: Album }) {
  return (
    <article
      aria-labelledby={`album-${album.slug}`}
      className="flex flex-col gap-gutter-lg rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md sm:p-gutter-lg"
    >
      <div className="flex flex-col gap-gutter-lg md:flex-row md:items-start">
        <div className="mx-auto w-[220px] max-w-full shrink-0 sm:w-[248px] lg:w-[264px] md:mx-0">
          <div className="rounded-lg border border-outline-variant/25 bg-surface-container-high p-3">
            <div className="aspect-square w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container-lowest">
              {/* Capa original sempre inteira (object-contain), sem corte nem sobreposição de texto. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={album.cover}
                alt={album.coverAlt}
                width={1000}
                height={1000}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-x-gutter-sm gap-y-1.5">
            <span className="rounded-full bg-surface-container-highest px-2.5 py-1 font-label text-label-sm text-on-surface-variant">
              {album.kind}
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant tabular-nums">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {formatDatePt(album.releaseDate, 'long')}
            </span>
            <span className="font-label text-label-md text-on-surface-variant tabular-nums">
              {album.tracks.length} faixas
            </span>
          </div>

          <h2 id={`album-${album.slug}`} className="font-headline text-headline-lg text-balance text-on-surface">
            {album.title}
          </h2>
          <p className="max-w-prose font-body text-body-md text-on-surface-variant">{album.description}</p>

          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
            <a
              href={album.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ouvir ${album.title} no Spotify`}
              className={platformButton}
            >
              <Music2 className="size-4" aria-hidden="true" />
              Spotify
              <ExternalLink className="size-3.5 opacity-70" aria-hidden="true" />
            </a>
            <a
              href={album.appleMusicUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ouvir ${album.title} no Apple Music`}
              className={platformButton}
            >
              <Disc3 className="size-4" aria-hidden="true" />
              Apple Music
              <ExternalLink className="size-3.5 opacity-70" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <ol
        aria-label={`Faixas de ${album.title}`}
        className="flex flex-col divide-y divide-outline-variant/20 border-t border-outline-variant/25"
      >
        {album.tracks.map((track, index) => (
          <li
            key={`${album.slug}-${index}-${track.title}`}
            className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-md"
          >
            <div className="flex min-w-0 items-baseline gap-3">
              <span className="w-5 shrink-0 text-right font-label text-label-md text-on-surface-variant tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 font-title text-title-md text-on-surface">{track.title}</span>
              {track.duration ? (
                <span className="shrink-0 font-label text-label-md text-on-surface-variant tabular-nums">
                  {track.duration}
                </span>
              ) : null}
            </div>
            <SongActions item={track} />
          </li>
        ))}
      </ol>
    </article>
  );
}

function SinglesPanel({ singles }: { singles: Single[] }) {
  return (
    <div className="flex flex-col gap-gutter-md">
      <p className="font-label text-label-md text-on-surface-variant tabular-nums">
        {singles.length} lançamentos entre singles, participações e trilhas sonoras, em ordem de lançamento.
      </p>
      <ol aria-label="Singles, participações e trilhas sonoras" className="grid gap-gutter-sm md:grid-cols-2">
        {singles.map((single) => (
          <li key={`${single.releaseDate}-${single.title}`} className="h-full">
            <article className="flex h-full flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/30 hover:bg-surface-container-high sm:p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <time
                  dateTime={single.releaseDate}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant tabular-nums"
                >
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDatePt(single.releaseDate)}
                </time>
                <KindBadge kind={single.kind} />
              </div>

              <div className="flex flex-col gap-0.5">
                <h3 className="font-title text-title-lg text-on-surface">{single.title}</h3>
                <p className="font-label text-label-md text-on-surface-variant">
                  {[single.credit, KIND_LABEL[single.kind], single.duration].filter(Boolean).join(' · ')}
                </p>
              </div>

              <div className="mt-auto pt-gutter-xs">
                <SongActions item={single} />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SongsPanel({ allSongs }: { allSongs: AllSong[] }) {
  const [year, setYear] = useState<number | 'all'>('all');

  const years = useMemo(
    () => [...new Set(allSongs.map((song) => song.year))].sort((a, b) => a - b),
    [allSongs],
  );

  const filtered = useMemo(
    () => (year === 'all' ? allSongs : allSongs.filter((song) => song.year === year)),
    [allSongs, year],
  );

  const groups = useMemo(() => {
    const map = new Map<number, AllSong[]>();
    for (const song of filtered) {
      const bucket = map.get(song.year) ?? [];
      bucket.push(song);
      map.set(song.year, bucket);
    }
    return [...map.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([groupYear, items]) => ({
        year: groupYear,
        items: items.sort(
          (a, b) =>
            a.releaseDate.localeCompare(b.releaseDate) ||
            a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }),
        ),
      }));
  }, [filtered]);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col gap-gutter-sm">
        <nav
          aria-label="Filtrar músicas por ano"
          className="no-scrollbar flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-outline-variant/25 p-1"
        >
          <button
            type="button"
            onClick={() => setYear('all')}
            aria-pressed={year === 'all'}
            className={cn(chipClass, year === 'all' ? chipActive : chipIdle)}
          >
            Todos os anos
          </button>
          {years.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setYear(item)}
              aria-pressed={year === item}
              className={cn(chipClass, year === item ? chipActive : chipIdle)}
            >
              {item}
            </button>
          ))}
        </nav>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums" role="status">
          {filtered.length} de {allSongs.length} músicas · ordem de lançamento (mais antigas primeiro)
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-lg font-body text-body-md text-on-surface-variant">
          Nenhuma música encontrada para esse ano.
        </p>
      ) : (
        <div className="flex flex-col gap-gutter-xl">
          {groups.map((group) => (
            <section
              key={group.year}
              aria-label={`Músicas de ${group.year}`}
              className="flex flex-col gap-gutter-sm"
            >
              <div className="flex items-baseline justify-between gap-gutter-sm border-b border-outline-variant/25 pb-gutter-xs">
                <h2 className="font-display text-display-md text-on-surface tabular-nums">{group.year}</h2>
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {group.items.length} {group.items.length === 1 ? 'música' : 'músicas'}
                </span>
              </div>

              <ol className="flex flex-col divide-y divide-outline-variant/20 rounded-lg border border-outline-variant/25 bg-surface-container px-gutter-md sm:px-gutter-lg">
                {group.items.map((song) => (
                  <li
                    key={`${song.releaseDate}-${song.title}`}
                    className="flex flex-col gap-2.5 py-gutter-md sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-md"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <time
                          dateTime={song.releaseDate}
                          className="font-label text-label-md text-on-surface-variant tabular-nums"
                        >
                          {formatDatePt(song.releaseDate)}
                        </time>
                        {song.kind !== 'track' ? <KindBadge kind={song.kind} /> : null}
                        {song.duration ? (
                          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                            {song.duration}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h3 className="font-title text-title-md text-on-surface">{song.title}</h3>
                        {song.credit ? (
                          <span className="font-label text-label-md text-on-surface-variant">
                            {song.credit}
                          </span>
                        ) : null}
                        <span className="font-label text-label-md text-on-surface-variant">
                          {song.releaseLabel}
                          {song.albumTitle && song.releaseLabel !== song.albumTitle
                            ? ` · ${song.albumTitle}`
                            : ''}
                          {song.trackNumber ? ` · faixa ${song.trackNumber}` : ''}
                        </span>
                      </div>
                    </div>
                    <SongActions item={song} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MusicExplorer({
  albums,
  singles,
  allSongs,
}: {
  albums: Album[];
  singles: Single[];
  allSongs: AllSong[];
}) {
  const [view, setView] = useState<View>('albums');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const trackCount = useMemo(
    () => albums.reduce((total, album) => total + album.tracks.length, 0),
    [albums],
  );

  const counts: Record<View, number> = {
    albums: albums.length,
    singles: singles.length,
    songs: allSongs.length,
  };

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % VIEWS.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + VIEWS.length) % VIEWS.length;
    else if (event.key === 'Home') next = 0;
    else next = VIEWS.length - 1;
    setView(VIEWS[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div
        role="tablist"
        aria-label="Seções da discografia"
        className={tabListClass}
      >
        {VIEWS.map((item, index) => {
          const Icon = item.icon;
          const isActive = view === item.id;
          return (
            <button
              key={item.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`musica-tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`musica-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setView(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(tabClass, isActive ? tabActive : tabIdle)}
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
              <span className="tabular-nums opacity-70">{counts[item.id]}</span>
            </button>
          );
        })}
      </div>

      <div
        key={view}
        role="tabpanel"
        id={`musica-panel-${view}`}
        aria-labelledby={`musica-tab-${view}`}
        className="atv-soft-enter flex flex-col gap-gutter-lg"
      >
        {view === 'albums' ? (
          <>
            <p className="font-label text-label-md text-on-surface-variant tabular-nums">
              {albums.length} lançamentos e {trackCount} faixas em ordem cronológica. As capas oficiais são
              exibidas por inteiro.
            </p>
            <div className="flex flex-col gap-gutter-xl">
              {albums.map((album) => (
                <AlbumCard key={album.slug} album={album} />
              ))}
            </div>
          </>
        ) : null}

        {view === 'singles' ? <SinglesPanel singles={singles} /> : null}

        {view === 'songs' ? <SongsPanel allSongs={allSongs} /> : null}
      </div>
    </div>
  );
}
