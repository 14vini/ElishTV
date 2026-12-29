import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import MediaCard from '@/shared/ui/MediaCard';
import Reveal from '@/shared/ui/Reveal';
import SectionHeader from '@/shared/ui/SectionHeader';
import { cn } from '@/lib/utils';
import { eras, getEra, getEraAccent, getFilmsByEra } from '@/lib/catalog';
import { eraCoverById } from '@/lib/era-covers';

export default async function ErasPage({
  searchParams,
}: {
  searchParams: Promise<{ era?: string }>;
}) {
  const { era: eraParam } = await searchParams;
  const selected = getEra(eraParam ?? '') ?? eras[0];
  const eraFilms = getFilmsByEra(selected.id);
  const cover = eraCoverById[selected.id] ?? {
    src: selected.image,
    alt: selected.imageAlt,
  };

  return (
    <AppShell active="eras" accent={getEraAccent(selected.id)}>
      <section
        key={selected.id}
        aria-label={`${selected.title} — era`}
        className="relative w-full overflow-hidden border-b border-outline-variant/20"
      >
        {/* Tinta da era no topo, limpa e sem blur: acompanha a cor do fundo da página. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(180deg, color-mix(in srgb, ${selected.color} 18%, transparent) 0%, transparent 62%)`,
          }}
        />

        <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-gutter-xl px-gutter-md pt-gutter-xl pb-gutter-xl sm:px-page-margin lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-16 lg:pt-16 lg:pb-20">
          <div
            key={`copy-${selected.id}`}
            className="atv-copy-enter flex min-w-0 flex-col items-start gap-gutter-md"
          >
            <span className="inline-flex items-center gap-gutter-sm rounded-full border border-outline-variant/30 bg-surface-container px-gutter-md py-1.5 font-label text-label-sm uppercase tracking-wider text-on-surface-variant tabular-nums">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: selected.color }}
              />
              {selected.numeral} · {selected.years}
            </span>
            <h1 className="font-display text-display-lg text-balance text-on-surface">
              {selected.title}
            </h1>
            <p className="max-w-xl font-body text-body-lg text-pretty text-on-surface-variant">
              {selected.description}
            </p>
            <a
              href="#filmes-da-era"
              className="group inline-flex items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container px-gutter-md py-2 font-label text-label-lg text-on-surface transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-container-high active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Filmes e vídeos da era
              <ArrowDown
                className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="flex w-full justify-center lg:justify-end">
            <figure
              key={`cover-${selected.id}`}
              className="atv-soft-enter relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px]"
            >
              <div
                className="overflow-hidden rounded-xl border border-white/10 bg-surface-container"
                style={{
                  boxShadow: `0 28px 64px -28px color-mix(in srgb, ${selected.color} 55%, rgba(0, 0, 0, 0.75)), 0 0 0 1px color-mix(in srgb, ${selected.color} 22%, transparent)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover.src}
                  alt={cover.alt}
                  draggable={false}
                  className="block aspect-square h-full w-full object-contain"
                />
              </div>
            </figure>
          </div>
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
                    'shrink-0 rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    isActive
                      ? 'text-on-surface'
                      : 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface',
                  )}
                  style={
                    isActive
                      ? {
                          backgroundColor:
                            'color-mix(in srgb, var(--era-accent) 30%, var(--surface-container-highest))',
                          boxShadow:
                            'inset 0 0 0 1.5px color-mix(in srgb, var(--era-accent) 60%, transparent)',
                        }
                      : undefined
                  }
                >
                  {era.title}
                </Link>
              );
            })}
          </nav>
        </div>

        <section id="filmes-da-era" className="atv-reveal flex scroll-mt-24 flex-col gap-gutter-md">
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
