import { ExternalLink } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import SectionHeader from '@/shared/ui/SectionHeader';
import { listApprovedFanVideos, type FanVideo } from '@/lib/fan-store';
import FanSubmitForm from './FanSubmitForm';

export const dynamic = 'force-dynamic';

const DISCLAIMER =
  'Vídeos não oficiais publicados por fãs. Não têm vínculo com a artista; enviados são revisados antes de aparecer.';

export default async function FansPage() {
  const videos = await listApprovedFanVideos();

  return (
    <AppShell active="fans">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-md text-on-surface">Fãs</h1>
          <p className="font-body text-body-lg text-on-surface-variant">{DISCLAIMER}</p>
        </section>

        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="Vídeos da comunidade" aside={`${videos.length} vídeos`} />
          {videos.length === 0 ? (
            <EmptyState title="Ainda sem vídeos aprovados" description="Seja o primeiro a enviar." />
          ) : (
            <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
              {videos.map((video) => (
                <FanVideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="Enviar um vídeo" />
          <FanSubmitForm />
        </section>

        <p className="font-body text-body-md text-on-surface-variant">{DISCLAIMER}</p>
      </div>
    </AppShell>
  );
}

function FanVideoCard({ video }: { video: FanVideo }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
      {video.youtubeId ? (
        <div className="relative aspect-video w-full bg-media">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
            title={video.title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 size-full"
          />
        </div>
      ) : (
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex aspect-video w-full flex-col items-center justify-center gap-gutter-sm bg-surface-container-high font-label text-label-lg text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ExternalLink className="size-6 text-on-surface-variant" strokeWidth={1.5} aria-hidden="true" />
          Abrir vídeo original
        </a>
      )}

      <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <h2 className="font-title text-title-lg text-on-surface">{video.title}</h2>
          <span className="shrink-0 rounded-full bg-surface-container-highest px-gutter-sm py-0.5 font-label text-label-sm text-on-surface-variant">
            Não oficial
          </span>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">por {video.creator}</p>
        {video.note ? (
          <p className="font-body text-body-md text-on-surface-variant">{video.note}</p>
        ) : null}
      </div>
    </article>
  );
}
