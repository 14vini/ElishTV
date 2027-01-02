'use client';

import { useEffect, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react';
import Link from 'next/link';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { getEraAccent, type Tour } from '@/lib/catalog';
import { getEraTitleClass } from '@/lib/era-brand';
import { getTourPreview } from '@/lib/tour-previews';
import { cn } from '@/lib/utils';
import { useEraAccent } from './EraSurface';
import YouTubePreview, {
  type PreviewStatus,
  type YouTubePreviewHandle,
} from './YouTubePreview';

const HOVER_DELAY_MS = 260;

/**
 * Card de turnê com prévia em vídeo (intro da turnê) ao passar o mouse/focar.
 * Em telas de toque, quando `autoPreviewOnTouch` está ativo, a prévia toca sozinha
 * no card mais visível da fileira e para quando ele sai da tela.
 * A prévia tenta tocar com som; se o navegador bloquear o autoplay com áudio,
 * aparece um botão "Ativar som" no card.
 */
export default function TourPreviewCard({
  tour,
  autoPreviewOnTouch = false,
  syncSurfaceAccent = false,
  className,
}: {
  tour: Tour;
  autoPreviewOnTouch?: boolean;
  /** Pinta o fundo da página com a cor da turnê enquanto o card está em hover/foco. */
  syncSurfaceAccent?: boolean;
  className?: string;
}) {
  const preview = getTourPreview(tour.slug);
  const eraAccent = getEraAccent(tour.eraId);
  const cardRef = useRef<HTMLAnchorElement>(null);
  const previewRef = useRef<YouTubePreviewHandle>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [surfaceHighlight, setSurfaceHighlight] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [touchLike, setTouchLike] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>('idle');

  useEraAccent(syncSurfaceAccent ? (surfaceHighlight ? eraAccent : null) : undefined);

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
    if (syncSurfaceAccent && !touchLike) setSurfaceHighlight(true);
    if (touchLike || !preview) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setVideoFailed(false);
      setPreviewStatus('loading');
      setHovered(true);
    }, HOVER_DELAY_MS);
  }

  function stopHoverPreview() {
    if (syncSurfaceAccent) setSurfaceHighlight(false);
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setHovered(false);
    setPreviewStatus('idle');
  }

  const active =
    Boolean(preview) &&
    !videoFailed &&
    (hovered || (autoPreviewOnTouch && touchLike && inView && !reducedMotion));

  const meta = [tour.years, tour.shows ? `${tour.shows} shows` : ''].filter(Boolean).join(' · ');

  const previewThumb = preview
    ? `https://i.ytimg.com/vi/${preview.youtubeId}/maxresdefault.jpg`
    : null;

  function handlePosterError(event: SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget;
    const step = img.dataset.fallback ?? '0';
    if (preview && step === '0') {
      img.dataset.fallback = '1';
      img.src = `https://i.ytimg.com/vi/${preview.youtubeId}/hqdefault.jpg`;
    } else if (step !== '2') {
      img.dataset.fallback = '2';
      img.src = tour.image;
    }
  }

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
      style={{ '--era-accent': eraAccent } as CSSProperties}
      className={cn(
        'group flex flex-col gap-gutter-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewThumb ?? tour.image}
          alt={tour.imageAlt}
          loading="lazy"
          draggable={false}
          onError={previewThumb ? handlePosterError : undefined}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        {preview ? (
          <YouTubePreview
            ref={previewRef}
            videoId={preview.youtubeId}
            title={preview.label}
            active={active}
            className="z-[2]"
            onStatusChange={(status) => {
              setPreviewStatus(status);
              if (status === 'error') setVideoFailed(true);
            }}
          />
        ) : null}
        <div className="atv-sheen pointer-events-none absolute inset-0 z-[3]" />
        {preview ? (
          <>
            <span
              className={cn(
                'pointer-events-none absolute top-2 left-2 z-[4] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-media/75 px-2.5 py-1 font-label text-label-sm text-on-media transition-opacity duration-300',
                active && (previewStatus === 'playing' || previewStatus === 'muted')
                  ? 'opacity-100'
                  : 'opacity-0',
              )}
            >
              {previewStatus === 'muted' ? (
                <VolumeX className="size-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="size-3.5" aria-hidden="true" />
              )}
              {previewStatus === 'muted' ? 'Prévia sem som' : 'Prévia com som'}
            </span>
            {active && previewStatus === 'blocked' ? (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  previewRef.current?.enableSound();
                }}
                onPointerDown={(event) => event.stopPropagation()}
                className="absolute inset-0 z-[6] flex cursor-pointer items-center justify-center bg-media/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                aria-label={`Ativar som da prévia de ${tour.title}`}
              >
                <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-media/85 px-4 font-label text-label-md text-on-media shadow-[0_16px_36px_-14px_rgba(0,0,0,0.85)] transition-transform hover:scale-[1.03]">
                  <Volume2 className="size-4" aria-hidden="true" />
                  Ativar som
                </span>
              </button>
            ) : null}
            {active && previewStatus === 'muted' ? (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  previewRef.current?.enableSound();
                }}
                onPointerDown={(event) => event.stopPropagation()}
                aria-label={`Ativar som da prévia de ${tour.title}`}
                className="absolute right-2 bottom-2 z-[6] inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/20 bg-media/80 px-3 font-label text-label-sm text-on-media shadow-[0_10px_24px_-10px_rgba(0,0,0,0.85)] backdrop-blur-sm transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Volume2 className="size-3.5" aria-hidden="true" />
                Ativar som
              </button>
            ) : (
              <span
                className={cn(
                  'pointer-events-none absolute right-2 bottom-2 z-[4] inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-media/65 text-on-media transition-opacity duration-300',
                  active ? 'opacity-0' : 'opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0',
                )}
                aria-hidden="true"
              >
                <Play className="ml-0.5 size-4" fill="currentColor" />
              </span>
            )}
          </>
        ) : null}
      </div>
      <header className="flex flex-col gap-gutter-xs px-gutter-xs">
        <h3
          className={cn(getEraTitleClass(tour.eraId), 'font-title text-title-md text-on-surface')}
          style={{ '--era-accent': eraAccent } as CSSProperties}
        >
          {tour.title}
        </h3>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums">{meta}</p>
      </header>
    </Link>
  );
}
