import Link from 'next/link';
import { brandConfig } from '@/lib/brand-config';
import { DEFAULT_ERA_ACCENT } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import HeaderShell from './HeaderShell';
import MobileTabBar from './MobileTabBar';

export default function AppShell({
  children,
  active,
  title = brandConfig.storeName,
  mainClassName,
  accent = DEFAULT_ERA_ACCENT,
  overHero = false,
  immersive = false,
}: {
  children: React.ReactNode;
  active: string;
  title?: string;
  mainClassName?: string;
  accent?: string;
  overHero?: boolean;
  immersive?: boolean;
}) {
  const eraSurfaceStyle = { '--era-accent': accent } as React.CSSProperties;

  if (immersive) {
    return (
      <div
        data-era-surface=""
        className="era-surface flex min-h-screen flex-col text-on-surface"
        style={eraSurfaceStyle}
      >
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    );
  }

  return (
    <div
      data-era-surface=""
      className="era-surface flex min-h-screen flex-col text-on-surface"
      style={eraSurfaceStyle}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />

      <HeaderShell active={active} title={title} overHero={overHero} />
      {overHero ? null : <div aria-hidden="true" className="h-[72px] shrink-0" />}

      <main className={cn('flex flex-1 flex-col gap-section', mainClassName)}>{children}</main>

      <footer className="border-t border-outline-variant/20 pt-gutter-lg pb-24 md:pb-gutter-lg">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-gutter-sm px-gutter-md text-on-surface-variant sm:px-page-margin">
          <span className="font-label text-label-md">
            {brandConfig.storeName} · {brandConfig.tagline}
          </span>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <Link
              href="/music"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Música
            </Link>
            <Link
              href="/videos"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Vídeos
            </Link>
            <Link
              href="/shows"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Shows
            </Link>
            <Link
              href="/eras"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Eras
            </Link>
            <Link
              href="/timeline"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Linha do tempo
            </Link>
            <Link
              href="/news"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Notícias
            </Link>
            <Link
              href="/fans"
              className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Fãs
            </Link>
          </div>
          <span className="font-label text-label-sm text-on-surface-variant">
            {brandConfig.footerTech}
          </span>
        </div>
      </footer>

      <MobileTabBar active={active} />
    </div>
  );
}
