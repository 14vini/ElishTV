import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { getTours, notableShows, tours } from '@/lib/catalog';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!month) return String(year);
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

const tourMeta: Record<string, string> = {
  'hit-me-hard-and-soft-the-tour': '2024 — 2026 · Manchester 3D',
  'happier-than-ever-the-world-tour': '2022 — 2023 · The O2 London',
  'happier-than-ever-a-love-letter-to-los-angeles': '2021 · Hollywood Bowl',
  'live-at-the-o2': '2022 · The O2 London',
};

type Tour = (typeof tours)[number];

function TourCard({ tour }: { tour: Tour }) {
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex flex-col gap-gutter-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.image}
          alt={tour.imageAlt}
          className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        <div className="atv-sheen pointer-events-none absolute inset-0" />
      </div>
      <header className="flex flex-col gap-gutter-xs px-gutter-xs">
        <h3 className="font-title text-title-md text-on-surface">{tour.title}</h3>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums">
          {tour.years}
          {tour.shows ? ` · ${tour.shows} shows` : ''}
        </p>
      </header>
    </Link>
  );
}

export default function ToursPage() {
  const concertFilms = getTours();
  const announcedShows = notableShows.filter((show) => show.announced);
  const pastShows = notableShows
    .filter((show) => !show.announced)
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <AppShell active="tours">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-md text-on-surface">The Tours</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Todas as turnês de Billie Eilish, do EP à arena
          </p>
        </section>

        <section aria-label="Turnês" className="flex flex-col gap-gutter-md">
          <SectionHeader title="Turnês" aside={`${tours.length} Turnês`} />
          <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
            {tours.map((tour) => (
              <TourCard key={tour.slug} tour={tour} />
            ))}
          </div>
        </section>

        {announcedShows.length > 0 ? (
          <section aria-label="Próximos shows" className="flex flex-col gap-gutter-md">
            <SectionHeader title="Anunciados para 2027" aside={`${announcedShows.length} headliners`} />
            <ul className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
              {announcedShows.map((show) => (
                <li
                  key={`${show.date}-${show.title}`}
                  className="flex flex-col gap-gutter-xs rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md"
                >
                  <time dateTime={show.date} className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {formatDate(show.date)}
                  </time>
                  <h3 className="font-title text-title-md text-on-surface">{show.title}</h3>
                  <p className="font-label text-label-md text-on-surface-variant">{show.venue}</p>
                  <p className="font-body text-body-md text-on-surface-variant">{show.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-label="Shows e festivais" className="flex flex-col gap-gutter-md">
          <SectionHeader title="Shows e festivais" aside={`${pastShows.length} datas`} />
          <ol className="relative flex max-w-3xl flex-col gap-gutter-lg border-l border-outline-variant/40 pl-gutter-lg">
            {pastShows.map((show) => (
              <li key={`${show.date}-${show.title}`} className="flex flex-col gap-gutter-xs">
                <time dateTime={show.date} className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {formatDate(show.date)}
                </time>
                <h3 className="font-title text-title-md text-on-surface">{show.title}</h3>
                <p className="font-label text-label-md text-on-surface-variant">{show.venue}</p>
                <p className="font-body text-body-md text-on-surface-variant">{show.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Concert films" className="flex flex-col gap-gutter-md">
          <SectionHeader title="Concert films" aside={`${concertFilms.length} Films`} />
          <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
            {concertFilms.map((film) => (
              <MediaCard key={film.slug} film={film} meta={tourMeta[film.slug]} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
