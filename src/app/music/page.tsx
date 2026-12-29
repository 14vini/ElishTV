import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Clapperboard } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import MusicExplorer from './MusicExplorer';
import { albums, singles, allSongs, clipCount } from '@/lib/discography';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Discografia — Eilish TV+',
  description:
    'Todos os álbuns, EPs, singles e faixas de Billie Eilish em ordem de lançamento, com capas oficiais, clipes vinculados e links para YouTube, Spotify e Apple Music.',
};

export default function MusicPage() {
  const trackCount = albums.reduce((total, album) => total + album.tracks.length, 0);
  const stats = [
    { label: 'lançamentos', value: albums.length },
    { label: 'faixas', value: trackCount },
    { label: 'músicas', value: allSongs.length },
    { label: 'clipes', value: clipCount },
  ];

  return (
    <AppShell active="music">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-gutter-md py-6 sm:gap-6 sm:px-page-margin sm:py-8">
        <header className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="font-display text-display-md text-on-surface">Discografia</h1>
              <p className="max-w-xl font-body text-body-md text-on-surface-variant sm:text-body-lg">
                Álbuns, singles e clipes em ordem de lançamento — com o clipe oficial e as plataformas de
                música a um toque.
              </p>
            </div>
            <Link
              href="/videos"
              className="group inline-flex min-h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container-low px-4 font-label text-label-lg text-on-surface transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/45 hover:bg-surface-container-high active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Clapperboard className="size-4" aria-hidden="true" />
              Ver todos os clipes
              <ArrowUpRight
                className="size-4 text-on-surface-variant transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-y border-outline-variant/20 py-2.5 sm:gap-x-7">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-1.5">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-title text-title-lg text-on-surface tabular-nums">{stat.value}</dd>
                <span className="font-label text-label-md text-on-surface-variant">{stat.label}</span>
              </div>
            ))}
          </dl>
        </header>

        <MusicExplorer albums={albums} singles={singles} allSongs={allSongs} />
      </div>
    </AppShell>
  );
}
