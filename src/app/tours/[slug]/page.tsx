import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import EraDitherGradient from '@/shared/ui/EraDitherGradient';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import YouTubePreview from '@/shared/ui/YouTubePreview';
import { getEra, getEraAccent, getFilmsByEra, getTour } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { getTourPreview } from '@/lib/tour-previews';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!month) return String(year);
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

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
  const facts: { label: string; value: string }[] = [];
  if (tour.startDate) {
    facts.push({ label: 'Início', value: formatDate(tour.startDate) });
  }
  if (tour.endDate) {
    facts.push({ label: 'Encerramento', value: formatDate(tour.endDate) });
  }
  if (tour.shows) {
    facts.push({ label: 'Shows', value: String(tour.shows) });
  }
  facts.push({ label: 'Era', value: era?.title ?? tour.years });

  return (
    <AppShell active="tours" accent={accent}>
      <section
        className="atv-reveal relative flex min-h-[440px] w-full flex-col justify-end overflow-hidden"
        style={{ '--era-accent': accent } as React.CSSProperties}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tour.image} alt={tour.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
        {(() => {
          const preview = getTourPreview(tour.slug);
          return preview ? (
            <YouTubePreview
              videoId={preview.youtubeId}
              title={preview.label}
              active
              muted
              respectReducedMotion
              className="z-[1]"
            />
          ) : null;
        })()}
        <EraDitherGradient accent={accent} variant="overlay" className="z-[2] opacity-50" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-background via-background/70 to-background/20" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-sm px-gutter-md pt-gutter-lg pb-gutter-lg sm:px-page-margin">
          <Link
            href="/tours"
            className="inline-flex w-fit items-center gap-1 rounded-full border border-white/20 bg-media/40 px-gutter-md py-1.5 font-label text-label-md text-on-media transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Turnês
          </Link>

          <h1
            className={`text-balance text-display-md ${getEraTitleClass(tour.eraId)} drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]`}
            style={{ '--era-accent': accent } as React.CSSProperties}
          >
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

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md pt-gutter-lg pb-gutter-lg sm:px-page-margin">
        <section aria-label="Sobre a turnê" className="flex flex-col gap-gutter-sm">
          <dl className="grid grid-cols-2 gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="flex min-w-0 flex-col gap-0.5">
                <dt className="font-label text-label-sm text-on-surface-variant">{fact.label}</dt>
                <dd className="truncate font-title text-title-md text-on-surface tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
          {tour.highlights && tour.highlights.length > 0 ? (
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">Shows e marcos</h2>
              <ul className="grid gap-gutter-xs sm:grid-cols-2">
                {tour.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-gutter-sm rounded-md border border-outline-variant/25 bg-surface-container px-gutter-md py-2 font-body text-body-md text-on-surface"
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: accent }}
                      aria-hidden="true"
                    />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section aria-label="Filmes e vídeos desta era" className="flex flex-col gap-gutter-sm">
          <SectionHeader title="Filmes e vídeos desta era" aside={`${eraFilms.length} títulos`} />
          {eraFilms.length > 0 ? (
            <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 sm:gap-gutter-md lg:grid-cols-4">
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
          className="inline-flex min-h-10 w-fit items-center gap-1 rounded-full border border-outline-variant/25 bg-surface-container px-gutter-md font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Ver a era {era?.title ?? ''}
          <ChevronRight className="size-4 text-on-surface-variant" aria-hidden="true" />
        </Link>
      </div>
    </AppShell>
  );
}
