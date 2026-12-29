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
  'inline-flex min-h-10 items-center justify-center rounded-full px-gutter-md font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const tabActive = 'bg-inverse-surface text-inverse-on-surface';
const tabIdle = 'text-on-surface-variant hover:text-on-surface';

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

  return (
    <AppShell active="videos">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md py-gutter-xl sm:px-page-margin">
        <header className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-md text-on-surface">Vídeos</h1>
            <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
              Todos os clipes oficiais organizados por era e álbum, e os uploads do canal oficial
              @BillieEilish.
            </p>
          </div>

          <nav
            aria-label="Seções de vídeos"
            className="no-scrollbar flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-outline-variant/25 p-1"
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
          <div className="atv-soft-enter flex flex-col gap-section">
            <section className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex min-w-0 flex-1 basis-64 flex-col gap-gutter-sm">
                {data.source === 'youtube-api' ? (
                  <p className="font-label text-label-md text-on-surface-variant">
                    Fonte: YouTube Data API v3 · atualizado em{' '}
                    {new Date(data.fetchedAt).toLocaleString('pt-BR')}
                    {data.stale ? ' (cache)' : ''}
                  </p>
                ) : (
                  <div className="flex flex-col gap-1 rounded-lg border border-outline-variant/25 bg-surface-container px-gutter-md py-gutter-sm">
                    <p className="font-label text-label-md text-on-surface">{data.message}</p>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      Para puxar automaticamente todos os uploads e Shorts, preencha{' '}
                      <code className="rounded bg-surface-container-highest px-1">
                        YOUTUBE_API_KEY
                      </code>{' '}
                      no <code className="rounded bg-surface-container-highest px-1">.env</code>.
                      Veja também{' '}
                      <Link href="/api/youtube/videos" className="underline">
                        /api/youtube/videos
                      </Link>
                      .
                    </p>
                  </div>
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
