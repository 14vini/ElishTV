import Link from 'next/link';
import { MoreHorizontal, Play } from 'lucide-react';
import type { Film } from '@/lib/catalog';

export default function ContinueWatchingCard({ film }: { film: Film }) {
  const progress = Math.round((film.progress ?? 0) * 100);

  return (
    <Link
      href={`/films/${film.slug}#player`}
      className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="atv-card-frame relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={film.image}
          alt={film.imageAlt}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-media/95 via-media/20 to-media/45" />
        <div className="atv-sheen pointer-events-none absolute inset-0" />

        <div className="relative z-10 flex justify-end">
          <span className="rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media">
            tv+
          </span>
        </div>

        <div className="relative z-10 flex flex-col gap-1">
          <h3 className="font-title text-title-md text-on-media">{film.title}</h3>
          <div className="flex items-center justify-between text-on-media-variant">
            <span className="inline-flex items-center gap-1 font-label text-label-sm tabular-nums">
              <Play className="size-2.5" fill="currentColor" aria-hidden="true" />
              {film.remaining ?? 'In Watchlist'}
            </span>
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-1 bg-[#31353d]/80">
          <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </Link>
  );
}
