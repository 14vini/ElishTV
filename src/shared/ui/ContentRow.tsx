'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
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
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !(card instanceof HTMLElement)) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  }

  const arrowClass =
    'absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-outline-variant/25 bg-surface-container-high text-on-surface shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] transition-opacity duration-state-change ease-state-change hover:bg-surface-container-highest disabled:pointer-events-none disabled:opacity-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:inline-flex';

  return (
    <section className={cn('relative flex flex-col gap-gutter-md', className)}>
      <SectionHeader title={title} href={href} />

      <div className="relative">
        <button
          type="button"
          aria-label={`Rolar ${title} para a esquerda`}
          disabled={!canScrollPrev}
          onClick={() => scrollByCard(-1)}
          className={cn(arrowClass, 'left-1')}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`Rolar ${title} para a direita`}
          disabled={!canScrollNext}
          onClick={() => scrollByCard(1)}
          className={cn(arrowClass, 'right-1')}
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>

        <div
          ref={trackRef}
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory scroll-smooth gap-gutter-md overflow-x-auto px-1 py-2 -my-2"
        >
          {Children.map(children, (child) => (
            <div className="w-[72vw] shrink-0 snap-start sm:w-[320px] lg:w-[360px]">{child}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
