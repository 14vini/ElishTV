import Link from 'next/link';
import { Play } from 'lucide-react';
import type { HubVideo } from '@/lib/server/youtube';
import { cn } from '@/lib/utils';
import { CardImage } from './MediaCard';

export default function VideoTile({
  video,
  href,
  className,
}: {
  video: HubVideo;
  href?: string;
  className?: string;
}) {
  const target = href ?? `/videos?v=${encodeURIComponent(video.id)}`;
  const meta = [video.channelTitle || 'Billie Eilish', video.year ?? video.duration]
    .filter(Boolean)
    .join(' · ');

  return (
    <Link
      href={target}
      className={cn(
        'group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
        <CardImage
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="inline-flex size-12 scale-75 items-center justify-center rounded-full bg-media/80 text-on-media shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-focus-visible:scale-100">
            <Play className="size-5 translate-x-0.5" fill="currentColor" aria-hidden="true" />
          </span>
        </span>
        {video.isShort ? (
          <span className="absolute top-2 left-2 rounded-sm bg-media/80 px-1.5 py-0.5 font-label text-label-sm text-on-media">
            Short
          </span>
        ) : null}
        {video.duration ? (
          <span className="absolute right-2 bottom-2 rounded-sm bg-media/85 px-1.5 py-0.5 font-label text-label-sm text-on-media tabular-nums">
            {video.duration}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-gutter-xs px-gutter-xs">
        <h3 className="line-clamp-2 font-title text-title-md text-balance text-on-surface">{video.title}</h3>
        <p className="line-clamp-1 font-label text-label-md text-on-surface-variant tabular-nums">{meta}</p>
      </div>
    </Link>
  );
}
