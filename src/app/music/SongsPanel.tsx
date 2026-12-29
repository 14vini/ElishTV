'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatDatePt } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AllSong } from '@/lib/discography';
import SongActions, { ClipBadge, KindBadge } from './SongActions';

const chipClass =
  'inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 font-label text-label-md whitespace-nowrap transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const chipActive = 'border-transparent bg-inverse-surface text-inverse-on-surface';
const chipIdle =
  'border-outline-variant/25 bg-surface-container-low/60 text-on-surface-variant hover:border-outline/40 hover:bg-surface-container-high hover:text-on-surface';

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function SongsPanel({ allSongs }: { allSongs: AllSong[] }) {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState<number | 'all'>('all');

  const years = useMemo(
    () => [...new Set(allSongs.map((song) => song.year))].sort((a, b) => a - b),
    [allSongs],
  );

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return allSongs.filter((song) => {
      if (year !== 'all' && song.year !== year) return false;
      if (!needle) return true;
      return normalizeSearch(song.title).includes(needle);
    });
  }, [allSongs, query, year]);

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

  const hasActiveFilters = query.trim().length > 0 || year !== 'all';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar música pelo título..."
              aria-label="Buscar música pelo título"
              autoComplete="off"
              spellCheck={false}
              className="min-h-11 w-full rounded-full border border-outline-variant/30 bg-surface-container-low pr-10 pl-10 font-body text-body-md text-on-surface transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-on-surface-variant/70 hover:border-outline/45 focus:border-accent focus:bg-surface-container focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-highest hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <p
            role="status"
            aria-live="polite"
            className="font-label text-label-md text-on-surface-variant tabular-nums"
          >
            {filtered.length} de {allSongs.length} músicas
          </p>
        </div>

        <nav
          aria-label="Filtrar músicas por ano"
          className="no-scrollbar -mx-1 flex w-full items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:w-fit sm:max-w-full"
        >
          <button
            type="button"
            onClick={() => setYear('all')}
            aria-pressed={year === 'all'}
            className={cn(chipClass, year === 'all' ? chipActive : chipIdle)}
          >
            Todos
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
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-outline-variant/35 bg-surface-container/60 p-6">
          <p className="font-body text-body-md text-on-surface-variant" role="status">
            Nenhuma música encontrada
            {query.trim() ? ` para “${query.trim()}”` : ''}
            {year !== 'all' ? ` em ${year}` : ''}.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setYear('all');
              }}
              className="inline-flex min-h-9 items-center rounded-full bg-inverse-surface px-3.5 font-label text-label-md text-inverse-on-surface transition-[opacity,transform] duration-200 hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Limpar filtros
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-7">
          {groups.map((group) => (
            <section
              key={group.year}
              aria-label={`Músicas de ${group.year}`}
              className="flex flex-col gap-2"
            >
              <div className="flex items-baseline justify-between gap-3 px-1">
                <h2 className="font-display text-[28px] leading-none text-on-surface tabular-nums">
                  {group.year}
                </h2>
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {group.items.length} {group.items.length === 1 ? 'música' : 'músicas'}
                </span>
              </div>

              <ol className="flex flex-col divide-y divide-outline-variant/15 overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container/70">
                {group.items.map((song) => (
                  <li
                    key={`${song.releaseDate}-${song.title}`}
                    className="group/song flex flex-col gap-2 px-3 py-2.5 transition-[background-color] duration-200 hover:bg-surface-container-high/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <time
                        dateTime={song.releaseDate}
                        className="hidden w-[76px] shrink-0 pt-0.5 font-label text-label-md text-on-surface-variant tabular-nums lg:block"
                      >
                        {formatDatePt(song.releaseDate)}
                      </time>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="min-w-0 break-words font-title text-title-md text-on-surface">
                            {song.title}
                          </h3>
                          {song.youtubeSlug ? <ClipBadge /> : null}
                          {song.kind !== 'track' ? <KindBadge kind={song.kind} /> : null}
                        </div>
                        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-label text-label-md text-on-surface-variant">
                          <time dateTime={song.releaseDate} className="tabular-nums lg:hidden">
                            {formatDatePt(song.releaseDate)}
                          </time>
                          <span aria-hidden="true" className="text-outline-variant lg:hidden">
                            ·
                          </span>
                          <span className="min-w-0 break-words">
                            {song.releaseLabel}
                            {song.trackNumber ? ` · faixa ${song.trackNumber}` : ''}
                            {song.credit ? ` · ${song.credit}` : ''}
                          </span>
                          {song.duration ? (
                            <>
                              <span aria-hidden="true" className="text-outline-variant lg:hidden">
                                ·
                              </span>
                              <span className="tabular-nums lg:hidden">{song.duration}</span>
                            </>
                          ) : null}
                        </p>
                      </div>
                      {song.duration ? (
                        <span className="hidden shrink-0 pt-0.5 font-label text-label-md text-on-surface-variant tabular-nums lg:block">
                          {song.duration}
                        </span>
                      ) : null}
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
