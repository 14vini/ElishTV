'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, ArrowUpRight, CalendarDays, MapPin, Music2 } from 'lucide-react';
import Reveal from '@/shared/ui/Reveal';
import { formatDatePt } from '@/lib/format';
import type { Show, ShowSource } from '@/lib/server/shows';
import { cn } from '@/lib/utils';

const chipClass =
  'shrink-0 rounded-full px-3 py-1.5 font-label text-label-md whitespace-nowrap transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const chipActive = 'bg-inverse-surface text-inverse-on-surface';
const chipIdle = 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface';

const SOURCE_LABEL: Record<ShowSource, string> = {
  setlistfm: 'Setlist.fm',
  ticketmaster: 'Ticketmaster',
  local: 'Arquivo local',
};

const selectClass =
  'min-h-10 rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md py-1.5 font-label text-label-md text-on-surface transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

type SortOrder = 'newest' | 'oldest';

export default function ShowsArchive({ shows }: { shows: Show[] }) {
  const [year, setYear] = useState<string>('all');
  const [country, setCountry] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<SortOrder>('newest');

  const years = useMemo(
    () => [...new Set(shows.map((show) => String(show.year)))].sort((a, b) => b.localeCompare(a)),
    [shows],
  );
  const countries = useMemo(
    () => [...new Set(shows.map((show) => show.country).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [shows],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return shows.filter((show) => {
      if (year !== 'all' && String(show.year) !== year) return false;
      if (country !== 'all' && show.country !== country) return false;
      if (term) {
        const haystack = `${show.city} ${show.country} ${show.venue} ${show.tour} ${show.date}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [country, query, shows, year]);

  const groups = useMemo(() => {
    const direction = order === 'newest' ? -1 : 1;
    const map = new Map<number, Show[]>();
    for (const show of filtered) {
      const bucket = map.get(show.year) ?? [];
      bucket.push(show);
      map.set(show.year, bucket);
    }
    return [...map.entries()]
      .sort((a, b) => (a[0] - b[0]) * direction)
      .map(([groupYear, items]) => ({
        year: groupYear,
        items: items.sort(
          (a, b) => direction * b.date.localeCompare(a.date) || a.city.localeCompare(b.city),
        ),
      }));
  }, [filtered, order]);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col gap-gutter-sm">
        <nav
          aria-label="Filtrar por ano"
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

        <div className="flex flex-col gap-gutter-sm sm:flex-row sm:flex-wrap sm:items-center">
          <label htmlFor="shows-country" className="sr-only">
            Filtrar por país
          </label>
          <select
            id="shows-country"
            value={country}
            onChange={(event) => setCountry(event.currentTarget.value)}
            className={selectClass}
          >
            <option value="all">Todos os países</option>
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label htmlFor="shows-query" className="sr-only">
            Filtrar por cidade, local ou turnê
          </label>
          <input
            id="shows-query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Filtrar por cidade, local ou turnê…"
            className="min-h-10 w-full rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md py-1.5 font-body text-body-md text-on-surface transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] placeholder:text-on-surface-variant hover:border-outline/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:max-w-sm"
          />
          <div
            role="group"
            aria-label="Ordenar shows"
            className="inline-flex w-fit shrink-0 items-center gap-0.5 rounded-full border border-outline-variant/25 bg-surface-container-low p-1"
          >
            <button
              type="button"
              onClick={() => setOrder('newest')}
              aria-pressed={order === 'newest'}
              className={cn(chipClass, 'inline-flex items-center gap-1', order === 'newest' ? chipActive : chipIdle)}
            >
              <ArrowDownWideNarrow className="size-3.5" aria-hidden="true" />
              Mais recentes
            </button>
            <button
              type="button"
              onClick={() => setOrder('oldest')}
              aria-pressed={order === 'oldest'}
              className={cn(chipClass, 'inline-flex items-center gap-1', order === 'oldest' ? chipActive : chipIdle)}
            >
              <ArrowUpNarrowWide className="size-3.5" aria-hidden="true" />
              Mais antigos
            </button>
          </div>
          <p className="font-label text-label-sm text-on-surface-variant tabular-nums sm:ml-auto" role="status">
            {filtered.length} de {shows.length} shows
          </p>
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md font-body text-body-md text-on-surface-variant">
          Nenhum show encontrado com esses filtros.
        </p>
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {groups.map((group) => (
            <section key={group.year} aria-label={`Shows de ${group.year}`} className="flex flex-col gap-gutter-sm">
              <Reveal>
                <div className="flex items-baseline justify-between gap-gutter-sm border-b border-outline-variant/25 pb-1">
                  <h2 className="font-display text-headline-lg text-on-surface tabular-nums">{group.year}</h2>
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {group.items.length} {group.items.length === 1 ? 'show' : 'shows'}
                  </span>
                </div>
              </Reveal>

              <div className="grid gap-gutter-sm sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((show, index) => (
                  <Reveal key={show.id} delay={Math.min(index, 5) * 50} className="h-full">
                    <Link
                      href={`/shows/${encodeURIComponent(show.id)}`}
                      className="atv-lift group flex h-full flex-col gap-2 rounded-lg border border-outline-variant/25 bg-surface-container p-3.5 hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant tabular-nums">
                          <CalendarDays className="size-3.5" aria-hidden="true" />
                          {formatDatePt(show.date)}
                        </span>
                        {show.upcoming || show.source !== 'local' ? (
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 font-label text-label-sm',
                              show.upcoming
                                ? 'bg-accent/15 text-accent'
                                : 'bg-surface-container-highest text-on-surface-variant',
                            )}
                          >
                            {show.upcoming ? 'Em breve' : SOURCE_LABEL[show.source]}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-1">
                        <h3 className="font-title text-title-md text-balance text-on-surface">
                          {show.city}
                          {show.country ? `, ${show.country}` : ''}
                        </h3>
                        {show.venue ? (
                          <p className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant">
                            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                            <span className="line-clamp-1">{show.venue}</span>
                          </p>
                        ) : null}
                        <p className="line-clamp-1 font-label text-label-md text-on-surface-variant">{show.tour}</p>
                      </div>

                      {show.note ? (
                        <p className="line-clamp-2 font-body text-body-md text-on-surface-variant">{show.note}</p>
                      ) : null}

                      <div className="mt-auto flex items-center justify-between gap-gutter-sm pt-1">
                        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant tabular-nums">
                          <Music2 className="size-3.5" aria-hidden="true" />
                          {show.setlist.length > 0
                            ? `${show.setlist.length} músicas no setlist`
                            : show.upcoming
                              ? 'Ingressos em breve'
                              : 'Vídeos do show'}
                        </span>
                        <ArrowUpRight
                          className="size-4 text-on-surface-variant transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
