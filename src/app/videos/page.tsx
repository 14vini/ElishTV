import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import MusicVideosGallery from './MusicVideosGallery';
import OfficialVideosExplorer from './OfficialVideosExplorer';
import { createMusicVideoLibrary } from '@/lib/music-videos';
import { getOfficialVideos } from '@/lib/server/youtube';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Vídeos — Eilish TV+',
  description:
    'Todos os clipes oficiais de Billie Eilish organizados por era e álbum, e os uploads do canal oficial @BillieEilish.',
};

type VideosTab = 'clipes' | 'canal';

const TABS: { id: VideosTab; label: string; href: string }[] = [
  { id: 'clipes', label: 'Videoclipes', href: '?tab=clipes' },
  { id: 'canal', label: 'Canal oficial', href: '?tab=canal' },
];

const tabClass =
  '-mb-px inline-flex min-h-11 items-center justify-center border-b-2 px-1 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const tabActive = 'border-on-surface text-on-surface';
const tabIdle = 'border-transparent text-on-surface-variant hover:border-outline-variant/50 hover:text-on-surface';

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; v?: string }>;
}) {
  const [{ tab, v }, data] = await Promise.all([searchParams, getOfficialVideos()]);
  const activeTab: VideosTab = tab === 'canal' ? 'canal' : 'clipes';
  const initialVideoId =
    activeTab === 'canal' && v && data.videos.some((video) => video.id === v) ? v : undefined;
  const library = createMusicVideoLibrary();
  const initialClip = library.eraGroups
    .flatMap((group) => group.videos)
    .sort(
      (a, b) =>
        b.releaseDate.localeCompare(a.releaseDate) || a.title.localeCompare(b.title, 'pt-BR'),
    )[0];

  return (
    <AppShell active="videos" accent={activeTab === 'clipes' ? initialClip?.accent : undefined}>
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md py-gutter-lg sm:px-page-margin sm:py-gutter-xl">
        <header className="flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between sm:gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-display-md text-on-surface">Vídeos</h1>
            <p className="max-w-prose font-body text-body-md text-on-surface-variant sm:text-body-lg">
              Clipes oficiais em gavetas 3D e os uploads do canal oficial @BillieEilish.
            </p>
          </div>

          <nav
            aria-label="Seções de vídeos"
            className="no-scrollbar flex w-fit max-w-full shrink-0 flex-nowrap items-center gap-5 overflow-x-auto border-b border-outline-variant/20"
          >
            {TABS.map((item) => {
              const active = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(tabClass, active ? tabActive : tabIdle)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {activeTab === 'clipes' ? (
          <div className="atv-soft-enter flex flex-col">
            <MusicVideosGallery library={library} />
          </div>
        ) : (
          <div className="atv-soft-enter flex flex-col gap-gutter-lg">
            <section className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex min-w-0 flex-1 basis-64 flex-col gap-gutter-sm">
                {data.source === 'youtube-api' ? (
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                    Catálogo do canal oficial · atualizado em{' '}
                    {new Date(data.fetchedAt).toLocaleString('pt-BR')}
                    {data.stale ? ' · cache' : ''}
                  </p>
                ) : (
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                    Catálogo verificado do canal oficial · {data.videos.length} vídeos disponíveis no
                    arquivo local.
                  </p>
                )}
              </div>
              <a
                href="https://www.youtube.com/@BillieEilish"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Canal no YouTube
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </section>

            <OfficialVideosExplorer videos={data.videos} initialVideoId={initialVideoId} />
          </div>
        )}
      </div>
    </AppShell>
  );
}
