import type { Metadata } from 'next';
import AppShell from '@/shared/ui/AppShell';
import MusicExplorer from './MusicExplorer';
import { albums, singles, allSongs } from '@/lib/discography';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Discografia — Eilish TV+',
  description:
    'Todos os álbuns, EPs, singles e faixas de Billie Eilish em ordem de lançamento, com capas oficiais e links para YouTube, Spotify e Apple Music.',
};

export default function MusicPage() {
  return (
    <AppShell active="music">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-sm">
          <h1 className="font-display text-display-md text-on-surface">Discografia</h1>
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Todos os álbuns, EPs, singles e faixas em ordem de lançamento. Ouça no YouTube ou abra nas
            plataformas de música.
          </p>
        </section>

        <MusicExplorer albums={albums} singles={singles} allSongs={allSongs} />
      </div>
    </AppShell>
  );
}
