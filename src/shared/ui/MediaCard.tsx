import Link from 'next/link';
import type { Film } from '@/lib/catalog';

export default function MediaCard({
  film,
  rank,
  meta,
  showProgress = false,
}: {
  film: Film;
  rank?: number;
  meta?: string;
  showProgress?: boolean;
}) {
  const label = meta ?? `${film.type} · ${film.year} · ${film.duration}`;

  return (
    <Link
      href={`/films/${film.slug}`}
      className="group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={film.image}
          alt={film.imageAlt}
          className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        {rank !== undefined ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-surface/85 via-transparent to-transparent" />
            <span className="absolute bottom-2 left-3 font-display text-display-md text-on-surface tabular-nums">
              {rank}
            </span>
          </>
        ) : null}
        {showProgress && film.progress !== undefined ? (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-surface-container-highest/80">
            <div className="h-full bg-accent" style={{ width: `${Math.round(film.progress * 100)}%` }} />
          </div>
        ) : null}
      </div>
      <header className="flex flex-col gap-gutter-xs px-gutter-xs">
        <h3 className="font-title text-title-md text-on-surface">{film.title}</h3>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums">{label}</p>
      </header>
    </Link>
  );
}
