'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { Disc3, ListMusic } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Album, AllSong } from '@/lib/discography';
import AlbumsPanel from './AlbumsPanel';
import SongsPanel from './SongsPanel';

type View = 'albums' | 'songs';

const VIEWS: Array<{ id: View; label: string; icon: typeof Disc3 }> = [
  { id: 'albums', label: 'Álbuns', icon: Disc3 },
  { id: 'songs', label: 'Músicas', icon: ListMusic },
];

const tabListClass =
  'no-scrollbar flex w-fit max-w-full flex-nowrap items-center gap-5 overflow-x-auto border-b border-outline-variant/20';

const tabClass =
  '-mb-px inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 border-b-2 px-0.5 font-label text-label-lg whitespace-nowrap transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const tabActive = 'border-on-surface text-on-surface';
const tabIdle = 'border-transparent text-on-surface-variant hover:border-outline-variant/50 hover:text-on-surface';

export default function MusicExplorer({
  albums,
  allSongs,
}: {
  albums: Album[];
  allSongs: AllSong[];
}) {
  const [view, setView] = useState<View>('albums');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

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
              className={cn(tabClass, isActive ? tabActive : tabIdle)}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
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
        {view === 'songs' ? <SongsPanel allSongs={allSongs} /> : null}
      </div>
    </div>
  );
}
