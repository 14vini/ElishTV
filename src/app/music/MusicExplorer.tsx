'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { Disc3, ListMusic, Music2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Album, AllSong, Single } from '@/lib/discography';
import AlbumsPanel from './AlbumsPanel';
import SinglesPanel from './SinglesPanel';
import SongsPanel from './SongsPanel';

type View = 'albums' | 'singles' | 'songs';

const VIEWS: Array<{ id: View; label: string; icon: typeof Disc3 }> = [
  { id: 'albums', label: 'Álbuns', icon: Disc3 },
  { id: 'singles', label: 'Singles & features', icon: Music2 },
  { id: 'songs', label: 'Todas as músicas', icon: ListMusic },
];

const tabListClass =
  'grid w-full grid-cols-2 gap-1 rounded-2xl border border-outline-variant/25 bg-surface-container p-1 sm:inline-flex sm:w-fit sm:items-center sm:rounded-full';

const tabClass =
  'inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 font-label text-label-md whitespace-nowrap transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent max-[370px]:gap-1 max-[370px]:px-1.5 max-[370px]:text-[11px] sm:px-4 sm:text-label-lg';
const tabActive = 'bg-inverse-surface text-inverse-on-surface';
const tabIdle = 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface';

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
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label="Seções da discografia" className={tabListClass}>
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
              className={cn(
                tabClass,
                isActive ? tabActive : tabIdle,
                index === 2 && 'col-span-2 sm:col-span-1',
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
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
        className="atv-soft-enter flex min-w-0 flex-col gap-4"
      >
        {view === 'albums' ? <AlbumsPanel albums={albums} /> : null}
        {view === 'singles' ? <SinglesPanel singles={singles} /> : null}
        {view === 'songs' ? <SongsPanel allSongs={allSongs} /> : null}
      </div>
    </div>
  );
}
