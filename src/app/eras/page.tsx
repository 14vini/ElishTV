import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import EraDitherGradient from '@/shared/ui/EraDitherGradient';
import MediaCard from '@/shared/ui/MediaCard';
import Reveal from '@/shared/ui/Reveal';
import SectionHeader from '@/shared/ui/SectionHeader';
import { cn } from '@/lib/utils';
import { eras, getEra, getEraAccent, getFilmsByEra } from '@/lib/catalog';

export default async function ErasPage({
  searchParams,
}: {
  searchParams: Promise<{ era?: string }>;
}) {
  const { era: eraParam } = await searchParams;
  const selected = getEra(eraParam ?? '') ?? eras[0];
  const eraFilms = getFilmsByEra(selected.id);

  return (
    <AppShell active="eras" accent={getEraAccent(selected.id)}>
      <section
        aria-label={`${selected.title} era`}
        className="relative flex min-h-[380px] w-full items-end overflow-hidden sm:min-h-[460px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={selected.id}
          src={selected.image}
          alt={selected.imageAlt}
          className="atv-hero-media absolute inset-0 h-full w-full object-cover"
        />
        <EraDitherGradient
          accent={selected.color}
          variant="overlay"
          className="opacity-70 mix-blend-screen"
        />
        {/* Scrim for text legibility, strongest on the left where the copy sits */}
        <div className="absolute inset-0 bg-gradient-to-r from-media/80 via-media/30 to-transparent" />
        {/* Soft top darkening and bottom fade that melts into the page background */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-surface to-transparent" />
        <div
          key={`copy-${selected.id}`}
          className="atv-copy-enter relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-sm px-gutter-md pb-24 [text-shadow:0_1px_18px_rgba(11,14,21,0.55)] sm:px-page-margin sm:pb-28"
        >
          <span className="font-label text-label-sm text-media-primary tabular-nums">
            {selected.numeral} · {selected.years}
          </span>
          <h1 className="font-display text-display-lg text-on-media">{selected.title}</h1>
          <p className="max-w-2xl font-body text-body-md text-pretty text-on-media-variant sm:text-body-lg">
            {selected.description}
          </p>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-xl px-gutter-md py-gutter-xl sm:px-page-margin">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-display text-display-md text-on-surface">Arquivo das eras</h2>
            <p className="font-body text-body-lg text-on-surface-variant">
              Cada ciclo de álbum, turnê e capítulo visual de Billie Eilish, de 2017 a 2026.
            </p>
          </div>

          <nav
            aria-label="Filtrar por era"
            className="no-scrollbar liquid-glass flex w-fit max-w-full flex-nowrap items-center gap-gutter-xs self-start overflow-x-auto rounded-full border border-outline-variant/25 p-gutter-xs"
          >
            {eras.map((era) => {
              const isActive = era.id === selected.id;
              return (
                <Link
                  key={era.id}
                  href={`/eras?era=${era.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'shrink-0 rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    isActive
                      ? 'bg-inverse-surface text-inverse-on-surface'
                      : 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface',
                  )}
                >
                  {era.title}
                </Link>
              );
            })}
          </nav>
        </div>

        <section className="atv-reveal flex flex-col gap-gutter-md">
          <Reveal>
            <SectionHeader title="Filmes e visuais desta era" />
          </Reveal>
          {eraFilms.length > 0 ? (
            <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
              {eraFilms.map((film, index) => (
                <Reveal key={film.slug} delay={(index % 4) * 55}>
                  <MediaCard film={film} className="h-full" />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nenhum filme nesta era ainda"
              description="Novos filmes de show, clipes e sessões ao vivo serão adicionados conforme forem restaurados."
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}
