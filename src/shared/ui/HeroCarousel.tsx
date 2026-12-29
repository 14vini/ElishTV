'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { Check, ChevronLeft, ChevronRight, Play, Plus } from 'lucide-react';
import { getEraAccent, type Film } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import Button from './Button';

const AUTO_ADVANCE_MS = 6000;
const SWIPE_DISTANCE_PX = 48;
const SWIPE_FLICK_DISTANCE_PX = 24;
const SWIPE_FLICK_VELOCITY_PX_PER_MS = 0.5;
const DRAG_INTENT_PX = 10;

type SwipeState = {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  startTime: number;
  moved: boolean;
};

export default function HeroCarousel({ slides }: { slides: Film[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [upNext, setUpNext] = useState<string[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const wasPausedRef = useRef(false);
  const swipeRef = useRef<SwipeState | null>(null);
  const suppressClickRef = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);

  const isPaused = isHovered || isFocusWithin;

  // Home background follows the era of the active slide (smoothly via .era-surface).
  useEffect(() => {
    if (slides.length === 0) return;
    const slide = slides[Math.min(activeIndex, slides.length - 1)];
    const root = sectionRef.current?.closest<HTMLElement>('[data-era-surface]');
    if (root && slide) {
      root.style.setProperty('--era-accent', getEraAccent(slide.eraId));
    }
  }, [activeIndex, slides]);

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

  const goToSlide = (direction: 1 | -1) => {
    if (slides.length <= 1) return;
    selectSlide((safeIndex + direction + slides.length) % slides.length);
  };

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    suppressClickRef.current = false;
    if (slides.length <= 1) return;
    swipeRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - swipe.startX;
    const deltaY = event.clientY - swipe.startY;

    if (!swipe.moved) {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      if (absX < DRAG_INTENT_PX && absY < DRAG_INTENT_PX) return;
      // Vertical gesture: let the page scroll (touch uses `touch-action: pan-y`).
      if (absY >= absX) {
        swipeRef.current = null;
        return;
      }
      swipe.moved = true;
      suppressClickRef.current = true;
      // Capture only after a real drag starts so plain clicks still hit links/buttons.
      if (swipe.pointerType !== 'touch') {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Capture can fail if the pointer is no longer active.
        }
      }
    }

    if (swipe.pointerType !== 'touch') {
      event.preventDefault();
    }
  }

  function releaseCapture(section: HTMLElement, pointerId: number) {
    if (section.hasPointerCapture(pointerId)) {
      section.releasePointerCapture(pointerId);
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    swipeRef.current = null;
    releaseCapture(event.currentTarget, event.pointerId);

    if (!swipe.moved) return;

    const deltaX = event.clientX - swipe.startX;
    const deltaY = event.clientY - swipe.startY;
    const elapsed = Math.max(1, performance.now() - swipe.startTime);
    const velocity = Math.abs(deltaX) / elapsed;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const horizontalDominant = absX > absY * 1.2;
    const isDrag = absX >= SWIPE_DISTANCE_PX;
    const isFlick =
      absX >= SWIPE_FLICK_DISTANCE_PX &&
      velocity >= SWIPE_FLICK_VELOCITY_PX_PER_MS &&
      absX > absY * 1.5;

    if (horizontalDominant && (isDrag || isFlick)) {
      goToSlide(deltaX < 0 ? 1 : -1);
    }
    // `suppressClickRef` stays set so the click that follows this drag is swallowed.
  }

  function handlePointerCancel(event: PointerEvent<HTMLElement>) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    swipeRef.current = null;
    suppressClickRef.current = false;
    releaseCapture(event.currentTarget, event.pointerId);
  }

  function handleLostPointerCapture(event: PointerEvent<HTMLElement>) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    swipeRef.current = null;
    suppressClickRef.current = false;
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId || swipe.moved) return;
    swipeRef.current = null;
  }

  function handleClickCapture(event: MouseEvent<HTMLElement>) {
    // Keyboard-synthesized clicks have `detail === 0` and are never suppressed.
    if (!suppressClickRef.current || event.detail === 0) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(1);
    }
  }

  const heroArrowClass =
    'liquid-glass-dark pointer-events-none absolute top-1/2 z-20 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 text-on-media opacity-0 transition-[opacity,scale,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 hover:scale-105 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95 sm:size-11';

  return (
    <section
      ref={sectionRef}
      aria-label="Featured Concert Film"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={(event) => {
        // A pointer click that focuses the section itself shouldn't pause auto-advance;
        // keyboard focus (:focus-visible) and any inner control focus still do.
        const target = event.target as HTMLElement;
        if (target === event.currentTarget && !target.matches(':focus-visible')) return;
        setIsFocusWithin(true);
      }}
      onBlur={(event) => {
        const nextFocused = event.relatedTarget;
        if (!(nextFocused instanceof Node) || !event.currentTarget.contains(nextFocused)) {
          setIsFocusWithin(false);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handleLostPointerCapture}
      onPointerLeave={handlePointerLeave}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={handleClickCapture}
      className="group relative grid min-h-[560px] w-full touch-pan-y select-none overflow-hidden bg-background text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent md:min-h-[680px]"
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
              draggable={false}
              className={cn(
                'atv-kenburns absolute inset-0 h-full w-full object-cover',
                isActive && 'atv-kenburns-active',
              )}
              style={isActive && isPaused ? { animationPlayState: 'paused' } : undefined}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />

            <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md pb-gutter-xl pt-gutter-xl sm:px-page-margin md:flex-row md:items-end md:justify-between">
              <div
                key={isActive ? `copy-${safeIndex}` : 'copy-idle'}
                className={cn('flex max-w-2xl flex-col gap-gutter-md', isActive && 'atv-copy-enter')}
              >
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media">
                    tv+
                  </span>
                  <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {film.type}
                    {film.type === 'Concert Film' ? ' · Live' : ''} · {film.year} · {film.duration}
                  </span>
                </div>

                <h1 className="font-display text-display-lg text-balance text-on-surface">
                  {film.title}
                </h1>

                <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
                  {film.description}
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                  <Button href={`/watch/${film.slug}`}>
                    <Play className="size-5" fill="currentColor" aria-hidden="true" />
                    Play
                  </Button>
                  <Link
                    href={`/films/${film.slug}`}
                    className="inline-flex items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container/70 px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    More Info
                  </Link>
                  <button
                    type="button"
                    aria-label="Add to Up Next"
                    aria-pressed={isAdded}
                    onClick={() => toggleUpNext(film.slug)}
                    className={cn(
                      'inline-flex size-11 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container/70 text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      isAdded && 'bg-surface-container-highest',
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
                            ? 'w-8 bg-on-surface/25'
                            : 'w-1.5 bg-on-surface/30 hover:bg-on-surface/50',
                        )}
                      >
                        {isDotActive && showDotProgress ? (
                          <span
                            key={`${safeIndex}-${resetToken}`}
                            className="hero-dot-progress absolute inset-0 origin-left rounded-full bg-on-surface"
                            style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                          />
                        ) : isDotActive ? (
                          <span className="absolute inset-0 rounded-full bg-on-surface" />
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

      {slides.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Slide anterior"
            onClick={() => goToSlide(-1)}
            className={cn(heroArrowClass, 'left-2 sm:left-4')}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Próximo slide"
            onClick={() => goToSlide(1)}
            className={cn(heroArrowClass, 'right-2 sm:right-4')}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </>
      ) : null}
    </section>
  );
}
