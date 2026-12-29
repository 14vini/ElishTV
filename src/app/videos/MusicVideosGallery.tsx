'use client';

import { useCallback, useMemo, useState } from 'react';
import type {
  MusicVideoCard as MusicVideoCardData,
  MusicVideoLibrary,
} from '@/lib/music-videos';
import { cn } from '@/lib/utils';
import ClipDrawer, { type ClipDrawerGroup } from './ClipDrawer';
import ClipStage from './ClipStage';

type ViewMode = 'todos' | 'era' | 'album';
type SortOrder = 'desc' | 'asc';

const NEUTRAL_DRAWER_ACCENT = '#0A84FF';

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
  'flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-outline-variant/25 bg-surface-container/50 p-1 no-scrollbar';
const pillClass =
  'inline-flex min-h-11 items-center justify-center rounded-full px-gutter-md font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const pillActive = 'bg-inverse-surface text-inverse-on-surface';
const pillIdle = 'text-on-surface-variant hover:text-on-surface';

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

export default function MusicVideosGallery({ library }: { library: MusicVideoLibrary }) {
  const [view, setView] = useState<ViewMode>('todos');
  const [order, setOrder] = useState<SortOrder>('desc');
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    const initial = sortVideos(
      library.eraGroups.flatMap((group) => group.videos),
      'desc',
    );
    return initial[0]?.slug ?? '';
  });

  const allVideos = useMemo(
    () => sortVideos(library.eraGroups.flatMap((group) => group.videos), order),
    [library, order],
  );

  const selectedVideo = useMemo(
    () => allVideos.find((video) => video.slug === selectedSlug) ?? allVideos[0] ?? null,
    [allVideos, selectedSlug],
  );
  const resolvedSlug = selectedVideo?.slug ?? '';
  const selectedIndex = selectedVideo
    ? allVideos.findIndex((video) => video.slug === selectedVideo.slug)
    : -1;

  const groups = useMemo<ClipDrawerGroup[]>(() => {
    if (view === 'todos') {
      return [
        {
          id: 'todos',
          title: 'Todos os clipes',
          kicker:
            order === 'desc' ? 'Arquivo completo · mais recentes primeiro' : 'Arquivo completo · mais antigos primeiro',
          accent: NEUTRAL_DRAWER_ACCENT,
          videos: allVideos,
        },
      ];
    }
    if (view === 'era') {
      return library.eraGroups
        .filter((group) => group.videos.length > 0)
        .map((group) => ({
          id: `era-${group.eraId}`,
          title: group.title,
          kicker: `${group.numeral} · ${group.years}`,
          accent: group.accent,
          eraId: group.eraId,
          videos: group.videos,
        }));
    }
    return library.albumGroups
      .filter((group) => group.videos.length > 0)
      .map((group) => ({
        id: `album-${group.albumId}`,
        title: group.title,
        kicker: [group.kind, group.year].filter(Boolean).join(' · ') || 'Avulsos',
        accent: group.accent,
        eraId: group.eraId,
        videos: group.videos,
      }));
  }, [view, order, allVideos, library]);

  const handleSelect = useCallback((slug: string) => {
    setSelectedSlug(slug);
  }, []);

  if (library.total === 0 || allVideos.length === 0 || !selectedVideo) {
    return (
      <p className="rounded-2xl border border-outline-variant/25 bg-surface-container p-gutter-lg font-body text-body-md text-on-surface-variant">
        Nenhum videoclipe oficial cadastrado no momento.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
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

            {view === 'todos' ? (
              <div
                role="group"
                aria-label="Ordem dos clipes"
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
            ) : null}
          </div>

          <p
            className="font-label text-label-md text-on-surface-variant tabular-nums"
            aria-live="polite"
          >
            {countLabel(library.total)}
          </p>
        </div>

        <p className="font-label text-label-sm text-on-surface-variant">
          <span className="hidden sm:inline">
            Passe o mouse ou use Tab sobre um clipe para vê-lo no palco. Clique para abrir o player.
          </span>
          <span className="sm:hidden">Toque em um clipe para abrir o player.</span>
        </p>
      </div>

      <ClipStage video={selectedVideo} index={selectedIndex} total={allVideos.length} />

      <div key={`${view}-${order}`} className="atv-soft-enter flex flex-col gap-gutter-lg">
        {groups.map((group) => (
          <ClipDrawer
            key={group.id}
            group={group}
            selectedSlug={resolvedSlug}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </div>
  );
}
