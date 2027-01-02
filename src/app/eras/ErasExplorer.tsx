'use client';

import { useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowDown } from 'lucide-react';
import EmptyState from '@/shared/ui/EmptyState';
import { useEraAccent } from '@/shared/ui/EraSurface';
import MediaCard from '@/shared/ui/MediaCard';
import Reveal from '@/shared/ui/Reveal';
import SectionHeader from '@/shared/ui/SectionHeader';
import { cn } from '@/lib/utils';
import type { Era, Film } from '@/lib/catalog';
import type { EraCover } from '@/lib/era-covers';
import { getEraTitleClass } from '@/lib/era-brand';
import styles from './eras.module.css';

interface FallingDisc {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  spin: number;
  opacity: number;
}

/**
 * Discos de vinil decorativos caindo no herói da era.
 * `delay` negativo espalha os discos pelo percurso já no primeiro frame;
 * ao trocar de era a camada é remontada (key) e a chuva recomeça.
 */
const FALLING_DISCS: FallingDisc[] = [
  { left: 4, size: 92, duration: 11, delay: -1.5, drift: 60, spin: 540, opacity: 0.5 },
  { left: 12, size: 44, duration: 8, delay: -2.5, drift: -34, spin: -420, opacity: 0.42 },
  { left: 21, size: 30, duration: 9, delay: -6, drift: -18, spin: -360, opacity: 0.36 },
  { left: 30, size: 70, duration: 13, delay: -4, drift: 48, spin: 600, opacity: 0.34 },
  { left: 39, size: 34, duration: 7, delay: -1, drift: 22, spin: -360, opacity: 0.4 },
  { left: 48, size: 110, duration: 15, delay: -6, drift: -70, spin: 720, opacity: 0.28 },
  { left: 57, size: 52, duration: 9, delay: -5, drift: 30, spin: 480, opacity: 0.42 },
  { left: 66, size: 84, duration: 12, delay: -2, drift: 52, spin: -540, opacity: 0.36 },
  { left: 75, size: 40, duration: 8, delay: -6.5, drift: -24, spin: 420, opacity: 0.42 },
  { left: 83, size: 64, duration: 10, delay: -3, drift: 40, spin: 600, opacity: 0.36 },
  { left: 91, size: 54, duration: 12, delay: -7, drift: -28, spin: -520, opacity: 0.34 },
  { left: 97, size: 76, duration: 14, delay: -9, drift: 36, spin: 640, opacity: 0.3 },
  { left: 16, size: 56, duration: 10, delay: -8, drift: 26, spin: 500, opacity: 0.3 },
  { left: 60, size: 26, duration: 7, delay: -3.2, drift: -14, spin: -360, opacity: 0.38 },
];

export default function ErasExplorer({
  eras,
  covers,
  filmsByEra,
  initialEraId,
}: {
  eras: Era[];
  covers: Record<string, EraCover>;
  filmsByEra: Record<string, Film[]>;
  initialEraId: string;
}) {
  const [selectedId, setSelectedId] = useState(initialEraId);
  const selected = eras.find((era) => era.id === selectedId) ?? eras[0];
  const accent = selected?.color;

  // Fundo da página inteira (header incluso) assume a cor da era selecionada.
  useEraAccent(accent);

  if (!selected) return null;

  const eraFilms = filmsByEra[selected.id] ?? [];

  function handleEraClick(event: MouseEvent<HTMLAnchorElement>, eraId: string) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    if (eraId === selected.id) return;
    setSelectedId(eraId);
    const url = new URL(window.location.href);
    url.searchParams.set('era', eraId);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  return (
    <>
      <section
        key="era-hero"
        aria-label={`${selected.title} — era`}
        className={cn(
          styles.hero,
          'relative flex min-h-[420px] w-full items-center overflow-hidden border-b border-outline-variant/20 lg:min-h-[500px]',
        )}
        style={{ '--era-accent': accent } as CSSProperties}
      >
        <div
          key={`bg-${selected.id}`}
          aria-hidden="true"
          className="atv-soft-enter pointer-events-none absolute inset-0 z-0"
          style={{
            background: `radial-gradient(120% 90% at 85% 10%, color-mix(in srgb, ${selected.color} 22%, transparent) 0%, transparent 55%), linear-gradient(180deg, color-mix(in srgb, ${selected.color} 14%, transparent) 0%, transparent 68%)`,
          }}
        />

        {/* Vários discos de vinil caindo, na cor da era. */}
        <div key={`rain-${selected.id}`} aria-hidden="true" className={styles.discRain}>
          {FALLING_DISCS.map((disc, index) => (
            <span
              key={index}
              className={styles.disc}
              style={
                {
                  left: `${disc.left}%`,
                  width: `${disc.size}px`,
                  marginLeft: `-${disc.size / 2}px`,
                  '--disc-duration': `${disc.duration}s`,
                  '--disc-delay': `${disc.delay}s`,
                  '--disc-drift': `${disc.drift}px`,
                  '--disc-spin': `${disc.spin}deg`,
                  '--disc-opacity': disc.opacity,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-gutter-md px-gutter-md py-gutter-lg sm:px-page-margin lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-12 lg:py-gutter-xl">
          <div
            key={`copy-${selected.id}`}
            className="atv-copy-enter flex min-w-0 max-w-[660px] flex-col items-start gap-gutter-sm"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container/80 px-3 py-1 font-label text-label-sm tracking-wider text-on-surface-variant uppercase tabular-nums">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: selected.color }}
              />
              {selected.numeral} · {selected.years}
            </span>
            <h1
              className={cn('text-balance text-display-md', getEraTitleClass(selected.id))}
              style={{ '--era-accent': accent } as CSSProperties}
            >
              {selected.title}
            </h1>
            <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
              {selected.description}
            </p>
            <a
              href="#filmes-da-era"
              className="group inline-flex items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container px-gutter-md py-2 font-label text-label-md text-on-surface transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-container-high active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Filmes e vídeos da era
              <ArrowDown
                className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className={styles.coverStage} aria-hidden="true">
            {eras.map((era) => {
              const cover = covers[era.id] ?? { src: era.image, alt: era.imageAlt };
              const isActive = era.id === selected.id;
              return (
                <figure
                  key={era.id}
                  data-era-cover={era.id}
                  data-era-cover-active={isActive ? era.id : undefined}
                  className={cn(styles.cover, isActive && styles.coverActive)}
                >
                  <span className={styles.coverHalo} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cover.src}
                    alt=""
                    draggable={false}
                    className={styles.coverImg}
                  />
                  <span className={styles.coverSheen} />
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md py-gutter-lg sm:px-page-margin">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-headline-lg text-on-surface">Arquivo das eras</h2>
            <p className="max-w-prose font-body text-body-md text-on-surface-variant">
              Cada ciclo de álbum, turnê e capítulo visual de Billie Eilish, de 2017 a 2026.
            </p>
          </div>

          <nav
            aria-label="Filtrar por era"
            className="no-scrollbar liquid-glass flex w-fit max-w-full flex-nowrap items-center gap-1 self-start overflow-x-auto rounded-full border border-outline-variant/25 p-1"
          >
            {eras.map((era) => {
              const isActive = era.id === selected.id;
              return (
                <a
                  key={era.id}
                  href={`/eras?era=${era.id}`}
                  onClick={(event) => handleEraClick(event, era.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'shrink-0 rounded-full px-3.5 py-2 font-label text-label-md whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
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
                </a>
              );
            })}
          </nav>
        </div>

        <section id="filmes-da-era" className="atv-reveal flex scroll-mt-24 flex-col gap-gutter-sm">
          <Reveal>
            <SectionHeader title="Filmes e visuais desta era" />
          </Reveal>
          {eraFilms.length > 0 ? (
            <div
              key={`films-${selected.id}`}
              className="atv-soft-enter grid grid-cols-2 gap-x-gutter-sm gap-y-gutter-xs sm:grid-cols-3 sm:gap-x-gutter-md sm:gap-y-gutter-sm lg:grid-cols-4"
            >
              {eraFilms.map((film, index) => (
                <Reveal key={film.slug} delay={(index % 4) * 55} className="h-full">
                  <MediaCard key={film.slug} film={film} stacked className="h-full" />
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
    </>
  );
}
