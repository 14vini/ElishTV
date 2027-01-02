import Link from 'next/link';
import { Disc3, ExternalLink, Music2, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SingleKind, SongKind } from '@/lib/discography';

export interface PlayableLinks {
  title: string;
  youtubeSlug?: string;
  youtubeVideoId?: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
}

export const KIND_LABEL: Record<SongKind, string> = {
  track: 'Faixa',
  single: 'Single',
  feature: 'Participação',
  soundtrack: 'Trilha sonora',
};

const KIND_BADGE: Record<SingleKind, string> = {
  single: 'border-outline-variant/30 bg-surface-container-highest/70 text-on-surface-variant',
  feature: 'border-primary/40 bg-primary/10 text-on-surface',
  soundtrack: 'border-accent/40 bg-accent/10 text-on-surface',
};

const watchLinkClass =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-label text-label-sm whitespace-nowrap text-on-primary shadow-[0_10px_22px_-14px_var(--primary)] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const actionLinkClass =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-outline-variant/25 bg-surface-container-low px-3 py-1 font-label text-label-sm whitespace-nowrap text-on-surface-variant transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 hover:bg-surface-container-high hover:text-on-surface active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

/** Ações de reprodução: assistir ao clipe no arquivo, abrir no YouTube, Spotify ou Apple Music. */
export default function SongActions({
  item,
  className,
}: {
  item: PlayableLinks;
  className?: string;
}) {
  const label = item.title;
  const youtubeHref = item.youtubeVideoId
    ? `https://www.youtube.com/watch?v=${item.youtubeVideoId}`
    : item.youtubeUrl;
  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {item.youtubeSlug ? (
        <Link
          href={`/films/${item.youtubeSlug}#player`}
          aria-label={`Assistir ao clipe de ${label}`}
          className={watchLinkClass}
        >
          <Play className="size-3 fill-current" aria-hidden="true" />
          Clipe
        </Link>
      ) : null}
      <a
        href={youtubeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          item.youtubeVideoId
            ? `Abrir o videoclipe de ${label} no YouTube`
            : `Procurar ${label} no YouTube`
        }
        title={item.youtubeVideoId ? 'Abrir no YouTube' : 'Procurar no YouTube'}
        className={actionLinkClass}
      >
        <ExternalLink className="size-3.5" aria-hidden="true" />
        YouTube
      </a>
      <a
        href={item.spotifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ouvir ${label} no Spotify`}
        title="Ouvir no Spotify"
        className={actionLinkClass}
      >
        <Music2 className="size-3.5" aria-hidden="true" />
        Spotify
      </a>
      <a
        href={item.appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ouvir ${label} no Apple Music`}
        title="Ouvir no Apple Music"
        className={actionLinkClass}
      >
        <Disc3 className="size-3.5" aria-hidden="true" />
        Apple Music
      </a>
    </div>
  );
}

export function KindBadge({ kind }: { kind: SingleKind }) {
  return (
    <span
      className={cn(
        'rounded-full border px-2 py-0.5 font-label text-label-sm whitespace-nowrap',
        KIND_BADGE[kind],
      )}
    >
      {KIND_LABEL[kind]}
    </span>
  );
}

export function ClipBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-label text-label-sm whitespace-nowrap text-primary">
      <Play className="size-3 fill-current" aria-hidden="true" />
      Clipe
    </span>
  );
}
