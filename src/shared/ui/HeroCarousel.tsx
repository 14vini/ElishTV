'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Play, Volume2 } from 'lucide-react';
import { getEraAccent, getFilmArtwork, getWatchTarget, type Film } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { cn } from '@/lib/utils';
import Button from './Button';
import { useEraAccent } from './EraSurface';
import YouTubePreview, {
  type PreviewStatus,
  type YouTubePreviewHandle,
} from './YouTubePreview';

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

function handleHeroArtworkError(
  event: SyntheticEvent<HTMLImageElement>,
  film: Film,
  fallbackSrc?: string,
) {
  const img = event.currentTarget;
  const step = img.dataset.fallback ?? '0';
  if (fallbackSrc && step === '0') {
    img.dataset.fallback = '1';
    img.src = fallbackSrc;
  } else if (step !== '2') {
    img.dataset.fallback = '2';
    img.src = film.image;
  }
}

export default function HeroCarousel({ slides }: { slides: Film[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>('idle');
  const swipeRef = useRef<SwipeState | null>(null);
  const suppressClickRef = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);
  const activePreviewRef = useRef<YouTubePreviewHandle>(null);

  // Home background follows the era of the active slide (smoothly via .era-surface).
  const activeSlide = slides[Math.min(activeIndex, Math.max(slides.length - 1, 0))];
  useEraAccent(activeSlide ? getEraAccent(activeSlide.eraId) : undefined);

  useEffect(() => {
    if (slides.length === 0) return;
    const film = slides[Math.min(activeIndex, slides.length - 1)];
    const target = getWatchTarget(film);
    const hasPreview = Boolean(target.youtubeId ?? target.trailerYoutubeId);
    setPreviewStatus(hasPreview ? 'loading' : 'idle');
  }, [activeIndex, slides]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // O carrossel sempre avança sozinho (como na Netflix); só para em reduced-motion.
  useEffect(() => {
    if (slides.length <= 1 || prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(intervalId);
  }, [slides.length, prefersReducedMotion, resetToken]);

  if (slides.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, slides.length - 1);
  const showDotProgress = slides.length > 1 && !prefersReducedMotion;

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
    'liquid-glass-dark pointer-events-none absolute top-1/2 z-20 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 text-on-media opacity-0 transition-[opacity,scale,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 hover:scale-105 hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95 sm:size-10';

  return (
    <section
      ref={sectionRef}
      aria-label="Filme em destaque"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handleLostPointerCapture}
      onPointerLeave={handlePointerLeave}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={handleClickCapture}
      className="group relative grid min-h-[470px] w-full touch-pan-y select-none overflow-hidden bg-media text-on-media focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent md:min-h-[620px] lg:min-h-[660px]"
    >
      {slides.map((film, index) => {
        const isActive = index === safeIndex;
        const artwork = getFilmArtwork(film);
        const target = getWatchTarget(film);
        const previewId = target.youtubeId ?? target.trailerYoutubeId;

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
              src={artwork.src}
              alt={film.imageAlt}
              draggable={false}
              onError={(event) => handleHeroArtworkError(event, film, artwork.fallbackSrc)}
              className={cn(
                'atv-kenburns absolute inset-0 h-full w-full object-cover',
                isActive && 'atv-kenburns-active',
              )}
            />
            {previewId ? (
              <YouTubePreview
                ref={isActive ? activePreviewRef : undefined}
                videoId={previewId}
                title={film.title}
                active={isActive}
                respectReducedMotion
                className="z-[1]"
                onStatusChange={(status) => {
                  if (isActive) setPreviewStatus(status);
                }}
              />
            ) : null}
            {/* Scrim preto e curto: o vídeo fica limpo no topo/centro e só a base escurece para o texto. */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-24 bg-gradient-to-b from-black/45 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[82%] bg-gradient-to-t from-black/92 via-black/48 to-transparent sm:h-[70%] sm:via-black/35" />
            <div className="pointer-events-none absolute inset-y-0 left-0 z-[2] hidden w-[60%] bg-gradient-to-r from-black/70 via-black/28 to-transparent md:block" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-14 bg-gradient-to-t from-background to-transparent" />

            <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col gap-3 px-gutter-md pb-gutter-lg pt-gutter-xl sm:px-page-margin md:flex-row md:items-end md:justify-between md:gap-gutter-lg md:pb-gutter-xl">
              <div
                key={isActive ? `copy-${safeIndex}` : 'copy-idle'}
                className={cn(
                  'flex max-w-3xl flex-col gap-3 sm:gap-4',
                  isActive && 'atv-copy-enter',
                )}
              >
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media">
                    tv+
                  </span>
                  <span className="font-label text-label-md text-white/78 tabular-nums">
                    {film.type}
                    {film.type === 'Concert Film' ? ' · Live' : ''} · {film.year} · {film.duration}
                  </span>
                  {isActive && previewId && (previewStatus === 'playing' || previewStatus === 'muted') ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-media/70 px-2.5 py-1 font-label text-label-sm text-on-media">
                      <Volume2 className="size-3.5" aria-hidden="true" />
                      Prévia em vídeo
                    </span>
                  ) : null}
                </div>

                <h1
                  className={cn('hero-era-title', getEraTitleClass(film.eraId))}
                  style={{ '--era-accent': getEraAccent(film.eraId) } as CSSProperties}
                >
                  {film.title}
                </h1>

                <p className="max-w-prose font-body text-body-md text-pretty text-white/82 sm:text-body-lg">
                  {film.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button href={`/films/${film.slug}#player`} className="gap-2 px-5 py-2.5">
                    <Play className="size-4" fill="currentColor" aria-hidden="true" />
                    Play
                  </Button>
                  <Link
                    href={`/films/${film.slug}`}
                    className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-2.5 font-label text-label-lg text-on-media backdrop-blur-sm transition-colors duration-state-change ease-state-change hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    More Info
                  </Link>
                  {isActive && previewId && (previewStatus === 'blocked' || previewStatus === 'muted') ? (
                    <button
                      type="button"
                      onClick={() => activePreviewRef.current?.enableSound()}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-media/85 px-5 py-2.5 font-label text-label-lg text-on-media backdrop-blur-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Volume2 className="size-4" aria-hidden="true" />
                      Ativar som
                    </button>
                  ) : null}
                </div>
              </div>

              <div
                className="pointer-events-auto flex items-center gap-1.5 pb-1"
                role="group"
                aria-label="Escolher slide"
              >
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
                            ? 'w-8 bg-white/25'
                            : 'w-1.5 bg-white/35 hover:bg-white/60',
                        )}
                      >
                        {isDotActive && showDotProgress ? (
                          <span
                            key={`${safeIndex}-${resetToken}`}
                            className="hero-dot-progress absolute inset-0 origin-left rounded-full bg-white"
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
