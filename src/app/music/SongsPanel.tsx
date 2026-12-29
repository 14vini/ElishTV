'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { formatDatePt } from '@/lib/format';
import type { AllSong } from '@/lib/discography';
import SongActions, { ClipBadge, KindBadge } from './SongActions';

type TypeFilter = 'all' | 'track' | 'other';

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'track', label: 'Faixas de álbum' },
  { value: 'other', label: 'Singles & features' },
];

const selectClass =
  'min-h-11 w-full min-w-0 appearance-none rounded-full border border-outline-variant/25 bg-surface-container-low pr-9 pl-3.5 font-label text-label-md text-on-surface transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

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
  const [type, setType] = useState<TypeFilter>('all');

  const years = useMemo(
    () => [...new Set(allSongs.map((song) => song.year))].sort((a, b) => a - b),
    [allSongs],
  );

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return allSongs.filter((song) => {
      if (year !== 'all' && song.year !== year) return false;
      if (type === 'track' && song.kind !== 'track') return false;
      if (type === 'other' && song.kind === 'track') return false;
      if (!needle) return true;
      return normalizeSearch(song.title).includes(needle);
    });
  }, [allSongs, query, type, year]);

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

  const hasActiveFilters = query.trim().length > 0 || year !== 'all' || type !== 'all';
  const activeTypeLabel = TYPE_OPTIONS.find((option) => option.value === type)?.label;

  function clearFilters() {
    setQuery('');
    setYear('all');
    setType('all');
  }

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

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <div className="relative min-w-0">
            <label htmlFor="songs-year" className="sr-only">
              Ano
            </label>
            <select
              id="songs-year"
              value={year === 'all' ? 'all' : String(year)}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setYear(value === 'all' ? 'all' : Number(value));
              }}
              className={selectClass}
            >
              <option value="all">Todos os anos</option>
              {years.map((item) => (
                <option key={item} value={String(item)}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
          </div>

          <div className="relative min-w-0">
            <label htmlFor="songs-type" className="sr-only">
              Tipo
            </label>
            <select
              id="songs-type"
              value={type}
              onChange={(event) => setType(event.currentTarget.value as TypeFilter)}
              className={selectClass}
            >
              {TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-outline-variant/35 bg-surface-container/60 p-6">
          <p className="font-body text-body-md text-on-surface-variant" role="status">
            Nenhuma música encontrada
            {query.trim() ? ` para “${query.trim()}”` : ''}
            {year !== 'all' ? ` em ${year}` : ''}
            {type !== 'all' && activeTypeLabel ? ` (${activeTypeLabel})` : ''}.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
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
