import Link from 'next/link';
import { MonitorPlay } from 'lucide-react';
import { brandConfig } from '@/lib/brand-config';
import { DEFAULT_ERA_ACCENT } from '@/lib/catalog';
import { cn, hexToRgba } from '@/lib/utils';
import EraDitherGradient from './EraDitherGradient';
import MobileTabBar from './MobileTabBar';
import SurpriseMeButton from './SurpriseMeButton';
import ThemeToggle from './ThemeToggle';

const nav = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'eras', label: 'Eras', href: '/eras' },
  { key: 'tours', label: 'Tours', href: '/tours' },
  { key: 'timeline', label: 'Timeline', href: '/timeline' },
  { key: 'fans', label: 'Fãs', href: '/fans' },
  { key: 'search', label: 'Search', href: '/search' },
];

export default function AppShell({
  children,
  active,
  title = brandConfig.storeName,
  mainClassName,
  accent = DEFAULT_ERA_ACCENT,
}: {
  children: React.ReactNode;
  active: string;
  title?: string;
  mainClassName?: string;
  accent?: string;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-on-surface">
      {/* Subtle Ambient Cinema Stage Lighting tinted by the current era */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 45% at 50% -10%, ${hexToRgba(accent, 0.24)}, transparent 70%)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 85% 25%, ${hexToRgba(accent, 0.14)}, transparent 55%)`,
          }}
        />
        <EraDitherGradient accent={accent} variant="ambient" />
      </div>

      <header className="sticky top-0 z-40 border-b border-outline-variant/25 bg-surface/70 shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-2xl backdrop-saturate-150">
        <div className="mx-auto flex min-h-14 max-w-[1360px] items-center justify-between gap-gutter-sm px-gutter-md py-gutter-xs sm:h-16 sm:gap-gutter-lg sm:px-page-margin sm:py-0">
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-sm rounded-sm text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <MonitorPlay className="size-6" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-headline text-title-lg tracking-tight">{title}</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="liquid-glass hidden w-auto items-center gap-gutter-xs overflow-x-auto rounded-full border border-outline-variant/25 p-gutter-xs md:flex"
          >
            {nav.map((item) => {
              const isActive = item.key === active;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-gutter-md py-1.5 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    isActive
                      ? 'bg-inverse-surface text-inverse-on-surface'
                      : 'text-on-surface-variant hover:text-on-surface',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <ThemeToggle />
            <SurpriseMeButton />
            <div
              aria-label="Account profile"
              className="inline-flex size-9 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary ring-1 ring-white/25"
            >
              {brandConfig.initials}
            </div>
          </div>
        </div>
      </header>

      <main className={cn('flex flex-1 flex-col gap-section', mainClassName)}>{children}</main>

      <footer className="border-t border-outline-variant/20 pt-gutter-lg pb-24 md:pb-gutter-lg">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-gutter-sm px-gutter-md text-on-surface-variant sm:px-page-margin">
          <span className="font-label text-label-md">
            {brandConfig.storeName} · {brandConfig.tagline}
          </span>
          <Link
            href="/timeline"
            className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Linha do tempo
          </Link>
          <span className="font-label text-label-sm text-on-surface-variant">
            {brandConfig.footerTech}
          </span>
        </div>
      </footer>

      <MobileTabBar active={active} />
    </div>
  );
}
