import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, Play, Search, UnfoldVertical } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import ArtworkImage from '@/shared/ui/ArtworkImage';
import EraMoreRow, { type EraMoreItem } from '@/shared/ui/EraMoreRow';
import FilmActions from '@/shared/ui/FilmActions';
import WatchActions from '@/shared/ui/WatchActions';
import YouTubePlayer from '@/shared/ui/YouTubePlayer';
import {
  getEra,
  getEraAccent,
  getFilm,
  getFilmArtwork,
  getFilmsByEra,
  getWatchTarget,
  type WatchTarget,
} from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { cn, hexToRgba } from '@/lib/utils';
import FilmArtwork from './FilmArtwork';
import FilmTopControls from './FilmTopControls';
import styles from './film.module.css';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return {
    title: film ? `${film.title} — Eilish TV+` : 'Eilish TV+',
    description: film?.description,
  };
}

const TYPE_LABEL: Record<string, string> = {
  'Concert Film': 'Filme de show',
  'Music Video': 'Clipe',
  Documentary: 'Documentário',
  'Live Session': 'Sessão ao vivo',
  'Awards Performance': 'Performance em premiação',
  Interview: 'Entrevista',
};

type OtherPlatformLink = { platform: string; label: string; url: string };

function chapterImage(title: string, fallback: string): string {
  if (title.includes('CHIHIRO')) return '/images/f1e546c3bc.jpg';
  if (title.includes('LUNCH')) return fallback;
  if (title.includes('Made For')) return '/images/6975f4ff4b.jpg';
  if (title.includes('BIRDS')) return '/images/d109da1200.jpg';
  return fallback;
}

/**
 * Tela única de filme: detalhes + player embutido (antes eram duas páginas,
 * `/films/[slug]` e `/watch/[slug]`, com cliques extras de ida e volta).
 */
export default async function FilmPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  const era = getEra(film.eraId);
  const accent = getEraAccent(film.eraId);
  const eraVars = { '--era-accent': accent } as CSSProperties;
  const eraTitleClass = getEraTitleClass(film.eraId);
  const target = getWatchTarget(film);
  const artwork = getFilmArtwork(film, target);
  const trailerId =
    target.trailerYoutubeId && target.trailerYoutubeId !== target.youtubeId
      ? target.trailerYoutubeId
      : undefined;
  const chapters = film.chapters ?? [];
  const youtubeId = target.kind === 'youtube' && target.youtubeId ? target.youtubeId : null;
  const eraFilms = getFilmsByEra(film.eraId);
  const related = eraFilms.filter((item) => item.slug !== film.slug);
  const currentIndex = eraFilms.findIndex((item) => item.slug === film.slug);
  const nextFilm =
    eraFilms.length > 1 && currentIndex >= 0
      ? eraFilms[(currentIndex + 1) % eraFilms.length]
      : undefined;
  const otherPlatforms = (
    (target as WatchTarget & { otherPlatforms?: OtherPlatformLink[] }).otherPlatforms ?? []
  ).filter((item): item is OtherPlatformLink => Boolean(item && item.url));

  const eraMoreItems: EraMoreItem[] = related.map((item) => {
    const itemArtwork = getFilmArtwork(item);
    return {
      slug: item.slug,
      title: item.title,
      year: item.year,
      duration: item.duration,
      type: item.type,
      thumbnail: itemArtwork.src,
      fallbackThumbnail: itemArtwork.fallbackSrc,
    };
  });

  const note =
    target.kind === 'external'
      ? `Este conteúdo toca na plataforma oficial (${target.platform}).`
      : target.kind === 'search'
        ? 'Ainda não temos o link oficial verificado para este título. Busque no YouTube para encontrar versões disponíveis ou toque no player para tentar aqui.'
        : '';

  const playbackLabel =
    target.kind === 'youtube'
      ? 'Player embutido neste site'
      : target.kind === 'external'
        ? `Na plataforma ${target.platform}`
        : 'Busca no YouTube';

  const openLabel =
    target.kind === 'youtube'
      ? 'Abrir no YouTube'
      : target.kind === 'external'
        ? `Abrir em ${target.platform}`
        : 'Abrir busca no YouTube';

  const whereNote =
    target.kind === 'youtube'
      ? 'O vídeo é reproduzido aqui no Eilish TV+ pelo player incorporado do YouTube. Se preferir, use “Abrir no YouTube”.'
      : target.kind === 'external'
        ? `Este título está disponível na ${target.platform}. O botão abre o site oficial em outra aba.`
        : 'Não encontramos um vídeo oficial incorporável para este título. Use a busca para ver opções no YouTube.';

  const nextHref = nextFilm ? `/films/${nextFilm.slug}#player` : undefined;

  return (
    <AppShell active="home" accent={accent}>
      {/* Herói: imagem de fundo à esquerda, com blur/degradação para direita e baixo. */}
      <section
        aria-label="Visão geral do filme"
        className={cn(
          styles.hero,
          'atv-reveal relative flex min-h-[460px] w-full flex-col justify-between overflow-hidden border-b border-outline-variant/10 lg:min-h-[500px]',
        )}
        style={eraVars}
      >
        <div aria-hidden="true" className={styles.backdrop}>
          <FilmArtwork
            src={artwork.src}
            fallbackSrc={artwork.fallbackSrc}
            finalFallback={film.image}
            alt={film.imageAlt}
            className={styles.backdropImg}
          />
        </div>
        <div aria-hidden="true" className={styles.scrim} />

        <FilmTopControls title={film.title} />

        <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-end gap-gutter-lg px-gutter-md pt-gutter-md pb-gutter-lg sm:px-page-margin lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-gutter-sm lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                {TYPE_LABEL[film.type] ?? film.type} · {film.year} · {film.duration}
              </span>
              <span className="rounded-full border border-outline-variant/30 bg-surface-container/75 px-2.5 py-0.5 font-label text-label-sm text-on-surface">
                {target.platform}
              </span>
              {film.formats.map((format) => (
                <span
                  key={format}
                  className="rounded-sm border border-outline-variant/40 px-1.5 py-0.5 font-label text-label-sm text-on-surface-variant"
                >
                  {format}
                </span>
              ))}
              <span className="rounded-sm border border-outline-variant/40 px-1.5 py-0.5 font-label text-label-sm text-on-surface-variant">
                SDH
              </span>
            </div>

            <h1 className={cn('text-balance text-display-md', eraTitleClass)} style={eraVars}>
              {film.title}
            </h1>

            <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
              {film.description}
            </p>

            <FilmActions slug={film.slug} trailerYoutubeId={trailerId} />
          </div>

          <div className="flex flex-col justify-end gap-0.5 lg:col-span-4 lg:items-end lg:text-right">
            {film.directors ? (
              <span className="font-label text-label-md text-on-surface-variant">
                Direção: {film.directors}
              </span>
            ) : null}
            {film.venue ? (
              <span className="font-label text-label-md text-on-surface-variant">
                Local: {film.venue}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pt-gutter-lg pb-gutter-lg sm:px-page-margin">
        {/* Player embutido na própria página de detalhes. */}
        <section
          id="player"
          aria-label="Player principal"
          className="grid scroll-mt-24 gap-gutter-lg lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
        >
          <div className="flex min-w-0 flex-col gap-gutter-sm">
            {youtubeId ? (
              <>
                <div className="relative mx-auto w-full max-w-[980px] lg:mx-0">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-2 -top-6 h-28 opacity-75 blur-3xl sm:-inset-x-6"
                    style={{
                      background: `radial-gradient(55% 70% at 50% 30%, ${hexToRgba(accent, 0.5)} 0%, transparent 76%)`,
                    }}
                  />
                  <div
                    className="relative rounded-[26px] border border-white/10 bg-media p-1.5 sm:p-2"
                    style={{
                      boxShadow: `0 34px 80px -34px ${hexToRgba(accent, 0.55)}, 0 22px 54px -28px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.1)`,
                    }}
                  >
                    <YouTubePlayer
                      videoId={youtubeId}
                      title={film.title}
                      progressMeta={{
                        slug: film.slug,
                        title: film.title,
                        type: film.type,
                        year: film.year,
                        duration: film.duration,
                        eraId: film.eraId,
                        imageAlt: film.imageAlt,
                        artworkSrc: artwork.src,
                        artworkFallbackSrc: artwork.fallbackSrc,
                        artworkFinalSrc: film.image,
                      }}
                    />
                  </div>
                </div>

                <WatchActions
                  sharePath={`/films/${film.slug}`}
                  shareTitle={film.title}
                  openHref={target.url}
                  openLabel={openLabel}
                  nextHref={nextHref}
                  nextLabel={nextFilm?.title}
                />
              </>
            ) : (
              <>
                <div
                  className="relative mx-auto w-full max-w-[980px] overflow-hidden rounded-[24px] border border-white/10 bg-media lg:mx-0"
                  style={{
                    boxShadow: `0 28px 70px -30px ${hexToRgba(accent, 0.5)}, 0 22px 50px -28px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.1)`,
                  }}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-media">
                    <ArtworkImage
                      src={artwork.src}
                      fallbackSrc={artwork.fallbackSrc}
                      alt={film.imageAlt}
                      loading="eager"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-media/85 via-media/20 to-media/10"
                    />
                    <span className="absolute top-3 left-3 inline-flex min-h-7 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 font-label text-label-sm text-on-media backdrop-blur-sm">
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      {target.kind === 'external'
                        ? `Onde assistir: ${target.platform}`
                        : 'Busca no YouTube'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={target.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 font-label text-label-lg text-on-primary shadow-[0_16px_38px_-16px_rgba(10,132,255,0.85)] transition-[transform,opacity] duration-state-change ease-state-change hover:opacity-90 motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {target.label}
                    {target.kind === 'search' ? (
                      <Search className="size-4" aria-hidden="true" />
                    ) : (
                      <ExternalLink className="size-4" aria-hidden="true" />
                    )}
                  </a>
                  <WatchActions
                    sharePath={`/films/${film.slug}`}
                    shareTitle={film.title}
                    nextHref={nextHref}
                    nextLabel={nextFilm?.title}
                  />
                </div>

                <p className="max-w-prose font-label text-label-sm text-on-surface-variant">
                  {note}
                </p>
              </>
            )}

            {otherPlatforms.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {otherPlatforms.map((item) => (
                  <a
                    key={`${item.platform}-${item.url}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-outline-variant/30 bg-surface-container/70 px-3.5 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {item.label || `Abrir em ${item.platform}`}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <aside
            aria-label="Onde assistir"
            className="flex flex-col gap-gutter-sm rounded-xl border border-outline-variant/25 bg-surface-container/70 p-gutter-md lg:sticky lg:top-24"
          >
            <h2
              id="heading-where"
              className="font-headline text-title-lg text-on-surface"
            >
              Onde assistir
            </h2>
            <dl className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <dt className="font-label text-label-sm text-on-surface-variant">Plataforma</dt>
                <dd className="text-right font-title text-title-md text-on-surface">
                  {target.platform}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-outline-variant/15 pt-2">
                <dt className="font-label text-label-sm text-on-surface-variant">Reprodução</dt>
                <dd className="text-right font-title text-title-md text-on-surface">
                  {playbackLabel}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-outline-variant/15 pt-2">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  Link oficial verificado
                </dt>
                <dd className="text-right font-title text-title-md text-on-surface">
                  {target.verified ? 'Sim' : 'Não'}
                </dd>
              </div>
            </dl>
            <p className="max-w-prose font-label text-label-sm text-on-surface-variant">
              {whereNote}
            </p>
            {era ? (
              <Link
                href={`/eras?era=${film.eraId}`}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container px-3.5 py-2 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                {era.numeral} · {era.title}
              </Link>
            ) : null}
          </aside>
        </section>

        {chapters.length > 0 ? (
          <section
            aria-labelledby="heading-chapters"
            className="atv-reveal atv-delay-1 flex flex-col gap-gutter-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-on-surface">
                <h2 id="heading-chapters" className="font-headline text-headline-md">
                  Capítulos
                </h2>
                <UnfoldVertical className="size-4 text-on-surface-variant" aria-hidden="true" />
              </div>
              <Link
                href={`/films/${film.slug}/player`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-variant/30 bg-surface-container/70 px-3.5 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Play className="size-3.5" fill="currentColor" aria-hidden="true" />
                Abrir player em tela cheia
              </Link>
            </div>

            <div className="grid grid-cols-2 items-stretch gap-gutter-sm sm:grid-cols-3 lg:grid-cols-4">
              {chapters.map((chapter) => (
                <Link
                  key={chapter.number}
                  href={`/films/${film.slug}/player`}
                  className="group flex flex-col overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container transition-transform duration-surface-enter ease-surface-enter hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={chapterImage(chapter.title, film.image)}
                      alt={chapter.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {chapter.number} · {chapter.time}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">{chapter.title}</h3>
                    <p className="line-clamp-2 font-body text-body-md text-on-surface-variant">
                      {chapter.description}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-1 text-on-surface-variant">
                      <span className="inline-flex items-center gap-1 font-label text-label-sm tabular-nums">
                        <Play className="size-3" fill="currentColor" aria-hidden="true" />
                        {chapter.duration ?? chapter.time}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {trailerId ? (
          <section
            id="trailer"
            aria-labelledby="heading-trailer"
            className="flex scroll-mt-24 flex-col gap-gutter-sm"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="heading-trailer" className="font-headline text-title-lg text-on-surface">
                Trailer oficial
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant">
                Clique para carregar
              </span>
            </div>
            <div className="w-full max-w-[720px]">
              <YouTubePlayer videoId={trailerId} title={`Trailer oficial — ${film.title}`} />
            </div>
          </section>
        ) : null}

        {film.cast?.length ? (
          <section
            aria-labelledby="heading-credits"
            className="atv-reveal atv-delay-2 flex flex-col gap-gutter-sm"
          >
            <h2 id="heading-credits" className="font-headline text-headline-md text-on-surface">
              Elenco e equipe
            </h2>

            <div className="flex flex-wrap gap-gutter-md">
              {film.cast.map((credit) => (
                <div key={credit.name} className="flex w-28 flex-col items-center gap-1.5 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={credit.image ?? film.image}
                    alt={credit.name}
                    loading="lazy"
                    className="size-20 rounded-full border border-outline-variant/25 object-cover"
                  />
                  <div className="flex flex-col">
                    <span className="font-title text-label-lg text-on-surface">{credit.name}</span>
                    <span className="font-label text-label-sm text-on-surface-variant">{credit.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section
          aria-label="Idiomas e acessibilidade"
          className="atv-reveal atv-delay-3 flex flex-col gap-gutter-sm"
        >
          <h2 className="font-headline text-headline-md text-on-surface">Idiomas &amp; acessibilidade</h2>
          <div className="flex flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md md:max-w-2xl">
            <div className="flex flex-col">
              <span className="font-title text-label-lg text-on-surface">Áudio</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Inglês (Dolby Atmos, Spatial Audio, Dolby 5.1)
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-title text-label-lg text-on-surface">Legendas</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Inglês (CC, SDH), Português (Brasil), Espanhol
              </span>
            </div>
          </div>
        </section>

        {eraMoreItems.length > 0 ? (
          <div className="atv-reveal atv-delay-4">
            <EraMoreRow items={eraMoreItems} accent={accent} />
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
