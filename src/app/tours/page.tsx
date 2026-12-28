import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { getTours, tours } from '@/lib/catalog';

const tourMeta: Record<string, string> = {
  'hit-me-hard-and-soft-the-tour': '2024 — 2026 · Manchester 3D',
  'happier-than-ever-the-world-tour': '2022 — 2023 · The O2 London',
  'happier-than-ever-a-love-letter-to-los-angeles': '2021 · Hollywood Bowl',
  'live-at-the-o2': '2022 · The O2 London',
};

export default function ToursPage() {
  const concertFilms = getTours();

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
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((tour) => (
              <Link
                key={tour.slug}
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
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">{tour.years}</p>
                  <p className="line-clamp-3 font-body text-body-md text-on-surface-variant">
                    {tour.description}
                  </p>
                </header>
              </Link>
            ))}
          </div>
        </section>

        <section aria-label="Concert films" className="flex flex-col gap-gutter-md">
          <SectionHeader title="Concert films" aside={`${concertFilms.length} Films`} />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {concertFilms.map((film) => (
              <MediaCard key={film.slug} film={film} meta={tourMeta[film.slug]} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
