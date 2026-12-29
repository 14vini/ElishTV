'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MonitorPlay, Search } from 'lucide-react';
import { brandConfig } from '@/lib/brand-config';
import { cn } from '@/lib/utils';
import ThemeToggle from './ThemeToggle';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const nav = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'shows', label: 'Shows', href: '/shows' },
  { key: 'music', label: 'Música', href: '/music' },
  { key: 'videos', label: 'Vídeos', href: '/videos' },
  { key: 'eras', label: 'Eras', href: '/eras' },
];

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export default function HeaderShell({
  active,
  title,
  overHero = false,
}: {
  active: string;
  title: string;
  overHero?: boolean;
}) {
  const [hidden, setHidden] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  const activeIndex = nav.findIndex(
    (item) =>
      item.key === active ||
      (active === 'tours' && item.key === 'shows') ||
      ((active === 'films' || active === 'watch') && item.key === 'home'),
  );

  useEffect(() => {
    let lastY = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      // Recolhe a barra ao descer para deixar o conteúdo imersivo; reaparece ao subir, no topo
      // ou quando o mouse encosta na borda superior.
      if (y < 72) {
        setHidden(false);
      } else if (y > lastY + 24) {
        setHidden(true);
      } else if (y < lastY - 6) {
        setHidden(false);
      }
      lastY = y;
    };
    const revealNearTop = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.clientY <= 6) {
        setHidden((prev) => (prev ? false : prev));
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pointermove', revealNearTop, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('pointermove', revealNearTop);
    };
  }, []);

  // Measure the active nav link so the pill can slide/resize smoothly between items.
  useIsomorphicLayoutEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;
    let cancelled = false;

    const measure = () => {
      if (cancelled) return;
      const activeEl = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
      if (!activeEl || navEl.offsetWidth === 0) {
        setPill(null);
        return;
      }
      const next = { left: activeEl.offsetLeft, width: activeEl.offsetWidth };
      setPill((prev) =>
        prev && prev.left === next.left && prev.width === next.width ? prev : next,
      );
    };

    measure();

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(navEl);
      for (const item of itemRefs.current) {
        if (item) observer.observe(item);
      }
    }
    window.addEventListener('resize', measure);
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeIndex]);

  const isHome = active === 'home';

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        hidden ? 'pointer-events-none -translate-y-full' : 'translate-y-0',
      )}
    >
      <div
        className={cn(
          'flex w-full items-center gap-2 border-b border-outline-variant/15 bg-background px-3 text-on-surface sm:gap-3 sm:px-5',
          isHome ? 'h-[68px]' : 'h-14',
        )}
      >
        <Link
          href="/"
          className={cn(
            'group/logo inline-flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 transition-opacity hover:opacity-85',
            focusRing,
          )}
        >
          <MonitorPlay
            className={cn(
              'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/logo:scale-110 group-hover/logo:-rotate-3',
              isHome ? 'size-6' : 'size-5',
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span
            className={cn(
              'font-headline tracking-tight whitespace-nowrap',
              isHome ? 'text-[20px]' : 'text-title-lg',
            )}
          >
            {title}
          </span>
        </Link>

        <nav
          ref={navRef}
          aria-label="Navegação principal"
          className="relative hidden min-w-0 flex-1 items-center justify-center gap-0.5 md:flex"
        >
          {pill ? (
            <span
              aria-hidden="true"
              className="atv-nav-pill pointer-events-none absolute inset-y-0 left-0 rounded-full bg-on-surface/10"
              style={{ width: pill.width, transform: `translate3d(${pill.left}px, 0, 0)` }}
            />
          ) : null}
          {nav.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <Link
                key={item.key}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 font-label text-label-lg transition-colors duration-state-change ease-state-change xl:px-3.5',
                  focusRing,
                  isActive
                    ? cn('text-on-surface', pill ? null : 'bg-on-surface/10')
                    : 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 md:ml-0">
          <Link
            href="/search"
            aria-label="Pesquisar"
            title="Pesquisar"
            aria-current={active === 'search' ? 'page' : undefined}
            className={cn(
              'group/search inline-flex size-9 items-center justify-center rounded-full transition-[color,background-color,transform] duration-state-change ease-state-change hover:bg-on-surface/10 active:scale-95',
              focusRing,
            )}
          >
            <Search
              className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/search:-rotate-12 group-hover/search:scale-110"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Link>
          <ThemeToggle />
          <span
            role="img"
            aria-label="Perfil"
            className="atv-avatar ml-0.5 inline-flex size-8 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary"
          >
            {brandConfig.initials}
          </span>
        </div>
      </div>
    </header>
  );
}
