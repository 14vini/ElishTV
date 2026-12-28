'use client';

import { useEffect, useState } from 'react';
import { Check, Play, Plus } from 'lucide-react';
import { getEraAccent, type Film } from '@/lib/catalog';
import { cn, hexToRgba } from '@/lib/utils';
import Button from './Button';
import EraDitherGradient from './EraDitherGradient';

const AUTO_ADVANCE_MS = 6000;

export default function HeroCarousel({ slides }: { slides: Film[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [upNext, setUpNext] = useState<string[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isHovered || isFocusWithin || prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(intervalId);
  }, [slides.length, isHovered, isFocusWithin, prefersReducedMotion, resetToken]);

  if (slides.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, slides.length - 1);
  const activeFilm = slides[safeIndex];
  const accent = getEraAccent(activeFilm.eraId);

  const toggleUpNext = (slug: string) => {
    setUpNext((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  };

  const selectSlide = (index: number) => {
    setActiveIndex(index);
    setResetToken((token) => token + 1);
  };

  return (
    <>
    <section
      aria-label="Featured Concert Film"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(event) => {
        const nextFocused = event.relatedTarget;
        if (!(nextFocused instanceof Node) || !event.currentTarget.contains(nextFocused)) {
          setIsFocusWithin(false);
        }
      }}
      className="relative grid min-h-[540px] w-full overflow-hidden"
    >
      {slides.map((film, index) => {
        const isActive = index === safeIndex;
        const isAdded = upNext.includes(film.slug);

        return (
          <div
            key={film.slug}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}: ${film.title}`}
            aria-hidden={!isActive}
            inert={!isActive}
            className={cn(
              'relative col-start-1 row-start-1 flex w-full items-end transition-opacity duration-700 ease-out motion-reduce:transition-none',
              isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={film.image}
              alt={film.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-media via-media/45 to-media/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-media/85 via-media/35 to-transparent" />

            <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md pb-gutter-xl pt-gutter-xl sm:px-page-margin md:flex-row md:items-end md:justify-between">
              <div className="flex max-w-2xl flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media">
                    tv+
                  </span>
                  <span className="font-label text-label-md text-on-media-variant tabular-nums">
                    {film.type}
                    {film.type === 'Concert Film' ? ' · Live' : ''} · {film.year} · {film.duration}
                  </span>
                </div>

                <h1 className="font-display text-display-lg text-balance text-on-media drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
                  {film.title}
                </h1>

                <p className="max-w-prose font-body text-body-lg text-pretty text-on-media-variant">
                  {film.description}
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                  <Button href={`/watch/${film.slug}`}>
                    <Play className="size-5" fill="currentColor" aria-hidden="true" />
                    Play
                  </Button>
                  <Button href={`/films/${film.slug}`} variant="glassDark">
                    More Info
                  </Button>
                  <button
                    type="button"
                    aria-label="Add to Up Next"
                    aria-pressed={isAdded}
                    onClick={() => toggleUpNext(film.slug)}
                    className={cn(
                      'liquid-glass-dark inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      isAdded && 'border-white/40 bg-white/15',
                    )}
                  >
                    {isAdded ? (
                      <Check className="size-5" aria-hidden="true" />
                    ) : (
                      <Plus className="size-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pb-1" role="group" aria-label="Choose slide">
                {slides.map((slide, slideIndex) => {
                  const isDotActive = slideIndex === safeIndex;
                  return (
                    <button
                      key={slide.slug}
                      type="button"
                      onClick={() => selectSlide(slideIndex)}
                      aria-label={`Show slide ${slideIndex + 1}: ${slide.title}`}
                      aria-current={isDotActive ? 'true' : undefined}
                      className="inline-flex h-6 items-center justify-center px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'block h-1.5 rounded-full transition-all duration-state-change ease-state-change',
                          isDotActive
                            ? 'w-5 bg-white'
                            : 'w-1.5 bg-white/35 hover:bg-white/60',
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </section>
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 75% 45% at 50% -10%, ${hexToRgba(accent, 0.24)}, transparent 70%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 85% 25%, ${hexToRgba(accent, 0.14)}, transparent 55%)`,
        }}
      />
      <EraDitherGradient accent={accent} variant="ambient" />
    </div>
    </>
  );
}
