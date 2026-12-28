import AppShell from '@/shared/ui/AppShell';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import { getTours } from '@/lib/catalog';

const tourMeta: Record<string, string> = {
  'hit-me-hard-and-soft-the-tour': '2024 — 2026 · Manchester 3D',
  'happier-than-ever-the-world-tour': '2022 — 2023 · The O2 London',
  'happier-than-ever-a-love-letter-to-los-angeles': '2021 · Hollywood Bowl',
  'live-at-the-o2': '2022 · The O2 London',
};

export default function ToursPage() {
  const tours = getTours();

  return (
    <AppShell active="tours">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-md text-on-surface">The Tours</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Full-length concert films from every arena and festival stage.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="Full Concerts" aside={`${tours.length} Films`} />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((film) => (
              <MediaCard key={film.slug} film={film} meta={tourMeta[film.slug]} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
