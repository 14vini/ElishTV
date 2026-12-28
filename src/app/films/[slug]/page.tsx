import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import Badge from '@/shared/ui/Badge';
import Button from '@/shared/ui/Button';
import FilmActions from '@/shared/ui/FilmActions';
import MediaCard from '@/shared/ui/MediaCard';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';
import SectionHeader from '@/shared/ui/SectionHeader';
import { films, getEra, getFilm } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return { title: film ? `${film.title} — Eilish TV+` : 'Eilish TV+' };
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

  return (
    <AppShell active="home">
      <section className="relative w-full overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={film.image}
          alt={film.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface/95 via-surface/55 to-transparent" />
        <div className="relative z-10 flex w-full flex-col gap-gutter-md p-gutter-xl">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-gutter-xs font-label text-label-md text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>

          <div className="grid grid-cols-1 items-end gap-gutter-xl lg:grid-cols-12">
            <div className="flex flex-col gap-gutter-md lg:col-span-7">
              <h1 className="font-display text-display-lg text-balance text-on-surface">
                {film.title}
              </h1>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {film.type} · {film.year} · {film.duration}
                </span>
                {film.formats.map((format) => (
                  <Badge key={format}>{format}</Badge>
                ))}
              </div>
              <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
                {film.description}
              </p>
              <FilmActions title={film.title} />
            </div>

            <div className="flex flex-col items-end gap-gutter-sm text-right lg:col-span-5">
              {film.directors ? (
                <span className="font-label text-label-md text-on-surface-variant">
                  Directors: {film.directors}
                </span>
              ) : null}
              {film.venue ? (
                <span className="font-label text-label-md text-on-surface-variant">
                  Venue: {film.venue}
                </span>
              ) : null}
              {era ? (
                <Button href={`/eras?era=${era.id}`} variant="surface">
                  {era.title}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {film.chapters?.length ? (
        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="Setlist Chapters" />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
            {film.chapters.map((chapter) => (
              <Panel key={chapter.number} className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-primary tabular-nums">
                  {chapter.number} · {chapter.time}
                </span>
                <h3 className="font-title text-title-md text-on-surface">{chapter.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {chapter.description}
                </p>
              </Panel>
            ))}
          </div>
        </section>
      ) : null}

      {film.cast?.length ? (
        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="Cast & Crew" />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-3">
            {film.cast.map((credit) => (
              <Row key={credit.name} className="rounded-md border border-outline-variant/25 bg-surface-container-low p-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">{credit.name}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{credit.role}</p>
                </div>
              </Row>
            ))}
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="More from This Era" />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <MediaCard key={item.slug} film={item} />
            ))}
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}
