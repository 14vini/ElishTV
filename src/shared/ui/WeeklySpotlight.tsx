import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Play, Sparkles } from 'lucide-react';
import {
  getEra,
  getEraAccent,
  getFilmArtwork,
  type Film,
  type FilmType,
} from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { CardImage } from './MediaCard';

const TYPE_LABEL: Record<FilmType, string> = {
  'Concert Film': 'Filme de show',
  'Music Video': 'Clipe',
  Documentary: 'Documentário',
  'Live Session': 'Sessão ao vivo',
  'Awards Performance': 'Performance em premiação',
  Interview: 'Entrevista',
  Trailer: 'Trailer',
  'Behind the Scenes': 'Bastidores',
};

/**
 * Bloco editorial "Destaque da semana" entre o hero e "Continuar assistindo":
 * imagem em tela cheia com scrim escuro, chamada editorial, selos e CTAs
 * "Assistir agora" (abre direto o player) / "Ver detalhes".
 */
export default function WeeklySpotlight({ film }: { film: Film }) {
  const era = getEra(film.eraId);
  const accent = era?.color ?? getEraAccent(film.eraId);
  const artwork = getFilmArtwork(film);

  return (
    <section
      aria-label="Destaque da semana"
      data-weekly-spotlight={film.slug}
      className="group relative isolate overflow-hidden rounded-[26px] border border-outline-variant/25 bg-media text-on-media"
      style={
        {
          '--era-accent': accent,
          boxShadow: `0 34px 80px -46px color-mix(in srgb, ${accent} 55%, transparent), 0 24px 60px -36px rgba(0,0,0,0.85)`,
        } as CSSProperties
      }
    >
      <div aria-hidden="true" className="absolute inset-0">
        <CardImage
          src={artwork.src}
          fallbackSrc={artwork.fallbackSrc}
          finalFallbackSrc={film.image}
          alt=""
          loading="eager"
          className="h-full w-full object-cover object-center transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
        />
      </div>
      {/* Scrim: escuro à esquerda (texto) e na base; a arte respira à direita. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(4,6,12,0.95)_0%,rgba(4,6,12,0.84)_34%,rgba(4,6,12,0.44)_66%,rgba(4,6,12,0.14)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/15"
      />
      {/* Filete de acento da era no topo. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-90"
        style={{
          backgroundImage: `linear-gradient(90deg, ${accent} 0%, color-mix(in srgb, ${accent} 35%, transparent) 45%, transparent 100%)`,
        }}
      />

      <div className="relative z-10 flex min-h-[340px] max-w-[760px] flex-col justify-center gap-gutter-md p-gutter-lg sm:min-h-[390px] sm:p-gutter-xl lg:min-h-[420px] lg:pl-14">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1 font-label text-label-sm tracking-[0.12em] text-white uppercase backdrop-blur-sm">
            <Sparkles className="size-3.5" style={{ color: accent }} aria-hidden="true" />
            Destaque da semana
          </span>
          {era ? (
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-label text-label-sm text-white/90 backdrop-blur-sm">
              {era.numeral}
            </span>
          ) : null}
          {film.formats.slice(0, 2).map((format) => (
            <span
              key={format}
              className="rounded-sm border border-white/15 bg-black/35 px-1.5 py-0.5 font-label text-label-sm text-white/85 backdrop-blur-sm"
            >
              {format}
            </span>
          ))}
        </div>

        <h2
          className={`max-w-[18ch] text-balance ${getEraTitleClass(film.eraId)}`}
          style={{
            '--era-accent': accent,
            color: `color-mix(in srgb, ${accent} 40%, #ffffff)`,
            fontSize: 'clamp(2rem, 4.4vw, 3.7rem)',
            textShadow: '0 2px 26px rgba(0, 0, 0, 0.55)',
          } as CSSProperties}
        >
          {film.title}
        </h2>

        <p className="line-clamp-3 max-w-xl font-body text-body-md text-pretty text-white/80 sm:text-body-lg">
          {film.description}
        </p>

        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-label text-label-md text-white/70 tabular-nums">
          <span>{TYPE_LABEL[film.type] ?? film.type}</span>
          <span aria-hidden="true">·</span>
          <span>{film.year}</span>
          <span aria-hidden="true">·</span>
          <span>{film.duration}</span>
          {film.badge ? (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ color: `color-mix(in srgb, ${accent} 45%, #ffffff)` }}>
                {film.badge}
              </span>
            </>
          ) : null}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href={`/films/${film.slug}#player`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 font-label text-label-lg text-media shadow-[0_16px_36px_-18px_rgba(0,0,0,0.9)] transition-[transform,background-color] duration-200 hover:scale-[1.02] hover:bg-white/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <Play className="size-4" fill="currentColor" aria-hidden="true" />
            Assistir agora
          </Link>
          <Link
            href={`/films/${film.slug}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 font-label text-label-lg text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Ver detalhes
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
