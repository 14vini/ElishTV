import Link from 'next/link';
import { brandConfig } from '@/lib/brand-config';
import { DEFAULT_ERA_ACCENT } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import HeaderShell from './HeaderShell';
import MobileTabBar from './MobileTabBar';

const footerLinks = [
  { href: '/music', label: 'Música' },
  { href: '/videos', label: 'Vídeos' },
  { href: '/shows', label: 'Shows' },
  { href: '/eras', label: 'Eras' },
  { href: '/news', label: 'Notícias' },
  { href: '/timeline', label: 'Linha do tempo' },
  { href: '/fans', label: 'Fãs' },
];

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
      {overHero ? null : <div aria-hidden="true" className="h-[64px] shrink-0" />}

      <main className={cn('flex flex-1 flex-col gap-section', mainClassName)}>{children}</main>

      <footer className="border-t border-outline-variant/20 pt-gutter-lg pb-24 md:pb-gutter-lg">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-gutter-lg gap-y-2 px-gutter-md text-on-surface-variant sm:px-page-margin">
          <span className="font-label text-label-md">
            {brandConfig.storeName} · {brandConfig.tagline}
          </span>
          <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-x-gutter-md gap-y-1">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <span className="font-label text-label-sm text-on-surface-variant">
            {brandConfig.footerTech}
          </span>
        </div>
      </footer>

      <MobileTabBar active={active} />
    </div>
  );
}
