'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MonitorPlay, Search } from 'lucide-react';
import { brandConfig } from '@/lib/brand-config';
import { cn } from '@/lib/utils';
import ThemeToggle from './ThemeToggle';

const nav = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'shows', label: 'Shows', href: '/shows' },
  { key: 'videos', label: 'Vídeos', href: '/videos' },
  { key: 'news', label: 'Notícias', href: '/news' },
  { key: 'eras', label: 'Eras', href: '/eras' },
  { key: 'fans', label: 'Fãs', href: '/fans' },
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

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const onMedia = overHero && !scrolled;

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:px-page-margin">
      <div
        className={cn(
          'mx-auto flex w-full max-w-[1200px] items-center gap-2 rounded-full border p-1.5 transition-[background-color,border-color,box-shadow] duration-surface-enter ease-surface-enter',
          scrolled
            ? 'liquid-glass border-outline-variant/25 text-on-surface'
            : onMedia
              ? 'border-transparent text-on-media'
              : 'border-transparent text-on-surface',
        )}
      >
        <Link
          href="/"
          className={cn(
            'inline-flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-3 pr-2 transition-opacity hover:opacity-85',
            focusRing,
          )}
        >
          <MonitorPlay className="size-5" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-headline text-title-lg tracking-tight whitespace-nowrap">{title}</span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden min-w-0 flex-1 items-center justify-center gap-1 md:flex">
          {nav.map((item) => {
            const isActive = item.key === active || (active === 'tours' && item.key === 'shows');
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-full px-4 py-1.5 font-label text-label-lg transition-colors duration-state-change ease-state-change',
                  focusRing,
                  isActive
                    ? 'bg-inverse-surface text-inverse-on-surface'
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
              'inline-flex size-9 items-center justify-center rounded-full transition-colors duration-state-change ease-state-change hover:bg-on-surface/10',
              focusRing,
            )}
          >
            <Search className="size-4" strokeWidth={2} aria-hidden="true" />
          </Link>
          <ThemeToggle />
          <span
            role="img"
            aria-label="Perfil"
            className="ml-1 inline-flex size-9 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary ring-1 ring-white/25"
          >
            {brandConfig.initials}
          </span>
        </div>
      </div>
    </header>
  );
}
