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
  const [scrolled, setScrolled] = useState(false);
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
      const next = y > 24;
      setScrolled((prev) => (prev === next ? prev : next));
      // Recolhe a cápsula ao descer para nunca cobrir capas/vídeos; reaparece ao subir ou no topo.
      if (y < 96) {
        setHidden(false);
      } else if (y > lastY + 6) {
        setHidden(true);
      } else if (y < lastY - 6) {
        setHidden(false);
      }
      lastY = y;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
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

  const onMedia = overHero && !scrolled;

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-3 z-50 px-3 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-page-margin',
        hidden
          ? 'pointer-events-none -translate-y-[calc(100%+1.25rem)] opacity-0'
          : 'translate-y-0 opacity-100',
      )}
    >
      <div
        className={cn(
          'mx-auto flex w-full max-w-[1200px] items-center gap-2 rounded-full border p-1.5 transition-[background-color,border-color,box-shadow] duration-surface-enter ease-surface-enter',
          scrolled
            ? 'liquid-glass atv-header-glass atv-header-scrolled border-outline-variant/25 text-on-surface'
            : onMedia
              ? 'border-transparent text-on-media'
              : 'liquid-glass atv-header-glass border-outline-variant/20 text-on-surface',
        )}
      >
        <Link
          href="/"
          className={cn(
            'group/logo inline-flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-3 pr-2 transition-opacity hover:opacity-85',
            focusRing,
          )}
        >
          <MonitorPlay
            className="size-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/logo:scale-110 group-hover/logo:-rotate-3"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="font-headline text-title-lg tracking-tight whitespace-nowrap">{title}</span>
        </Link>

        <nav
          ref={navRef}
          aria-label="Navegação principal"
          className="relative hidden min-w-0 flex-1 items-center justify-center gap-1 md:flex"
        >
          {pill ? (
            <span
              aria-hidden="true"
              className="atv-nav-pill pointer-events-none absolute inset-y-0 left-0 rounded-full bg-inverse-surface"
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
                  'relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 font-label text-label-lg transition-colors duration-state-change ease-state-change xl:px-4',
                  focusRing,
                  isActive
                    ? cn('text-inverse-on-surface', pill ? null : 'bg-inverse-surface')
                    : cn(
                        'hover:bg-on-surface/10',
                        onMedia ? 'text-on-media-variant hover:text-on-media' : 'text-on-surface-variant hover:text-on-surface',
                      ),
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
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
            className="atv-avatar ml-1 inline-flex size-9 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary"
          >
            {brandConfig.initials}
          </span>
        </div>
      </div>
    </header>
  );
}
