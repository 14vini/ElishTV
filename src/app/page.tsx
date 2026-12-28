import AppShell from '@/shared/ui/AppShell';
import ContinueWatchingCard from '@/shared/ui/ContinueWatchingCard';
import HeroCarousel from '@/shared/ui/HeroCarousel';
import MediaCard from '@/shared/ui/MediaCard';
import PosterCard from '@/shared/ui/PosterCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import {
  eras,
  getContinueWatching,
  getFilm,
  getMusicVideos,
  getTopFilms,
  getTours,
  type Film,
} from '@/lib/catalog';

const tourOrder = [
  'hit-me-hard-and-soft-the-tour',
  'happier-than-ever-the-world-tour',
  'happier-than-ever-a-love-letter-to-los-angeles',
];

const tourMeta: Record<string, string> = {
  'hit-me-hard-and-soft-the-tour': '2024 — 2026 · Manchester 3D',
  'happier-than-ever-the-world-tour': '2022 — 2023 · The O2 London',
  'happier-than-ever-a-love-letter-to-los-angeles': '2021 · Hollywood Bowl',
};

export default function Home() {
  const heroSlides: Film[] = [];
  for (const film of [getFilm('hit-me-hard-and-soft-the-tour'), ...getTopFilms()]) {
    if (!film || heroSlides.some((slide) => slide.slug === film.slug)) {
      continue;
    }
    heroSlides.push(film);
    if (heroSlides.length === 5) {
      break;
    }
  }

  const continuing = getContinueWatching().slice(0, 3);
  const top = getTopFilms();
  const tours = getTours()
    .filter((film) => film.slug !== 'live-at-the-o2')
    .sort((a, b) => tourOrder.indexOf(a.slug) - tourOrder.indexOf(b.slug));
  const videos = getMusicVideos();

  return (
    <AppShell active="home">
      <HeroCarousel slides={heroSlides} />

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pb-section sm:px-page-margin">
        <section className="atv-reveal atv-delay-1 flex flex-col gap-gutter-md">
          <SectionHeader
            title="Continue Watching on Eilish TV+"
            href={continuing[0] ? `/films/${continuing[0].slug}` : '/search'}
          />
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {continuing.map((film) => (
              <ContinueWatchingCard key={film.slug} film={film} />
            ))}
          </div>
        </section>

        <section className="atv-reveal atv-delay-2 flex flex-col gap-gutter-md">
          <SectionHeader title="Top 5 on Eilish TV+" href="/search" />
          <div className="grid grid-cols-2 gap-gutter-lg sm:grid-cols-3 lg:grid-cols-5">
            {top.map((film, index) => (
              <PosterCard
                key={film.slug}
                href={`/films/${film.slug}`}
                image={film.image}
                imageAlt={film.imageAlt}
                title={film.title}
                subtitle={`${film.type} · ${film.year}`}
                rank={index + 1}
                align="center"
              />
            ))}
          </div>
        </section>

        <section className="atv-reveal atv-delay-3 flex flex-col gap-gutter-md">
          <SectionHeader title="Explore by Era" href="/eras" />
          <div className="grid grid-cols-2 gap-gutter-lg sm:grid-cols-4">
            {eras.map((era) => (
              <PosterCard
                key={era.id}
                href={`/eras?era=${era.id}`}
                image={era.image}
                imageAlt={era.imageAlt}
                title={era.title}
                subtitle={era.years}
                subtitleFirst
                subtitleTone="primary"
                badge="tv+"
              />
            ))}
          </div>
        </section>

        <section
          id="heading-tours"
          className="atv-reveal atv-delay-4 flex scroll-mt-20 flex-col gap-gutter-md"
        >
          <SectionHeader
            title="Make It a Concert Night"
            href={tours[0] ? `/films/${tours[0].slug}` : '/search'}
          />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((film) => (
              <MediaCard key={film.slug} film={film} meta={tourMeta[film.slug]} />
            ))}
          </div>
        </section>

        <section className="atv-reveal atv-delay-4 flex flex-col gap-gutter-md">
          <SectionHeader title="Iconic Music Videos" href="/search" />
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
            {videos.map((film) => (
              <MediaCard key={film.slug} film={film} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
