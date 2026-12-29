import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Play, UnfoldVertical } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import FilmActions from '@/shared/ui/FilmActions';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { films, getEra, getEraAccent, getFilm, getFilmArtwork, getWatchTarget } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import FilmArtwork from './FilmArtwork';
import FilmTopControls from './FilmTopControls';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return { title: film ? `${film.title} — Eilish TV+` : 'Eilish TV+' };
}

const TYPE_LABEL: Record<string, string> = {
  'Concert Film': 'Filme de show',
  'Music Video': 'Clipe',
  Documentary: 'Documentário',
  'Live Session': 'Sessão ao vivo',
  'Awards Performance': 'Performance em premiação',
  Interview: 'Entrevista',
};

function chapterImage(title: string, fallback: string): string {
  if (title.includes('CHIHIRO')) return '/images/f1e546c3bc.jpg';
  if (title.includes('LUNCH')) return fallback;
  if (title.includes('Made For')) return '/images/6975f4ff4b.jpg';
  if (title.includes('BIRDS')) return '/images/d109da1200.jpg';
  return fallback;
}

export default async function FilmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  const era = getEra(film.eraId);
  const accent = getEraAccent(film.eraId);
  const related = films.filter((item) => item.slug !== film.slug && item.eraId === film.eraId).slice(0, 3);
  const target = getWatchTarget(film);
  const artwork = getFilmArtwork(film, target);
  const trailerYoutubeId =
    target.trailerYoutubeId && target.trailerYoutubeId !== target.youtubeId
      ? target.trailerYoutubeId
      : undefined;

  return (
    <AppShell active="home" accent={accent}>
      <section
        aria-label="Visão geral do filme"
        className="atv-reveal relative flex min-h-[440px] w-full flex-col justify-between overflow-hidden"
        style={{ '--era-accent': accent } as React.CSSProperties}
      >
        <FilmArtwork
          src={artwork.src}
          fallbackSrc={artwork.fallbackSrc}
          finalFallback={film.image}
          alt={film.imageAlt}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-media via-media/60 to-media/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-media/90 via-media/50 to-transparent" />

        <FilmTopControls title={film.title} />

        <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-end gap-gutter-lg px-gutter-md pt-gutter-lg pb-gutter-lg sm:px-page-margin lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-gutter-sm lg:col-span-8">
            <h1
              className={`text-balance text-display-md ${getEraTitleClass(film.eraId)} drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]`}
              style={{ '--era-accent': accent } as React.CSSProperties}
            >
              {film.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-md text-on-media-variant tabular-nums">
                {TYPE_LABEL[film.type] ?? film.type} · {film.year} · {film.duration}
              </span>
              <span className="rounded-full border border-white/20 bg-media/75 px-2.5 py-0.5 font-label text-label-sm text-on-media">
                {target.platform}
              </span>
              {film.formats.map((format) => (
                <span
                  key={format}
                  className="rounded-sm border border-white/25 px-1.5 py-0.5 font-label text-label-sm text-on-media-variant"
                >
                  {format}
                </span>
              ))}
              <span className="rounded-sm border border-white/25 px-1.5 py-0.5 font-label text-label-sm text-on-media-variant">
                SDH
              </span>
            </div>

            <p className="max-w-prose font-body text-body-lg text-pretty text-on-media-variant">
              {film.description}
            </p>

            <FilmActions slug={film.slug} trailerYoutubeId={trailerYoutubeId} />
          </div>

          <div className="flex flex-col justify-end gap-0.5 lg:col-span-4 lg:items-end lg:text-right">
            {film.directors ? (
              <span className="font-label text-label-md text-on-media-variant">
                Direção: {film.directors}
              </span>
            ) : null}
            {film.venue ? (
              <span className="font-label text-label-md text-on-media-variant">
                Local: {film.venue}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md pt-gutter-lg pb-gutter-lg sm:px-page-margin">
        {film.chapters?.length ? (
          <section
            aria-labelledby="heading-chapters"
            className="atv-reveal atv-delay-1 flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-1.5 text-on-surface">
              <h2 id="heading-chapters" className="font-headline text-headline-md">
                Capítulos
              </h2>
              <UnfoldVertical className="size-4 text-on-surface-variant" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 items-stretch gap-gutter-sm sm:grid-cols-3 lg:grid-cols-4">
              {film.chapters.map((chapter) => (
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
          aria-label="Reprodução e acessibilidade"
          className="atv-reveal atv-delay-3 grid grid-cols-1 gap-gutter-md md:grid-cols-2"
        >
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Como assistir</h2>
            <Link
              href={`/watch/${film.slug}`}
              className="flex items-center gap-gutter-md rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/15 bg-media">
                <span className="font-label text-label-md text-on-media">tv+</span>
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="font-title text-title-md text-on-surface">Assistir no Eilish TV+</span>
                <span className="font-label text-label-md text-on-surface-variant">
                  Incluído · 4K Dolby Vision · Spatial Audio
                </span>
              </div>
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">
              Idiomas &amp; acessibilidade
            </h2>
            <div className="flex flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md">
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
          </div>
        </section>

        {related.length > 0 ? (
          <section
            aria-label={era ? `Mais de ${era.title}` : 'Mais desta era'}
            className="atv-reveal atv-delay-4 flex flex-col gap-gutter-sm"
          >
            <SectionHeader title="Mais desta era" />
            <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 sm:gap-gutter-md lg:grid-cols-4">
              {related.map((item) => (
                <MediaCard key={item.slug} film={item} className="h-full" />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
