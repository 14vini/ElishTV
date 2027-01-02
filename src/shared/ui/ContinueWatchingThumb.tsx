import Link from 'next/link';
import { Play } from 'lucide-react';
import { formatRemainingLabel, type ContinueEntry } from '@/lib/watch-progress';
import { cn } from '@/lib/utils';
import { CardImage } from './MediaCard';

/**
 * Card grande de "Continuar assistindo": arte 16:9 em tela cheia com scrim inferior,
 * título + "Faltam X min", barra de progresso real e botão de retomar no hover.
 */
export default function ContinueWatchingThumb({
  entry,
  className,
}: {
  entry: ContinueEntry;
  className?: string;
}) {
  const progress = Math.min(1, Math.max(0, entry.progress));
  const remaining = formatRemainingLabel(entry.duration, progress, entry.remaining);
  const percent = Math.round(progress * 100);

  return (
    <Link
      href={`/films/${entry.slug}#player`}
      data-continue-slug={entry.slug}
      data-progress={progress.toFixed(3)}
      className={cn(
        'group block w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
        <CardImage
          src={entry.artworkSrc}
          fallbackSrc={entry.artworkFallbackSrc}
          finalFallbackSrc={entry.artworkFinalSrc}
          alt={entry.imageAlt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        {/* Scrim inferior: leitura do título/tempo sem blur. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-media/95 via-media/45 to-transparent"
        />

        <span
          aria-hidden="true"
          className="absolute top-2.5 right-2.5 rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm leading-none text-on-media"
        >
          tv+
        </span>

        {/* Retomar: pílula central que aparece no hover/foco (toque continua indo direto). */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] hidden items-center justify-center opacity-0 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100 sm:flex"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-media/80 px-4 py-2 font-label text-label-md text-on-media shadow-[0_14px_34px_-14px_rgba(0,0,0,0.9)] backdrop-blur-sm">
            <Play className="size-4" fill="currentColor" aria-hidden="true" />
            Retomar
          </span>
        </span>

        <div className="absolute inset-x-0 bottom-0 z-[3] flex flex-col gap-1 p-3 pb-3.5 sm:p-4 sm:pb-4">
          <h3 className="line-clamp-2 font-title text-title-md text-on-media [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] sm:text-title-lg">
            {entry.title}
          </h3>
          <p className="flex min-w-0 items-center gap-1.5 font-label text-label-md text-on-media/90 tabular-nums">
            <Play className="size-3 shrink-0" fill="currentColor" aria-hidden="true" />
            <span className="line-clamp-1">{remaining}</span>
            <span aria-hidden="true" className="text-on-media/50">
              ·
            </span>
            <span className="text-on-media/70 tabular-nums">{percent}%</span>
          </p>
        </div>

        <div
          role="progressbar"
          aria-label={`Progresso de ${entry.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="absolute inset-x-0 bottom-0 z-[4] h-1.5 bg-white/20"
        >
          <div
            className="h-full rounded-r-full bg-accent shadow-[0_0_12px_rgba(10,132,255,0.65)]"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </Link>
  );
}
