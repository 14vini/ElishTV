'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import type {
  MusicVideoCard as MusicVideoCardData,
  MusicVideoLibrary,
} from '@/lib/music-videos';
import { cn } from '@/lib/utils';

type ViewMode = 'todos' | 'era' | 'album';
type SortOrder = 'desc' | 'asc';

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'era', label: 'Por era' },
  { id: 'album', label: 'Por álbum' },
];

const SORT_OPTIONS: { id: SortOrder; label: string }[] = [
  { id: 'desc', label: 'Mais recentes' },
  { id: 'asc', label: 'Mais antigos' },
];

const segmentedClass =
  'flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-outline-variant/25 p-1 no-scrollbar';
const pillClass =
  'rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const pillActive = 'bg-inverse-surface text-inverse-on-surface';
const pillIdle = 'text-on-surface-variant hover:text-on-surface';
const cardGridClass = 'grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4';

function countLabel(count: number): string {
  return `${count} ${count === 1 ? 'clipe' : 'clipes'}`;
}

function sortVideos(videos: MusicVideoCardData[], order: SortOrder): MusicVideoCardData[] {
  return [...videos].sort((a, b) => {
    const byDate = a.releaseDate.localeCompare(b.releaseDate);
    if (byDate !== 0) return order === 'asc' ? byDate : -byDate;
    return a.title.localeCompare(b.title, 'pt-BR');
  });
}

function VideoThumbnail({
  src,
  fallbackSrc,
  alt,
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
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
      loading="lazy"
      draggable={false}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) setCurrentSrc(fallbackSrc);
      }}
      className="atv-card-media absolute inset-0 h-full w-full object-cover"
    />
  );
}

function VideoCard({ video, meta }: { video: MusicVideoCardData; meta: string }) {
  return (
    <Link
      href={`/watch/${video.slug}`}
      className="group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
        <VideoThumbnail
          src={video.thumbnail}
          fallbackSrc={video.fallbackThumbnail}
          alt=""
        />
        <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-state-change ease-state-change group-hover:opacity-100 group-focus-visible:opacity-100"
          aria-hidden="true"
        >
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-media/80 text-on-media shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] transition-transform duration-state-change ease-state-change group-hover:scale-105">
            <Play className="size-5 translate-x-0.5" fill="currentColor" />
          </span>
        </span>
        {video.duration ? (
          <span className="pointer-events-none absolute right-2 bottom-2 rounded-sm bg-media/85 px-1.5 py-0.5 font-label text-label-sm text-on-media tabular-nums">
            {video.duration}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-0.5 px-gutter-xs">
        <h3 className="line-clamp-2 font-title text-title-md text-on-surface">{video.title}</h3>
        <p className="line-clamp-1 font-label text-label-md text-on-surface-variant tabular-nums">
          {meta}
        </p>
      </div>
    </Link>
  );
}

export default function MusicVideosGallery({ library }: { library: MusicVideoLibrary }) {
  const [view, setView] = useState<ViewMode>('todos');
  const [order, setOrder] = useState<SortOrder>('desc');

  const allVideos = useMemo(
    () => sortVideos(library.eraGroups.flatMap((group) => group.videos), order),
    [library, order],
  );

  if (library.total === 0) {
    return (
      <p className="rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-lg font-body text-body-md text-on-surface-variant">
        Nenhum videoclipe oficial cadastrado no momento.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div role="group" aria-label="Modo de organização" className={segmentedClass}>
            {VIEW_MODES.map((mode) => {
              const active = view === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setView(mode.id)}
                  aria-pressed={active}
                  className={cn(pillClass, active ? pillActive : pillIdle)}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
          <p
            className="font-label text-label-md text-on-surface-variant tabular-nums"
            aria-live="polite"
          >
            {countLabel(library.total)}
          </p>
        </div>

        {view === 'todos' ? (
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span
              id="music-videos-order-label"
              className="font-label text-label-md text-on-surface-variant"
            >
              Ordem
            </span>
            <div
              role="group"
              aria-labelledby="music-videos-order-label"
              className={segmentedClass}
            >
              {SORT_OPTIONS.map((option) => {
                const active = order === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setOrder(option.id)}
                    aria-pressed={active}
                    className={cn(pillClass, active ? pillActive : pillIdle)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div key={`${view}-${order}`} className="atv-soft-enter flex flex-col gap-section">
        {view === 'todos' ? (
          <div className={cardGridClass}>
            {allVideos.map((video) => (
              <VideoCard
                key={video.slug}
                video={video}
                meta={`${video.year} · ${video.albumTitle}`}
              />
            ))}
          </div>
        ) : null}

        {view === 'era'
          ? library.eraGroups.map((group) => (
              <section
                key={group.eraId}
                aria-labelledby={`era-group-${group.eraId}`}
                className="flex flex-col gap-gutter-md"
              >
                <header className="flex flex-wrap items-end justify-between gap-gutter-sm border-b border-outline-variant/20 pb-gutter-sm">
                  <div className="flex min-w-0 items-center gap-gutter-sm">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: group.accent }}
                    />
                    <h2
                      id={`era-group-${group.eraId}`}
                      className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-0.5 font-headline text-headline-md text-on-surface"
                    >
                      <span className="font-label text-label-md tracking-[0.14em] text-on-surface-variant uppercase">
                        {group.numeral}
                      </span>
                      <span>{group.title}</span>
                    </h2>
                  </div>
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {group.years} · {countLabel(group.videos.length)}
                  </p>
                </header>
                <div className={cardGridClass}>
                  {group.videos.map((video) => (
                    <VideoCard
                      key={video.slug}
                      video={video}
                      meta={`${video.year} · ${video.albumTitle}`}
                    />
                  ))}
                </div>
              </section>
            ))
          : null}

        {view === 'album'
          ? library.albumGroups.map((group) => (
              <section
                key={group.albumId}
                aria-labelledby={`album-group-${group.albumId}`}
                className="flex flex-col gap-gutter-md"
              >
                <header className="flex flex-wrap items-end justify-between gap-gutter-sm border-b border-outline-variant/20 pb-gutter-sm">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-label text-label-md tracking-[0.14em] text-on-surface-variant uppercase">
                      {[group.kind, group.year].filter(Boolean).join(' · ')}
                    </span>
                    <h2
                      id={`album-group-${group.albumId}`}
                      className="font-headline text-headline-md text-balance text-on-surface"
                    >
                      {group.title}
                    </h2>
                  </div>
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {countLabel(group.videos.length)}
                  </p>
                </header>
                <div className={cardGridClass}>
                  {group.videos.map((video) => (
                    <VideoCard
                      key={video.slug}
                      video={video}
                      meta={`${video.year} · ${video.duration}`}
                    />
                  ))}
                </div>
              </section>
            ))
          : null}
      </div>
    </div>
  );
}
