'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, MapPin, Music2 } from 'lucide-react';
import Reveal from '@/shared/ui/Reveal';
import { formatDatePt } from '@/lib/format';
import type { Show, ShowSource } from '@/lib/server/shows';
import { cn } from '@/lib/utils';

const SOURCE_LABEL: Record<ShowSource, string> = {
  setlistfm: 'Setlist.fm',
  ticketmaster: 'Ticketmaster',
  local: 'Arquivo local',
};

const selectClass =
  'min-h-11 w-full min-w-0 rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md py-1.5 font-label text-label-md text-on-surface transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-auto';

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
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-gutter-xs">
        <div className="col-span-2 min-w-0 sm:max-w-xs sm:flex-1">
          <label htmlFor="shows-query" className="sr-only">
            Filtrar por cidade, local ou turnê
          </label>
          <input
            id="shows-query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Filtrar por cidade, local ou turnê…"
            className="min-h-11 w-full rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md py-1.5 font-body text-body-md text-on-surface transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] placeholder:text-on-surface-variant hover:border-outline/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <label htmlFor="shows-year" className="sr-only">
          Ano
        </label>
        <select
          id="shows-year"
          value={year}
          onChange={(event) => setYear(event.currentTarget.value)}
          className={selectClass}
        >
          <option value="all">Todos os anos</option>
          {years.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label htmlFor="shows-country" className="sr-only">
          País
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

        <label htmlFor="shows-order" className="sr-only">
          Ordem
        </label>
        <select
          id="shows-order"
          value={order}
          onChange={(event) => setOrder(event.currentTarget.value as SortOrder)}
          className={selectClass}
        >
          <option value="newest">Mais recentes</option>
          <option value="oldest">Mais antigos</option>
        </select>

        <p
          className="col-span-2 font-label text-label-sm text-on-surface-variant tabular-nums sm:ml-auto"
          role="status"
        >
          {filtered.length} de {shows.length} shows
        </p>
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
