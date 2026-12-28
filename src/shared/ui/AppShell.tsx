import Link from 'next/link';
import { MonitorPlay } from 'lucide-react';
import { brandConfig } from '@/lib/brand-config';
import { cn } from '@/lib/utils';
import SurpriseMeButton from './SurpriseMeButton';

const nav = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'eras', label: 'Eras', href: '/eras' },
  { key: 'tours', label: 'Tours', href: '/tours' },
  { key: 'search', label: 'Search', href: '/search' },
];

export default function AppShell({
  children,
  active,
  title = brandConfig.storeName,
  mainClassName,
}: {
  children: React.ReactNode;
  active: string;
  title?: string;
  mainClassName?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-on-surface">
      <header className="sticky top-0 z-40 border-b border-outline-variant/25 bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-[1360px] flex-wrap items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm sm:flex-nowrap sm:px-page-margin sm:py-0">
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-sm rounded-full text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <MonitorPlay className="size-6" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-headline text-title-lg tracking-tight">{title}</span>
          </Link>

          <nav
            aria-label="Primary"
            className="order-3 flex w-full items-center gap-gutter-xs overflow-x-auto rounded-full border border-outline-variant/25 bg-surface-container p-gutter-xs sm:order-none sm:w-auto"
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
            <SurpriseMeButton />
            <div
              aria-label="Profile"
              className="inline-flex size-9 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary"
            >
              {brandConfig.initials}
            </div>
          </div>
        </div>
      </header>

      <main
        className={cn(
          'flex-1 max-w-[1360px] w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-section',
          mainClassName,
        )}
      >
        {children}
      </main>

      <footer className="border-t border-outline-variant/20 py-gutter-lg">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-gutter-sm px-gutter-md sm:px-page-margin">
          <span className="font-label text-label-md text-on-surface-variant">
            {brandConfig.storeName} · {brandConfig.tagline}
          </span>
          <span className="font-label text-label-sm text-on-surface-variant">
            {brandConfig.footerTech}
          </span>
        </div>
      </footer>
    </div>
  );
}
