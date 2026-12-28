import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import EraDitherGradient from '@/shared/ui/EraDitherGradient';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { getEra, getEraAccent, getFilmsByEra, getTour } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTour(slug);
  return { title: tour ? `${tour.title} — Eilish TV+` : 'Eilish TV+' };
}

export default async function TourPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) notFound();

  const era = getEra(tour.eraId);
  const accent = getEraAccent(tour.eraId);
  const eraFilms = getFilmsByEra(tour.eraId);

  return (
    <AppShell active="tours" accent={accent}>
      <section className="atv-reveal relative flex min-h-[460px] w-full flex-col justify-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tour.image} alt={tour.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
        <EraDitherGradient accent={accent} variant="overlay" className="opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-md px-gutter-md pt-gutter-xl pb-gutter-xl sm:px-page-margin">
          <Link
            href="/tours"
            className="inline-flex w-fit items-center gap-gutter-xs rounded-full border border-white/20 bg-media/40 px-gutter-md py-2 font-label text-label-md text-on-media backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Turnês
          </Link>

          <h1 className="font-display text-display-lg text-balance text-on-surface drop-shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
            {tour.title}
          </h1>
          <p className="font-label text-label-md text-on-surface-variant tabular-nums">
            {tour.years}
            {era ? ` · ${era.title}` : ''}
          </p>
          <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
            {tour.description}
          </p>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pb-section sm:px-page-margin">
        <section aria-label="Filmes e vídeos desta era" className="flex flex-col gap-gutter-md">
          <SectionHeader title="Filmes e vídeos desta era" aside={`${eraFilms.length} títulos`} />
          {eraFilms.length > 0 ? (
            <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
              {eraFilms.map((film) => (
                <MediaCard key={film.slug} film={film} />
              ))}
            </div>
          ) : (
            <EmptyState title="Nenhum título nesta era ainda" />
          )}
        </section>

        <Link
          href={`/eras?era=${tour.eraId}`}
          className="inline-flex w-fit items-center gap-1 font-label text-label-lg text-on-surface transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Ver a era {era?.title ?? ''}
          <ChevronRight className="size-4 text-on-surface-variant" aria-hidden="true" />
        </Link>
      </div>
    </AppShell>
  );
}
