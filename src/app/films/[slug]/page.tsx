import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, MoreHorizontal, UnfoldVertical } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import DetailTopControls from '@/shared/ui/DetailTopControls';
import FilmActions from '@/shared/ui/FilmActions';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { films, getEra, getEraAccent, getFilm, getWatchTarget } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return { title: film ? `${film.title} — Eilish TV+` : 'Eilish TV+' };
}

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
  const related = films.filter((item) => item.slug !== film.slug && item.eraId === film.eraId).slice(0, 3);
  const target = getWatchTarget(film);

  return (
    <AppShell active="home" accent={getEraAccent(film.eraId)}>
      <section
        aria-label="Visão geral do filme"
        className="atv-reveal relative flex min-h-[500px] w-full flex-col justify-between overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={film.image}
          alt={film.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-media via-media/55 to-media/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-media/90 via-media/45 to-transparent" />

        <DetailTopControls title={film.title} />

        <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-end gap-gutter-xl px-gutter-md pb-gutter-xl sm:px-page-margin lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-md lg:col-span-8">
            <h1 className="font-display text-display-lg text-balance text-on-media drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
              {film.title}
            </h1>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-md text-on-media-variant tabular-nums">
                {film.type}
                {film.type === 'Concert Film' ? ' · Live' : ''} · {film.year} · {film.duration}
              </span>
              <span className="rounded-sm bg-media px-1.5 py-0.5 font-label text-label-sm text-on-media">
                tv+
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

            <FilmActions slug={film.slug} trailerYoutubeId={target.trailerYoutubeId} />
          </div>

          <div className="flex flex-col justify-end gap-gutter-xs lg:col-span-4 lg:items-end lg:text-right">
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

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pb-section sm:px-page-margin">
        {film.chapters?.length ? (
          <section
            aria-labelledby="heading-chapters"
            className="atv-reveal atv-delay-1 flex flex-col gap-gutter-md"
          >
            <div className="inline-flex items-center gap-1 text-on-surface">
              <h2 id="heading-chapters" className="font-headline text-headline-md">
                Capítulos
              </h2>
              <UnfoldVertical className="size-5 text-on-surface-variant" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 items-stretch gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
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
                      className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-1 p-gutter-md">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant">
                        {chapter.number} · {chapter.time}
                      </span>
                      <h3 className="font-title text-title-md text-on-surface">{chapter.title}</h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {chapter.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-gutter-sm text-on-surface-variant">
                      <span className="font-label text-label-sm tabular-nums">
                        ▶ {chapter.duration ?? chapter.time}
                      </span>
                      <MoreHorizontal className="size-4" aria-hidden="true" />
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
            className="atv-reveal atv-delay-2 flex flex-col gap-gutter-md"
          >
            <div className="inline-flex items-center gap-1 text-on-surface">
              <h2 id="heading-credits" className="font-headline text-headline-md">
                Elenco e equipe
              </h2>
              <ChevronRight className="size-5 text-on-surface-variant" aria-hidden="true" />
            </div>

            <div className="flex flex-wrap gap-gutter-xl">
              {film.cast.map((credit) => (
                <div
                  key={credit.name}
                  className="flex w-32 flex-col items-center gap-gutter-sm text-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={credit.image ?? film.image}
                    alt={credit.name}
                    className="h-24 w-24 rounded-full border border-outline-variant/25 object-cover"
                  />
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface">{credit.name}</span>
                    <span className="font-label text-label-md text-on-surface-variant">
                      {credit.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section
          aria-label="Reprodução e acessibilidade"
          className="atv-reveal atv-delay-3 grid grid-cols-1 gap-gutter-lg md:grid-cols-2"
        >
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">Como assistir</h2>
            <Link
              href={`/watch/${film.slug}`}
              className="flex items-center gap-gutter-md rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-white/15 bg-media">
                <span className="font-label text-label-md text-on-media">tv+</span>
              </div>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface">Assistir no Eilish TV+</span>
                <span className="font-label text-label-md text-on-surface-variant">
                  Incluído · 4K Dolby Vision · Spatial Audio
                </span>
              </div>
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-sm">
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
                  English (CC, SDH), Portuguese (Brazil), Spanish
                </span>
              </div>
            </div>
          </div>
        </section>

        {related.length > 0 ? (
          <section
            aria-label={era ? `Mais de ${era.title}` : 'Mais desta era'}
            className="atv-reveal atv-delay-4 flex flex-col gap-gutter-md"
          >
            <SectionHeader title="Mais desta era" />
            <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
              {related.map((item) => (
                <MediaCard key={item.slug} film={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
