'use client';

import { useMemo, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import YouTubePlayer from '@/shared/ui/YouTubePlayer';
import { formatDatePt } from '@/lib/format';
import type { HubVideo } from '@/lib/server/youtube';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'videos' | 'shorts';

const chipClass =
  'rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const chipActive = 'bg-inverse-surface text-inverse-on-surface';
const chipIdle = 'text-on-surface-variant hover:text-on-surface';

function metaFor(video: HubVideo): string {
  return [
    video.channelTitle || 'Billie Eilish',
    formatDatePt(video.publishedAt?.slice(0, 10)) || (video.year ? String(video.year) : ''),
    video.duration,
  ]
    .filter(Boolean)
    .join(' · ');
}

export default function OfficialVideosExplorer({
  videos,
  initialVideoId,
}: {
  videos: HubVideo[];
  initialVideoId?: string;
}) {
  const [selectedId, setSelectedId] = useState(initialVideoId ?? videos[0]?.id ?? '');
  const [filter, setFilter] = useState<Filter>('all');
  const playerRef = useRef<HTMLDivElement>(null);

  const selected = videos.find((video) => video.id === selectedId) ?? videos[0] ?? null;
  const shortsCount = videos.filter((video) => video.isShort).length;
  const filtered = useMemo(() => {
    if (filter === 'shorts') return videos.filter((video) => video.isShort);
    if (filter === 'videos') return videos.filter((video) => !video.isShort);
    return videos;
  }, [filter, videos]);

  function selectVideo(id: string) {
    setSelectedId(id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/videos?v=${encodeURIComponent(id)}`);
    }
    playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="flex flex-col gap-section">
      <div ref={playerRef} className="grid gap-gutter-lg lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-gutter-md">
          {selected ? (
            <>
              <YouTubePlayer videoId={selected.id} title={selected.title} />
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-balance text-on-surface">
                  {selected.title}
                </h2>
                <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {metaFor(selected)}
                </p>
                {selected.description ? (
                  <p className="line-clamp-3 max-w-prose font-body text-body-md text-on-surface-variant">
                    {selected.description}
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <p className="font-body text-body-lg text-on-surface-variant">
              Nenhum vídeo disponível no momento.
            </p>
          )}
        </div>

        <aside className="flex flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md">
          <h2 className="font-title text-title-md text-on-surface">Fila oficial</h2>
          <p className="font-label text-label-md text-on-surface-variant">
            {videos.length} vídeos · {shortsCount} Shorts
          </p>
          <ol className="no-scrollbar flex max-h-[520px] flex-col gap-1 overflow-y-auto">
            {videos.map((video) => {
              const isActive = video.id === selected?.id;
              return (
                <li key={video.id}>
                  <button
                    type="button"
                    onClick={() => selectVideo(video.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'flex w-full items-center gap-gutter-sm rounded-md p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      isActive ? 'bg-surface-container-highest' : 'hover:bg-surface-container-high',
                    )}
                  >
                    <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-sm bg-surface-container-high">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={video.thumbnail}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      {video.isShort ? (
                        <span className="absolute top-1 left-1 rounded-sm bg-media/80 px-1 font-label text-[9px] text-on-media">
                          Short
                        </span>
                      ) : null}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="line-clamp-2 font-label text-label-lg text-on-surface">{video.title}</span>
                      <span className="line-clamp-1 font-label text-label-sm text-on-surface-variant tabular-nums">
                        {[formatDatePt(video.publishedAt?.slice(0, 10)) || (video.year ? String(video.year) : ''), video.duration]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>

      <section aria-label="Todos os vídeos oficiais" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Todos os vídeos</h2>
          <nav
            aria-label="Filtrar vídeos"
            className="flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-outline-variant/25 p-1"
          >
            {(
              [
                { key: 'all', label: `Todos (${videos.length})` },
                { key: 'videos', label: `Vídeos (${videos.length - shortsCount})` },
                { key: 'shorts', label: `Shorts (${shortsCount})` },
              ] as { key: Filter; label: string }[]
            ).map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setFilter(chip.key)}
                aria-pressed={filter === chip.key}
                className={cn(chipClass, filter === chip.key ? chipActive : chipIdle)}
              >
                {chip.label}
              </button>
            ))}
          </nav>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((video) => {
              const isActive = video.id === selected?.id;
              return (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => selectVideo(video.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className="group flex flex-col gap-gutter-sm rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="atv-card-frame relative block aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                    <span className="atv-sheen pointer-events-none absolute inset-0" />
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-state-change group-hover:opacity-100">
                      <span className="inline-flex size-12 items-center justify-center rounded-full bg-media/80 text-on-media">
                        <Play className="size-5 translate-x-0.5" fill="currentColor" aria-hidden="true" />
                      </span>
                    </span>
                    {video.isShort ? (
                      <span className="absolute top-2 left-2 rounded-sm bg-media/80 px-1.5 py-0.5 font-label text-label-sm text-on-media">
                        Short
                      </span>
                    ) : null}
                    {video.duration ? (
                      <span className="absolute right-2 bottom-2 rounded-sm bg-media/85 px-1.5 py-0.5 font-label text-label-sm text-on-media tabular-nums">
                        {video.duration}
                      </span>
                    ) : null}
                    {isActive ? (
                      <span className="absolute inset-0 rounded-md ring-2 ring-accent ring-inset" aria-hidden="true" />
                    ) : null}
                  </span>
                  <span className="flex flex-col gap-gutter-xs px-gutter-xs">
                    <span className="line-clamp-2 font-title text-title-md text-on-surface">{video.title}</span>
                    <span className="line-clamp-1 font-label text-label-md text-on-surface-variant tabular-nums">
                      {[video.channelTitle || 'Billie Eilish', formatDatePt(video.publishedAt?.slice(0, 10)) || (video.year ? String(video.year) : '')]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-lg font-body text-body-md text-on-surface-variant">
            {filter === 'shorts'
              ? 'Nenhum Short encontrado entre os vídeos carregados.'
              : 'Nenhum vídeo encontrado neste filtro.'}
          </p>
        )}
      </section>
    </div>
  );
}
