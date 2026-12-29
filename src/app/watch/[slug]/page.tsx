import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight, ExternalLink, ListVideo, Play, Search } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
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
import ArtworkImage from './ArtworkImage';
import EraMoreRow, { type EraMoreItem } from './EraMoreRow';

type OtherPlatformLink = { platform: string; label: string; url: string };

const chipBase =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-outline-variant/25 bg-surface-container/60 px-3.5 font-label text-label-md text-on-surface-variant backdrop-blur-sm transition-colors duration-state-change ease-state-change hover:border-outline-variant/60 hover:bg-surface-container hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:min-h-10';
const secondaryLink =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-outline-variant/30 bg-surface-container/70 px-3.5 font-label text-label-md text-on-surface transition-colors duration-state-change ease-state-change hover:border-outline-variant/60 hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:min-h-10';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) return { title: 'Eilish TV+' };
  return {
    title: `Assistir ${film.title} — Eilish TV+`,
    description: film.description,
  };
}

export default async function WatchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  const target = getWatchTarget(film);
  const era = getEra(film.eraId);
  const accent = getEraAccent(film.eraId);
  const eraVars = { '--era-accent': accent } as CSSProperties;
  const eraTitleClass = getEraTitleClass(film.eraId);
  const eraFilms = getFilmsByEra(film.eraId);
  const related = eraFilms.filter((item) => item.slug !== film.slug);
  const currentIndex = eraFilms.findIndex((item) => item.slug === film.slug);
  const nextFilm =
    eraFilms.length > 1 && currentIndex >= 0
      ? eraFilms[(currentIndex + 1) % eraFilms.length]
      : undefined;
  const trailerId =
    target.trailerYoutubeId && target.trailerYoutubeId !== target.youtubeId
      ? target.trailerYoutubeId
      : undefined;
  const chapters = film.chapters ?? [];
  const youtubeId = target.kind === 'youtube' && target.youtubeId ? target.youtubeId : null;
  const artwork = getFilmArtwork(film, target);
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
        ? 'Ainda não temos o link oficial verificado para este título. Busque no YouTube para encontrar versões disponíveis.'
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

  const topBar = (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/films/${film.slug}`} className={cn(chipBase, 'text-on-surface')}>
        <ChevronLeft className="size-4 -ml-1" aria-hidden="true" />
        Voltar aos detalhes
      </Link>
      {era ? (
        <Link href={`/eras?era=${film.eraId}`} className={chipBase}>
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: accent }}
          />
          <span className="max-w-[200px] truncate sm:max-w-none">
            {era.numeral} · {era.title}
          </span>
        </Link>
      ) : null}
      <span className="inline-flex min-h-11 items-center rounded-full bg-surface-container-high/80 px-3.5 font-label text-label-md text-on-surface-variant sm:min-h-10">
        {target.platform}
      </span>
    </div>
  );

  const titleBlock = (
    <div className="flex flex-col gap-1.5">
      <h1
        id="watch-title"
        className={cn(
          'text-balance text-[clamp(1.65rem,3.1vw,2.5rem)] leading-[1.08]',
          eraTitleClass || 'text-on-surface',
        )}
        style={eraVars}
      >
        {film.title}
      </h1>
      <p className="font-label text-label-md text-on-surface-variant tabular-nums">
        {film.year} · {film.type} · {film.duration}
        {film.venue ? ` · ${film.venue}` : ''}
      </p>
    </div>
  );

  const otherPlatformLinks =
    otherPlatforms.length > 0 ? (
      <div className="flex flex-wrap items-center gap-2">
        {otherPlatforms.map((item) => (
          <a
            key={`${item.platform}-${item.url}`}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={secondaryLink}
          >
            {item.label || `Abrir em ${item.platform}`}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ))}
      </div>
    ) : null;

  const whereToWatch = (
    <section aria-labelledby="heading-where" className="flex flex-col gap-gutter-sm">
      <h2 id="heading-where" className="font-headline text-title-lg text-on-surface">
        Onde assistir
      </h2>
      <dl className="flex flex-col gap-2 rounded-xl border border-outline-variant/25 bg-surface-container/70 p-3.5">
        <div className="flex items-start justify-between gap-3">
          <dt className="font-label text-label-sm text-on-surface-variant">Plataforma</dt>
          <dd className="text-right font-title text-title-md text-on-surface">{target.platform}</dd>
        </div>
        <div className="flex items-start justify-between gap-3 border-t border-outline-variant/15 pt-2">
          <dt className="font-label text-label-sm text-on-surface-variant">Reprodução</dt>
          <dd className="text-right font-title text-title-md text-on-surface">{playbackLabel}</dd>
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
      <p className="max-w-prose font-label text-label-sm text-on-surface-variant">{whereNote}</p>
    </section>
  );

  const trailerSection = trailerId ? (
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
  ) : null;

  const chaptersSection =
    chapters.length > 0 ? (
      <section aria-labelledby="heading-chapters" className="flex min-w-0 flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="heading-chapters" className="font-headline text-title-lg text-on-surface">
            Capítulos
          </h2>
          <Link
            href={`/films/${film.slug}/player`}
            className={cn(secondaryLink, 'px-3 font-label text-label-sm')}
          >
            <ListVideo className="size-4" aria-hidden="true" />
            Abrir player com capítulos
          </Link>
        </div>
        <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {chapters.map((chapter) => (
            <li key={chapter.number} className="min-w-0">
              <Link
                href={`/films/${film.slug}/player`}
                title={chapter.description || undefined}
                className="group flex h-full items-center gap-2.5 rounded-lg border border-transparent bg-surface-container/70 px-2.5 py-2 transition-colors duration-state-change ease-state-change hover:border-outline-variant/35 hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-container-highest text-on-surface-variant transition-colors group-hover:bg-primary group-hover:text-on-primary">
                  <Play className="ml-0.5 size-3.5" fill="currentColor" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {chapter.number} · {chapter.time}
                    {chapter.duration ? ` · ${chapter.duration}` : ''}
                  </span>
                  <span className="line-clamp-1 font-title text-title-md text-on-surface">
                    {chapter.title}
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-on-surface-variant transition-transform duration-state-change ease-state-change motion-safe:group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    ) : null;

  const moreEra = <EraMoreRow items={eraMoreItems} accent={accent} />;

  if (youtubeId) {
    return (
      <AppShell active="home" accent={accent}>
        <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-gutter-md pt-gutter-md pb-section sm:px-page-margin sm:pt-gutter-lg">
          <div className="mx-auto flex w-full max-w-[980px] flex-col gap-gutter-md sm:gap-gutter-lg">
            {topBar}

            <section
              aria-label="Player principal"
              className="relative mx-auto w-full"
              style={{
                maxWidth: 'min(100%, 980px, max(360px, calc((100dvh - 360px) * 16 / 9)))',
              }}
            >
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
                <YouTubePlayer videoId={youtubeId} title={film.title} />
              </div>
            </section>

            <section aria-labelledby="watch-title" className="flex flex-col gap-gutter-sm">
              {titleBlock}
              <WatchActions
                sharePath={`/watch/${film.slug}`}
                shareTitle={film.title}
                openHref={target.url}
                openLabel={openLabel}
                detailsHref={`/films/${film.slug}`}
                nextHref={nextFilm ? `/watch/${nextFilm.slug}` : undefined}
                nextLabel={nextFilm?.title}
              />
              {otherPlatformLinks}
              <p className="line-clamp-2 max-w-prose font-body text-body-md text-pretty text-on-surface-variant">
                {film.description}
              </p>
            </section>

            {trailerSection}

            {chapters.length > 0 ? (
              <div className="grid gap-gutter-lg lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
                {chaptersSection}
                {whereToWatch}
              </div>
            ) : (
              whereToWatch
            )}

            {moreEra}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="home" accent={accent}>
      <div className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-gutter-md pt-gutter-md pb-section sm:px-page-margin sm:pt-gutter-lg">
        <div className="mx-auto flex w-full max-w-[980px] flex-col gap-gutter-md sm:gap-gutter-lg">
          {topBar}

          <section
            aria-labelledby="watch-title"
            className="flex flex-col gap-gutter-md sm:gap-gutter-lg"
          >
            {titleBlock}

            <div className="grid gap-gutter-lg lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-start">
              <div
                className="relative overflow-hidden rounded-[24px] border border-white/10 bg-media"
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

              <div className="flex min-w-0 flex-col gap-gutter-sm">
                <p className="line-clamp-4 max-w-prose font-body text-body-md text-pretty text-on-surface-variant sm:text-body-lg">
                  {film.description}
                </p>
                <p className="max-w-prose font-label text-label-sm text-on-surface-variant">
                  {note}
                </p>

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
                </div>

                {otherPlatformLinks}

                <div className="pt-0.5">
                  <WatchActions
                    sharePath={`/watch/${film.slug}`}
                    shareTitle={film.title}
                    detailsHref={`/films/${film.slug}`}
                    nextHref={nextFilm ? `/watch/${nextFilm.slug}` : undefined}
                    nextLabel={nextFilm?.title}
                  />
                </div>
              </div>
            </div>
          </section>

          {trailerSection}
          {whereToWatch}
          {moreEra}
        </div>
      </div>
    </AppShell>
  );
}
