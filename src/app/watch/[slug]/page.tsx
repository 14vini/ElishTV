import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight, ExternalLink, ListVideo, Play, Search } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import ContentRow from '@/shared/ui/ContentRow';
import MediaCard from '@/shared/ui/MediaCard';
import WatchActions from '@/shared/ui/WatchActions';
import YouTubePlayer from '@/shared/ui/YouTubePlayer';
import { getEra, getEraAccent, getFilm, getFilmsByEra, getWatchTarget } from '@/lib/catalog';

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
  const eraFilms = getFilmsByEra(film.eraId);
  const related = eraFilms.filter((item) => item.slug !== film.slug);
  const currentIndex = eraFilms.findIndex((item) => item.slug === film.slug);
  const nextFilm =
    eraFilms.length > 1 && currentIndex >= 0 ? eraFilms[(currentIndex + 1) % eraFilms.length] : undefined;
  const trailerId =
    target.trailerYoutubeId && target.trailerYoutubeId !== target.youtubeId ? target.trailerYoutubeId : undefined;
  const chapters = film.chapters ?? [];
  const isYoutube = target.kind === 'youtube' && Boolean(target.youtubeId);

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

  return (
    <AppShell active="home" accent={accent}>
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pt-gutter-md pb-section sm:px-page-margin sm:pt-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          <Link
            href={`/films/${film.slug}`}
            className="inline-flex w-fit items-center gap-gutter-xs rounded-sm font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Voltar aos detalhes
          </Link>

          {isYoutube && target.youtubeId ? (
            <section aria-label="Player" className="relative">
              <YouTubePlayer videoId={target.youtubeId} title={film.title} />
            </section>
          ) : (
            <section
              aria-label="Player"
              className="relative isolate flex min-h-[300px] w-full overflow-hidden rounded-xl border border-white/10 bg-media shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)] sm:aspect-video sm:min-h-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={film.image} alt={film.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
              <div
                className="absolute inset-0 bg-gradient-to-t from-media via-media/55 to-media/10"
                aria-hidden="true"
              />
              <div className="relative z-10 flex w-full flex-col items-start justify-end gap-gutter-sm p-gutter-md sm:gap-gutter-md sm:p-gutter-lg">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-media/60 px-3 py-1 font-label text-label-sm text-on-media backdrop-blur-sm">
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  {target.kind === 'external' ? `Onde assistir: ${target.platform}` : 'Busca no YouTube'}
                </span>
                <p className="max-w-xl font-body text-body-md text-on-media-variant sm:text-[16px] sm:leading-6">
                  {note}
                </p>
                <a
                  href={target.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 font-label text-label-lg text-media transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {target.label}
                  {target.kind === 'search' ? (
                    <Search className="size-4" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="size-4" aria-hidden="true" />
                  )}
                </a>
              </div>
            </section>
          )}
        </div>

        <section aria-labelledby="watch-title" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {era ? (
                <Link
                  href={`/eras?era=${film.eraId}`}
                  className="inline-flex w-fit items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant transition-colors hover:border-outline-variant/60 hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  {era.numeral} · {era.title}
                </Link>
              ) : null}
              <span className="rounded-full bg-surface-container-high px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">
                {target.platform}
              </span>
              {isYoutube ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-gutter-sm py-1 font-label text-label-sm text-accent">
                  <Play className="size-3" fill="currentColor" aria-hidden="true" />
                  Assistir aqui
                </span>
              ) : null}
            </div>

            <h1
              id="watch-title"
              className="font-display text-display-md text-balance text-on-surface"
            >
              {film.title}
            </h1>

            <p className="font-label text-label-md text-on-surface-variant tabular-nums">
              {film.year} · {film.type} · {film.duration}
              {film.venue ? ` · ${film.venue}` : ''}
            </p>

            <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
              {film.description}
            </p>
          </div>

          <WatchActions
            sharePath={`/watch/${film.slug}`}
            shareTitle={film.title}
            openHref={target.url}
            openLabel={openLabel}
            detailsHref={`/films/${film.slug}`}
            nextHref={nextFilm ? `/watch/${nextFilm.slug}` : undefined}
            nextLabel={nextFilm?.title}
          />
        </section>

        {trailerId ? (
          <section id="trailer" aria-labelledby="heading-trailer" className="flex scroll-mt-24 flex-col gap-gutter-md">
            <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
              <h2 id="heading-trailer" className="font-headline text-headline-md text-on-surface">
                Trailer oficial
              </h2>
              <span className="font-label text-label-md text-on-surface-variant">
                Player sob demanda · clique para carregar
              </span>
            </div>
            <div className="w-full max-w-[960px]">
              <YouTubePlayer videoId={trailerId} title={`Trailer oficial — ${film.title}`} />
            </div>
          </section>
        ) : null}

        {chapters.length > 0 ? (
          <div className="grid gap-gutter-lg lg:grid-cols-[minmax(0,1fr)_360px]">
            <section aria-labelledby="heading-chapters" className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 id="heading-chapters" className="font-headline text-headline-md text-on-surface">
                  Capítulos
                </h2>
                <Link
                  href={`/films/${film.slug}/player`}
                  className="inline-flex min-h-10 items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ListVideo className="size-4" aria-hidden="true" />
                  Abrir player com capítulos
                </Link>
              </div>
              <ol className="flex flex-col gap-1.5">
                {chapters.map((chapter) => (
                  <li key={chapter.number}>
                    <Link
                      href={`/films/${film.slug}/player`}
                      className="group flex items-center gap-gutter-sm rounded-lg border border-transparent bg-surface-container px-3 py-2.5 transition-colors hover:border-outline-variant/35 hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:gap-gutter-md sm:px-4"
                    >
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container-highest text-on-surface-variant transition-colors group-hover:bg-primary group-hover:text-on-primary">
                        <Play className="ml-0.5 size-4" fill="currentColor" aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          {chapter.number} · {chapter.time}
                          {chapter.duration ? ` · ${chapter.duration}` : ''}
                        </span>
                        <span className="line-clamp-1 font-title text-title-md text-on-surface">
                          {chapter.title}
                        </span>
                        {chapter.description ? (
                          <span className="line-clamp-1 font-body text-body-md text-on-surface-variant">
                            {chapter.description}
                          </span>
                        ) : null}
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

            <aside aria-labelledby="heading-where" className="flex h-fit flex-col gap-gutter-md">
              <h2 id="heading-where" className="font-headline text-headline-md text-on-surface">
                Onde assistir
              </h2>
              <dl className="flex flex-col gap-gutter-sm rounded-xl border border-outline-variant/25 bg-surface-container p-gutter-md">
                <div className="flex items-start justify-between gap-gutter-md">
                  <dt className="font-label text-label-sm text-on-surface-variant">Plataforma</dt>
                  <dd className="text-right font-title text-title-md text-on-surface">{target.platform}</dd>
                </div>
                <div className="flex items-start justify-between gap-gutter-md border-t border-outline-variant/15 pt-gutter-sm">
                  <dt className="font-label text-label-sm text-on-surface-variant">Reprodução</dt>
                  <dd className="text-right font-title text-title-md text-on-surface">{playbackLabel}</dd>
                </div>
                <div className="flex items-start justify-between gap-gutter-md border-t border-outline-variant/15 pt-gutter-sm">
                  <dt className="font-label text-label-sm text-on-surface-variant">
                    Link oficial verificado
                  </dt>
                  <dd className="text-right font-title text-title-md text-on-surface">
                    {target.verified ? 'Sim' : 'Não'}
                  </dd>
                </div>
              </dl>
              <p className="font-label text-label-sm text-on-surface-variant">
                {target.kind === 'youtube'
                  ? 'O vídeo é reproduzido aqui no Eilish TV+ pelo player incorporado do YouTube. Se preferir, use “Abrir no YouTube”.'
                  : target.kind === 'external'
                    ? `Este título está disponível na ${target.platform}. O botão abre o site oficial em outra aba.`
                    : 'Não encontramos um vídeo oficial incorporável para este título. Use a busca para ver opções no YouTube.'}
              </p>
            </aside>
          </div>
        ) : (
          <section aria-labelledby="heading-where" className="flex flex-col gap-gutter-md">
            <h2 id="heading-where" className="font-headline text-headline-md text-on-surface">
              Onde assistir
            </h2>
            <dl className="grid grid-cols-1 gap-gutter-md rounded-xl border border-outline-variant/25 bg-surface-container p-gutter-md sm:grid-cols-3">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Plataforma</dt>
                <dd className="font-title text-title-md text-on-surface">{target.platform}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Reprodução</dt>
                <dd className="font-title text-title-md text-on-surface">{playbackLabel}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">Link oficial verificado</dt>
                <dd className="font-title text-title-md text-on-surface">{target.verified ? 'Sim' : 'Não'}</dd>
              </div>
            </dl>
            <p className="max-w-prose font-label text-label-sm text-on-surface-variant">
              {target.kind === 'youtube'
                ? 'O vídeo é reproduzido aqui no Eilish TV+ pelo player incorporado do YouTube. Se preferir, use “Abrir no YouTube”.'
                : target.kind === 'external'
                  ? `Este título está disponível na ${target.platform}. O botão abre o site oficial em outra aba.`
                  : 'Não encontramos um vídeo oficial incorporável para este título. Use a busca para ver opções no YouTube.'}
            </p>
          </section>
        )}

        {related.length > 0 ? (
          <ContentRow title="Mais da era">
            {related.map((item) => (
              <MediaCard key={item.slug} film={item} />
            ))}
          </ContentRow>
        ) : null}
      </div>
    </AppShell>
  );
}
