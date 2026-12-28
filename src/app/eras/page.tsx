import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { cn } from '@/lib/utils';
import { eras, getEra, getFilmsByEra } from '@/lib/catalog';

export default async function ErasPage({
  searchParams,
}: {
  searchParams: Promise<{ era?: string }>;
}) {
  const { era: eraParam } = await searchParams;
  const selected = getEra(eraParam ?? '') ?? eras[0];
  const eraFilms = getFilmsByEra(selected.id);

  return (
    <AppShell active="eras" mainClassName="gap-gutter-xl">
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-md text-on-surface">Eras Archive</h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Every album cycle, world tour, and visual chapter from 2017 to 2026.
            </p>
          </div>
        </div>

        <nav
          aria-label="Filter by era"
          className="inline-flex w-fit max-w-full flex-wrap items-center gap-gutter-xs rounded-full bg-surface-container p-gutter-xs"
        >
          {eras.map((era) => {
            const isActive = era.id === selected.id;
            return (
              <Link
                key={era.id}
                href={`/eras?era=${era.id}`}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  isActive
                    ? 'bg-inverse-surface text-inverse-on-surface'
                    : 'text-on-surface-variant hover:text-on-surface',
                )}
              >
                {era.title}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col gap-section">
          <div className="relative flex min-h-[300px] items-end overflow-hidden rounded-xl border border-outline-variant/25">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.image}
              alt={selected.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/65 to-transparent" />
            <div className="relative z-10 flex max-w-xl flex-col gap-gutter-sm p-gutter-xl">
              <span className="font-label text-label-sm text-primary tabular-nums">
                {selected.numeral} · {selected.years}
              </span>
              <h2 className="font-display text-display-md text-on-surface">{selected.title}</h2>
              <p className="font-body text-body-md text-pretty text-on-surface-variant">
                {selected.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <SectionHeader title="Films & Visuals in This Era" />
            <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
              {eraFilms.map((film) => (
                <MediaCard key={film.slug} film={film} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
