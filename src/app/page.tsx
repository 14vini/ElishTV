import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import ContentRow from '@/shared/ui/ContentRow';
import HeroCarousel from '@/shared/ui/HeroCarousel';
import MediaCard from '@/shared/ui/MediaCard';
import {
  eras,
  films,
  getContinueWatching,
  getFilm,
  getMusicVideos,
  getTopFilms,
  getTours,
  type Film,
} from '@/lib/catalog';

const tourOrder = [
  'hit-me-hard-and-soft-the-tour',
  'live-at-the-o2',
  'happier-than-ever-a-love-letter-to-los-angeles',
];

const tourMeta: Record<string, string> = {
  'hit-me-hard-and-soft-the-tour': '2024 — 2026 · Manchester 3D',
  'live-at-the-o2': '2023 · The O2 London',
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

  const continuing = getContinueWatching();
  const top = getTopFilms().slice(0, 10);
  const tours = getTours().sort(
    (a, b) => tourOrder.indexOf(a.slug) - tourOrder.indexOf(b.slug),
  );
  const videos = getMusicVideos();
  const interviews = films.filter((film) => film.type === 'Interview');

  return (
    <AppShell active="home" overHero>
      <HeroCarousel slides={heroSlides} />

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pb-section sm:px-page-margin">
        <ContentRow title="Continuar assistindo">
          {continuing.map((film) => (
            <MediaCard key={film.slug} film={film} showProgress />
          ))}
        </ContentRow>

        <ContentRow title="Top 10 no Eilish TV+">
          {top.map((film, index) => (
            <MediaCard key={film.slug} film={film} rank={index + 1} />
          ))}
        </ContentRow>

        <ContentRow title="Turnês e concertos" href="/tours">
          {tours.map((film) => (
            <MediaCard key={film.slug} film={film} meta={tourMeta[film.slug]} />
          ))}
        </ContentRow>

        <ContentRow title="Videoclipes" href="/search">
          {videos.map((film) => (
            <MediaCard key={film.slug} film={film} />
          ))}
        </ContentRow>

        <ContentRow title="Entrevistas" href="/search">
          {interviews.map((film) => (
            <MediaCard key={film.slug} film={film} />
          ))}
        </ContentRow>

        <ContentRow title="Explorar por era" href="/eras">
          {eras.map((era) => (
            <Link
              key={era.id}
              href={`/eras?era=${era.id}`}
              className="group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={era.image}
                  alt={era.imageAlt}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                />
                <div className="atv-sheen pointer-events-none absolute inset-0" />
              </div>
              <div className="flex flex-col gap-gutter-xs px-gutter-xs">
                <h3 className="line-clamp-1 font-title text-title-md text-on-surface">{era.title}</h3>
                <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {era.numeral} · {era.years}
                </p>
              </div>
            </Link>
          ))}
        </ContentRow>
      </div>
    </AppShell>
  );
}
