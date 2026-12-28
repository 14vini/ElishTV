import Link from 'next/link';
import type { Film } from '@/lib/catalog';
import { cn } from '@/lib/utils';

export default function MediaCard({
  film,
  meta,
  className,
}: {
  film: Film;
  meta?: string;
  className?: string;
}) {
  const label = meta ?? `${film.type} · ${film.year} · ${film.duration}`;

  return (
    <Link
      href={`/films/${film.slug}`}
      className={cn(
        'group flex flex-col gap-gutter-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={film.image}
          alt={film.imageAlt}
          className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        <div className="atv-sheen pointer-events-none absolute inset-0" />
      </div>
      <header className="flex flex-col gap-gutter-xs px-gutter-xs">
        <h3 className="font-title text-title-md text-on-surface">{film.title}</h3>
        <p className="font-label text-label-md text-on-surface-variant tabular-nums">{label}</p>
      </header>
    </Link>
  );
}
