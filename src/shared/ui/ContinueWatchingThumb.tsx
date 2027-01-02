import Link from 'next/link';
import { Play } from 'lucide-react';
import { getFilmArtwork, type Film } from '@/lib/catalog';
import { cn } from '@/lib/utils';
import { CardImage } from './MediaCard';

/**
 * Miniatura do card "Continuar assistindo" no estilo Stitch Home:
 * arte 16:9 em tela cheia com scrim inferior, chip "tv+", título + tempo restante
 * sobrepostos no canto inferior esquerdo e barra de progresso na base da imagem.
 */
export default function ContinueWatchingThumb({
  film,
  className,
}: {
  film: Film;
  className?: string;
}) {
  const artwork = getFilmArtwork(film);
  const progress =
    film.progress !== undefined && Number.isFinite(film.progress)
      ? Math.min(1, Math.max(0, film.progress))
      : null;
  const meta = film.remaining ?? `${film.type} · ${film.year}`;

  return (
    <Link
      href={`/films/${film.slug}#player`}
      className={cn(
        'group block w-full rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
        <CardImage
          src={artwork.src}
          fallbackSrc={artwork.fallbackSrc}
          finalFallbackSrc={film.image}
          alt={film.imageAlt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        {/* Scrim inferior: garante leitura do título/tempo sem blur. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-media/95 via-media/40 to-transparent"
        />

        <span
          aria-hidden="true"
          className="absolute top-2 right-2 rounded-sm bg-media/75 px-1.5 py-0.5 font-label text-label-sm leading-none text-on-media"
        >
          tv+
        </span>

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-2.5 pb-3 sm:p-3 sm:pb-3.5">
          <h3 className="line-clamp-2 font-title text-title-md text-on-media [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]">
            {film.title}
          </h3>
          <p className="flex min-w-0 items-center gap-1 font-label text-label-md text-on-media/85 tabular-nums">
            <Play className="size-3 shrink-0" fill="currentColor" aria-hidden="true" />
            <span className="line-clamp-1">{meta}</span>
          </p>
        </div>

        {progress !== null ? (
          <div
            role="progressbar"
            aria-label={`Progresso de ${film.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="absolute inset-x-0 bottom-0 h-1 bg-white/20"
          >
            <div className="h-full bg-accent" style={{ width: `${progress * 100}%` }} />
          </div>
        ) : null}
      </div>
    </Link>
  );
}
