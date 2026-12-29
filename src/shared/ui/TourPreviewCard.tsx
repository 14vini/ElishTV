'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { getEraAccent, type Tour } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { getTourPreview } from '@/lib/tour-previews';
import { cn } from '@/lib/utils';
import YouTubePreview from './YouTubePreview';

const HOVER_DELAY_MS = 260;

/**
 * Card de turnê com prévia em vídeo (intro da turnê) ao passar o mouse/focar.
 * Em telas de toque, quando `autoPreviewOnTouch` está ativo, a prévia toca sozinha
 * no card mais visível da fileira (sem som) e para quando ele sai da tela.
 */
export default function TourPreviewCard({
  tour,
  autoPreviewOnTouch = false,
  className,
}: {
  tour: Tour;
  autoPreviewOnTouch?: boolean;
  className?: string;
}) {
  const preview = getTourPreview(tour.slug);
  const cardRef = useRef<HTMLAnchorElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [touchLike, setTouchLike] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia('(hover: none), (pointer: coarse)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setTouchLike(coarse.matches);
      setReducedMotion(reduced.matches);
    };
    update();
    coarse.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      coarse.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!autoPreviewOnTouch || !touchLike || reducedMotion || !preview || videoFailed) return;
    const element = cardRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const visible = entry.isIntersecting && entry.intersectionRatio >= 0.7;
          setInView(visible);
          if (visible) setVideoFailed(false);
        }
      },
      { threshold: [0, 0.7, 0.9] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [autoPreviewOnTouch, touchLike, reducedMotion, preview, videoFailed]);

  useEffect(
    () => () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    },
    [],
  );

  function startHoverPreview() {
    if (touchLike || !preview) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setVideoFailed(false);
      setHovered(true);
    }, HOVER_DELAY_MS);
  }

  function stopHoverPreview() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setHovered(false);
  }

  const active =
    Boolean(preview) &&
    !videoFailed &&
    (hovered || (autoPreviewOnTouch && touchLike && inView && !reducedMotion));

  const meta = [tour.years, tour.shows ? `${tour.shows} shows` : ''].filter(Boolean).join(' · ');

  return (
    <Link
      ref={cardRef}
      href={`/tours/${tour.slug}`}
      onMouseEnter={startHoverPreview}
      onMouseLeave={stopHoverPreview}
      onFocus={(event) => {
        if (event.currentTarget === event.target) startHoverPreview();
      }}
      onBlur={stopHoverPreview}
      style={{ '--era-accent': getEraAccent(tour.eraId) } as CSSProperties}
      className={cn(
        'group flex flex-col gap-gutter-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.image}
          alt={tour.imageAlt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        {preview ? (
          <YouTubePreview
            videoId={preview.youtubeId}
            title={preview.label}
            active={active}
            className="z-[2]"
          />
        ) : null}
        <div className="atv-sheen pointer-events-none absolute inset-0 z-[3]" />
        {preview ? (
          <>
            <span
              className={cn(
                'pointer-events-none absolute top-2 left-2 z-[4] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-media/75 px-2.5 py-1 font-label text-label-sm text-on-media transition-opacity duration-300',
                active ? 'opacity-100' : 'opacity-0',
              )}
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70 motion-reduce:hidden" />
                <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
              </span>
              Prévia em vídeo
            </span>
            <span
              className={cn(
                'pointer-events-none absolute right-2 bottom-2 z-[4] inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-media/65 text-on-media transition-opacity duration-300',
                active ? 'opacity-0' : 'opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0',
              )}
              aria-hidden="true"
            >
              <Play className="ml-0.5 size-4" fill="currentColor" />
            </span>
          </>
        ) : null}
      </div>
      <header className="flex flex-col gap-0.5 px-gutter-xs">
        <h3
          className={cn(
            'line-clamp-2 text-[19px] leading-[1.15] text-balance sm:text-[20px]',
            getEraTitleClass(tour.eraId),
          )}
        >
          {tour.title}
        </h3>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums">{meta}</p>
      </header>
    </Link>
  );
}
