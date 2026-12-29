'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Check, Play, Plus } from 'lucide-react';
import type { Film } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import Button from './Button';

const AUTO_ADVANCE_MS = 6000;

export default function HeroCarousel({ slides }: { slides: Film[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [upNext, setUpNext] = useState<string[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const wasPausedRef = useRef(false);

  const isPaused = isHovered || isFocusWithin;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // When hover/focus pauses the carousel, the auto-advance timer restarts from zero on resume;
  // bump resetToken so the active dot's progress bar restarts in sync with it.
  useEffect(() => {
    if (wasPausedRef.current && !isPaused) {
      setResetToken((token) => token + 1);
    }
    wasPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused || prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(intervalId);
  }, [slides.length, isPaused, prefersReducedMotion, resetToken]);

  if (slides.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, slides.length - 1);
  const showDotProgress = slides.length > 1 && !prefersReducedMotion;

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
      className="relative grid min-h-[560px] w-full overflow-hidden bg-media text-on-media md:min-h-[680px]"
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
              className={cn(
                'atv-kenburns absolute inset-0 h-full w-full object-cover',
                isActive && 'atv-kenburns-active',
              )}
              style={isActive && isPaused ? { animationPlayState: 'paused' } : undefined}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-media via-transparent to-transparent" />

            <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md pb-gutter-xl pt-gutter-xl sm:px-page-margin md:flex-row md:items-end md:justify-between">
              <div
                key={isActive ? `copy-${safeIndex}` : 'copy-idle'}
                className={cn('flex max-w-2xl flex-col gap-gutter-md', isActive && 'atv-copy-enter')}
              >
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media">
                    tv+
                  </span>
                  <span className="font-label text-label-md text-on-media-variant tabular-nums">
                    {film.type}
                    {film.type === 'Concert Film' ? ' · Live' : ''} · {film.year} · {film.duration}
                  </span>
                </div>

                <h1 className="font-display text-display-lg text-balance text-on-media">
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
                  <Link
                    href={`/films/${film.slug}`}
                    className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-gutter-lg py-3 font-label text-label-lg text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    More Info
                  </Link>
                  <button
                    type="button"
                    aria-label="Add to Up Next"
                    aria-pressed={isAdded}
                    onClick={() => toggleUpNext(film.slug)}
                    className={cn(
                      'inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      isAdded && 'bg-white/20',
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
                          'relative block h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isDotActive
                            ? 'w-8 bg-white/30'
                            : 'w-1.5 bg-white/35 hover:bg-white/60',
                        )}
                      >
                        {isDotActive && showDotProgress ? (
                          <span
                            key={`${safeIndex}-${resetToken}`}
                            className="hero-dot-progress absolute inset-0 origin-left rounded-full bg-white"
                            style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                          />
                        ) : isDotActive ? (
                          <span className="absolute inset-0 rounded-full bg-white" />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
