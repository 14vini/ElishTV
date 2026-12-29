import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import OfficialVideosExplorer from './OfficialVideosExplorer';
import { getOfficialVideos } from '@/lib/server/youtube';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Vídeos Oficiais — Eilish TV+',
  description: 'Vídeos oficiais de Billie Eilish puxados do canal do YouTube, com player embutido.',
};

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>;
}) {
  const [{ v }, data] = await Promise.all([searchParams, getOfficialVideos()]);
  const initialVideoId = v && data.videos.some((video) => video.id === v) ? v : undefined;

  return (
    <AppShell active="videos">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-display text-display-md text-on-surface">Vídeos Oficiais</h1>
              <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
                Clipes, performances, entrevistas e Shorts do canal oficial @BillieEilish, com player embutido.
              </p>
            </div>
            <a
              href="https://www.youtube.com/@BillieEilish"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Canal no YouTube
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>
          {data.source === 'youtube-api' ? (
            <p className="font-label text-label-md text-on-surface-variant">
              Fonte: YouTube Data API v3 · atualizado em {new Date(data.fetchedAt).toLocaleString('pt-BR')}
              {data.stale ? ' (cache)' : ''}
            </p>
          ) : (
            <div className="flex flex-col gap-1 rounded-lg border border-outline-variant/25 bg-surface-container px-gutter-md py-gutter-sm">
              <p className="font-label text-label-md text-on-surface">{data.message}</p>
              <p className="font-label text-label-sm text-on-surface-variant">
                Para puxar automaticamente todos os uploads e Shorts, preencha{' '}
                <code className="rounded bg-surface-container-highest px-1">YOUTUBE_API_KEY</code> no{' '}
                <code className="rounded bg-surface-container-highest px-1">.env</code>. Veja também{' '}
                <Link href="/api/youtube/videos" className="underline">
                  /api/youtube/videos
                </Link>
                .
              </p>
            </div>
          )}
        </section>

        <OfficialVideosExplorer videos={data.videos} initialVideoId={initialVideoId} />
      </div>
    </AppShell>
  );
}
