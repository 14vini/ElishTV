'use client';

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const DRAG_THRESHOLD_PX = 6;
const EDGE_EPSILON_PX = 4;

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  startScrollLeft: number;
  moved: boolean;
};

export default function ContentRow({
  title,
  href,
  children,
  className,
  itemClassName,
}: {
  title: string;
  href?: string;
  children: ReactNode;
  className?: string;
  /** Largura/estilo de cada item do carrossel (padrão: cards 16:9). */
  itemClassName?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    let cancelled = false;

    const measure = () => {
      frame = 0;
      if (cancelled) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      const nextPrev = track.scrollLeft > EDGE_EPSILON_PX;
      const nextNext = maxScroll > EDGE_EPSILON_PX && track.scrollLeft < maxScroll - EDGE_EPSILON_PX;
      setCanScrollPrev((current) => (current === nextPrev ? current : nextPrev));
      setCanScrollNext((current) => (current === nextNext ? current : nextNext));
    };

    const scheduleMeasure = () => {
      if (frame || cancelled) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    track.addEventListener('scroll', measure, { passive: true });
    // Image/font loads can change the track's content width after mount.
    track.addEventListener('load', scheduleMeasure, true);
    window.addEventListener('resize', scheduleMeasure);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : undefined;
    if (observer) {
      observer.observe(track);
      for (const child of Array.from(track.children)) {
        observer.observe(child);
      }
    }

    document.fonts?.ready.then(scheduleMeasure).catch(() => {});

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      track.removeEventListener('scroll', measure);
      track.removeEventListener('load', scheduleMeasure, true);
      window.removeEventListener('resize', scheduleMeasure);
      observer?.disconnect();
    };
  }, []);

  const getScrollBehavior = useCallback(
    (): ScrollBehavior =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    [],
  );

  const scrollByCard = useCallback(
    (direction: 1 | -1) => {
      const track = trackRef.current;
      const card = track?.firstElementChild;
      if (!track || !(card instanceof HTMLElement)) return;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({
        left: direction * (card.offsetWidth + gap),
        behavior: getScrollBehavior(),
      });
    },
    [getScrollBehavior],
  );

  const scrollToEdge = useCallback(
    (edge: 'start' | 'end') => {
      const track = trackRef.current;
      if (!track) return;
      track.scrollTo({
        left: edge === 'start' ? 0 : track.scrollWidth - track.clientWidth,
        behavior: getScrollBehavior(),
      });
    },
    [getScrollBehavior],
  );

  const finishDrag = useCallback((track: HTMLDivElement, pointerId: number) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== pointerId) return;
    dragRef.current = null;
    // Restore native scroll-snap + smooth scrolling once the pointer drag ends.
    track.style.scrollSnapType = '';
    track.style.scrollBehavior = '';
    if (track.hasPointerCapture(pointerId)) {
      track.releasePointerCapture(pointerId);
    }
    if (drag.moved) {
      setIsDragging(false);
    }
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Touch keeps native momentum scrolling; only mouse/pen drive drag-to-scroll.
    if (event.pointerType === 'touch') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (!event.isPrimary) return;

    suppressClickRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScrollLeft: event.currentTarget.scrollLeft,
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (!drag.moved) {
      if (Math.abs(deltaX) < DRAG_THRESHOLD_PX && Math.abs(deltaY) < DRAG_THRESHOLD_PX) return;
      // Vertical gesture: let the page scroll instead of hijacking it.
      if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        dragRef.current = null;
        return;
      }
      drag.moved = true;
      suppressClickRef.current = true;
      const track = event.currentTarget;
      // Apply immediately (before React re-renders) so the first scrollLeft write is 1:1.
      track.style.scrollBehavior = 'auto';
      track.style.scrollSnapType = 'none';
      try {
        track.setPointerCapture(event.pointerId);
      } catch {
        // Capture can fail if the pointer is no longer active.
      }
      setIsDragging(true);
    }

    event.preventDefault();
    event.currentTarget.scrollLeft = drag.startScrollLeft - deltaX;
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    // If the pointer moved, `suppressClickRef` stays set for the click that follows pointerup.
    finishDrag(event.currentTarget, event.pointerId);
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    suppressClickRef.current = false;
    finishDrag(event.currentTarget, event.pointerId);
  }

  function handleLostPointerCapture(event: PointerEvent<HTMLDivElement>) {
    finishDrag(event.currentTarget, event.pointerId);
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    // Before the drag threshold is crossed there is no pointer capture, so cancel stale state.
    if (!drag || drag.pointerId !== event.pointerId || drag.moved) return;
    dragRef.current = null;
  }

  function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
    // Keyboard-synthesized clicks have `detail === 0` and are never suppressed.
    if (!suppressClickRef.current || event.detail === 0) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByCard(-1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByCard(1);
      return;
    }
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Home') {
      event.preventDefault();
      scrollToEdge('start');
    } else if (event.key === 'End') {
      event.preventDefault();
      scrollToEdge('end');
    }
  }

  const arrowClass = (enabled: boolean) =>
    cn(
      'absolute top-1/2 z-20 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container-high text-on-surface shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] md:size-10',
      'transition-[opacity,scale,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-90',
      enabled
        ? 'scale-100 opacity-95 hover:bg-surface-container-highest hover:opacity-100'
        : 'pointer-events-none scale-90 opacity-0',
    );

  return (
    <section className={cn('group/row relative flex flex-col gap-gutter-md overflow-x-clip', className)}>
      <Reveal className="flex flex-col gap-gutter-md">
        <SectionHeader title={title} href={href} />

        <div className="relative">
          <button
            type="button"
            aria-label={`Rolar ${title} para a esquerda`}
            disabled={!canScrollPrev}
            onClick={() => scrollByCard(-1)}
            className={cn(arrowClass(canScrollPrev), 'left-1')}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Rolar ${title} para a direita`}
            disabled={!canScrollNext}
            onClick={() => scrollByCard(1)}
            className={cn(arrowClass(canScrollNext), 'right-1')}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>

          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background to-transparent transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              canScrollPrev ? 'opacity-100' : 'opacity-0',
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              canScrollNext ? 'opacity-100' : 'opacity-0',
            )}
          />

          <div
            ref={trackRef}
            role="region"
            aria-label={`Conteúdo: ${title}`}
            tabIndex={0}
            onKeyDown={handleTrackKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onLostPointerCapture={handleLostPointerCapture}
            onPointerLeave={handlePointerLeave}
            onClickCapture={handleClickCapture}
            onDragStart={(event) => event.preventDefault()}
            className={cn(
              'no-scrollbar -mx-1 -my-2 flex gap-gutter-md overflow-x-auto overscroll-x-contain rounded-md px-1 py-2 select-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              isDragging
                ? 'cursor-grabbing snap-none scroll-auto [&_*]:cursor-grabbing'
                : 'cursor-grab snap-x snap-mandatory scroll-smooth',
            )}
          >
            {Children.map(children, (child) => (
              <div
                className={
                  itemClassName ??
                  'w-[72vw] shrink-0 snap-start sm:w-[300px] lg:w-[330px]'
                }
              >
                {child}
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
