import type { CSSProperties } from 'react';
import Link from 'next/link';
import { cn, hexToRgba } from '@/lib/utils';
import EraDitherGradient from './EraDitherGradient';

export default function PosterCard({
  href,
  image,
  imageAlt,
  title,
  subtitle,
  rank,
  badge,
  align = 'left',
  subtitleFirst = false,
  subtitleTone = 'muted',
  accent,
  className,
}: {
  href: string;
  image: string;
  imageAlt: string;
  title: string;
  subtitle?: string;
  rank?: number;
  badge?: string;
  align?: 'left' | 'center';
  subtitleFirst?: boolean;
  subtitleTone?: 'muted' | 'primary';
  accent?: string;
  className?: string;
}) {
  const subtitleNode = subtitle ? (
    <span
      className={cn(
        'font-label text-label-sm tabular-nums',
        subtitleTone === 'primary' ? 'text-media-primary' : 'text-on-media-variant',
      )}
    >
      {subtitle}
    </span>
  ) : null;

  return (
    <Link
      href={href}
      className={cn(
        'group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
    >
      <div
        className={cn(
          'atv-card-frame relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container',
          accent && 'atv-card-era',
        )}
        style={
          accent
            ? ({
                '--era-glow': hexToRgba(accent, 0.55),
                '--era-ring': hexToRgba(accent, 0.35),
              } as CSSProperties)
            : undefined
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
        />
        {accent ? (
          <EraDitherGradient
            accent={accent}
            variant="card"
            className="opacity-80 mix-blend-screen"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-media via-transparent to-media/75" />
        <div className="atv-sheen pointer-events-none absolute inset-0" />
        {rank !== undefined ? (
          <span className="absolute left-gutter-md top-gutter-md z-10 font-headline text-headline-lg font-bold text-on-media tabular-nums">
            {rank}
          </span>
        ) : null}
        {badge ? (
          <span className="absolute right-gutter-md top-gutter-md z-10 rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm text-on-media">
            {badge}
          </span>
        ) : null}
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 z-10 flex flex-col gap-gutter-xs p-gutter-md',
            align === 'center' ? 'items-center text-center' : 'items-start text-left',
          )}
        >
          {subtitleFirst ? subtitleNode : null}
          <h3 className="font-title text-title-md text-on-media">{title}</h3>
          {subtitleFirst ? null : subtitleNode}
        </div>
      </div>
    </Link>
  );
}
