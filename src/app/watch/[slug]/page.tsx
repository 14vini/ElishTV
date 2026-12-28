import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ExternalLink, Search } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { getEra, getEraAccent, getFilm, getFilmsByEra, getWatchTarget } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return { title: film ? `Assistir ${film.title} — Eilish TV+` : 'Eilish TV+' };
}

const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-gutter-xs rounded-full bg-primary px-gutter-lg py-2 font-label text-label-lg text-on-primary transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-gutter-xs rounded-full border border-outline-variant/25 bg-surface-container px-gutter-lg py-2 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

function Embed({ src, title }: { src: string; title: string }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-media">
      <iframe
        src={src}
        title={title}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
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
  const related = getFilmsByEra(film.eraId).filter((item) => item.slug !== film.slug);
  const note =
    target.kind === 'external'
      ? 'Este conteúdo toca na plataforma oficial.'
      : 'Ainda não temos o link oficial verificado para este título.';

  return (
    <AppShell active="home" accent={accent}>
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pt-gutter-lg pb-section sm:px-page-margin">
        <Link
          href={`/films/${film.slug}`}
          className="inline-flex w-fit items-center gap-gutter-xs rounded-sm font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Voltar aos detalhes
        </Link>

        <header className="flex flex-col gap-gutter-sm">
          {era ? (
            <span className="inline-flex w-fit items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">
              <span className="size-2 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
              {era.numeral} · {era.title}
            </span>
          ) : null}
          <h1 className="font-display text-display-md text-balance text-on-surface">{film.title}</h1>
          <p className="font-label text-label-md text-on-surface-variant tabular-nums">
            {film.year} · {film.type} · {film.duration}
          </p>
          <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
            {film.description}
          </p>
          <p className="font-label text-label-md text-on-surface">Disponível em: {target.platform}</p>
        </header>

        {target.kind === 'youtube' && target.youtubeId ? (
          <section aria-label="Player" className="flex flex-col gap-gutter-md">
            <Embed
              src={`https://www.youtube-nocookie.com/embed/${target.youtubeId}`}
              title={`${film.title} — YouTube`}
            />
            <div>
              <a
                href={target.url}
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryButton}
              >
                Abrir no YouTube
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </div>
          </section>
        ) : (
          <section
            aria-label="Player"
            className="relative isolate flex min-h-[320px] overflow-hidden rounded-lg border border-outline-variant/25 bg-media sm:min-h-[420px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={film.image} alt={film.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-media via-media/60 to-media/20" />
            <div className="relative z-10 flex w-full flex-col items-start justify-end gap-gutter-md p-gutter-lg">
              <p className="font-body text-body-md text-on-media-variant">{note}</p>
              <a
                href={target.url}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryButton}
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

        {target.trailerYoutubeId ? (
          <section aria-labelledby="heading-trailer" className="flex flex-col gap-gutter-md">
            <h2 id="heading-trailer" className="font-headline text-headline-md text-on-surface">
              Trailer oficial
            </h2>
            <Embed
              src={`https://www.youtube-nocookie.com/embed/${target.trailerYoutubeId}`}
              title={`Trailer oficial — ${film.title}`}
            />
          </section>
        ) : null}

        <section aria-labelledby="heading-where" className="flex flex-col gap-gutter-md">
          <h2 id="heading-where" className="font-headline text-headline-md text-on-surface">
            Onde assistir
          </h2>
          <dl className="grid grid-cols-1 gap-gutter-md rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md sm:grid-cols-2">
            <div className="flex flex-col">
              <dt className="font-label text-label-sm text-on-surface-variant">Plataforma</dt>
              <dd className="font-title text-title-md text-on-surface">{target.platform}</dd>
            </div>
            <div className="flex flex-col">
              <dt className="font-label text-label-sm text-on-surface-variant">Link oficial verificado</dt>
              <dd className="font-title text-title-md text-on-surface">
                {target.verified ? 'Sim' : 'Não'}
              </dd>
            </div>
          </dl>
        </section>

        {related.length > 0 ? (
          <section aria-label="Mais da era" className="flex flex-col gap-gutter-md">
            <SectionHeader title="Mais da era" />
            <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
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
