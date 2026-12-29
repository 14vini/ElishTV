'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

export default function ContentRow({
  title,
  href,
  children,
  className,
}: {
  title: string;
  href?: string;
  children: ReactNode;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      setCanScrollPrev(track.scrollLeft > 4);
      setCanScrollNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : undefined;
    observer?.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, []);

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !(card instanceof HTMLElement)) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }

  const arrowClass = (enabled: boolean) =>
    cn(
      'absolute top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-outline-variant/25 bg-surface-container-high text-on-surface shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]',
      'transition-[opacity,scale,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-90 md:inline-flex',
      enabled
        ? 'pointer-events-none scale-90 opacity-0 hover:bg-surface-container-highest group-hover/row:pointer-events-auto group-hover/row:scale-100 group-hover/row:opacity-100 group-focus-within/row:pointer-events-auto group-focus-within/row:scale-100 group-focus-within/row:opacity-100 focus-visible:pointer-events-auto focus-visible:scale-100 focus-visible:opacity-100'
        : 'pointer-events-none opacity-0',
    );

  return (
    <section className={cn('group/row relative flex flex-col gap-gutter-md', className)}>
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
            className="no-scrollbar -mx-1 -my-2 flex snap-x snap-mandatory scroll-smooth gap-gutter-md overflow-x-auto overscroll-x-contain px-1 py-2"
          >
            {Children.map(children, (child) => (
              <div className="w-[72vw] shrink-0 snap-start sm:w-[320px] lg:w-[360px]">{child}</div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
