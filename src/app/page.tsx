import Link from 'next/link';
import { Play, Plus } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import Badge from '@/shared/ui/Badge';
import Button from '@/shared/ui/Button';
import MediaCard from '@/shared/ui/MediaCard';
import SectionHeader from '@/shared/ui/SectionHeader';
import {
  eras,
  getContinueWatching,
  getFilm,
  getMusicVideos,
  getTopFilms,
  getTours,
} from '@/lib/catalog';

export default function Home() {
  const hero = getFilm('hit-me-hard-and-soft-the-tour')!;
  const top = getTopFilms();
  const continuing = getContinueWatching();
  const tours = getTours();
  const videos = getMusicVideos();
  const tourMeta: Record<string, string> = {
    'hit-me-hard-and-soft-the-tour': '2024 — 2026 · Manchester 3D',
    'happier-than-ever-the-world-tour': '2022 — 2023 · The O2 London',
    'happier-than-ever-a-love-letter-to-los-angeles': '2021 · Hollywood Bowl',
  };

  return (
    <AppShell active="home">
      <section className="relative flex min-h-[420px] w-full items-end overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hero.image}
          alt={hero.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/45 to-transparent" />
        <div className="relative z-10 flex max-w-2xl flex-col gap-gutter-md p-gutter-xl">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Badge>{hero.badge}</Badge>
            <span className="font-label text-label-md text-on-surface-variant tabular-nums">
              {hero.year} · {hero.duration} · 4K Dolby Vision
            </span>
          </div>
          <h1 className="font-display text-display-lg text-balance text-on-surface">
            {hero.title}
          </h1>
          <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
            Co-directed by James Cameron and Billie Eilish. Experience the sold-out Manchester arena
            nights captured in 3D and Spatial Audio.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <Button href={`/films/${hero.slug}`}>
              <Play className="size-5" fill="currentColor" aria-hidden="true" />
              Play Film
            </Button>
            <Button href={`/films/${hero.slug}`} variant="surface">
              More Info
            </Button>
            <Button
              href={`/films/${hero.slug}`}
              variant="surface"
              aria-label="Add to My List"
              className="size-11 px-0 py-0"
            >
              <Plus className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <SectionHeader title="Top 5 on Eilish TV+" aside="Most Watched" />
        <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-5">
          {top.map((film, index) => (
            <MediaCard
              key={film.slug}
              film={film}
              rank={index + 1}
              meta={`${film.type} · ${film.year}`}
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <SectionHeader title="Continue Watching" aside="Up Next" />
        <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
          {continuing.map((film) => (
            <MediaCard
              key={film.slug}
              film={film}
              showProgress
              meta={`${film.type} · ${film.remaining}`}
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <SectionHeader
          title="Explore by Era"
          aside={
            <Link
              href="/eras"
              className="font-label text-label-lg text-primary transition-colors duration-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              See All Eras
            </Link>
          }
        />
        <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {eras.map((era) => (
            <Link
              key={era.id}
              href={`/eras?era=${era.id}`}
              className="group relative flex aspect-video items-end overflow-hidden rounded-lg border border-outline-variant/25 p-gutter-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={era.image}
                alt={era.imageAlt}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface/95 via-surface/40 to-transparent" />
              <div className="relative z-10 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-primary tabular-nums">
                  {era.years}
                </span>
                <h3 className="font-title text-title-md text-on-surface">{era.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="heading-tours" className="flex scroll-mt-24 flex-col gap-gutter-md">
        <SectionHeader title="The Tours" aside="Full Concerts" />
        <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((film) => (
            <MediaCard key={film.slug} film={film} meta={tourMeta[film.slug]} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <SectionHeader title="Iconic Music Videos" aside="4K Remastered" />
        <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {videos.map((film) => (
            <MediaCard key={film.slug} film={film} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
