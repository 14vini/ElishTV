import Link from 'next/link';
import { ArrowUpRight, Play } from 'lucide-react';
import {
  getEra,
  getEraAccent,
  getFilmArtwork,
  type Film,
  type FilmType,
} from '@/lib/catalog';
import type { HubVideo } from '@/lib/server/youtube';
import { CardImage } from './MediaCard';
import SectionHeader from './SectionHeader';

const TYPE_LABEL: Record<FilmType, string> = {
  'Concert Film': 'Filme de show',
  'Music Video': 'Clipe',
  Documentary: 'Documentário',
  'Live Session': 'Sessão ao vivo',
  'Awards Performance': 'Performance em premiação',
  Interview: 'Entrevista',
  Trailer: 'Trailer',
  'Behind the Scenes': 'Bastidores',
};

interface HighlightItem {
  key: string;
  href: string;
  eyebrow: string;
  title: string;
  meta: string;
  imageSrc: string;
  imageFallbackSrc?: string;
  imageFinalSrc?: string;
  accent: string;
}

function filmToItem(film: Film): HighlightItem {
  const artwork = getFilmArtwork(film);
  const era = getEra(film.eraId);
  return {
    key: `film-${film.slug}`,
    href: `/films/${film.slug}`,
    eyebrow: TYPE_LABEL[film.type] ?? film.type,
    title: film.title,
    meta: [era?.numeral, String(film.year), film.duration].filter(Boolean).join(' · '),
    imageSrc: artwork.src,
    imageFallbackSrc: artwork.fallbackSrc,
    imageFinalSrc: film.image,
    accent: getEraAccent(film.eraId),
  };
}

function videoToItem(video: HubVideo): HighlightItem {
  return {
    key: `video-${video.id}`,
    href: `/videos?v=${encodeURIComponent(video.id)}`,
    eyebrow: video.channelTitle || 'YouTube oficial',
    title: video.title,
    meta: [video.year ? String(video.year) : null, video.duration ?? null].filter(Boolean).join(' · ') || 'Vídeo oficial',
    imageSrc: video.thumbnail,
    imageFinalSrc: video.thumbnail,
    accent: '#0A84FF',
  };
}

/**
 * Bloco editorial "Mais no acervo": substitui as três fileiras separadas
 * (Ao vivo & especiais, Entrevistas, Últimos vídeos oficiais) por um destaque
 * grande + lista compacta, deixando a home mais escaneável.
 */
export default function ArchiveHighlights({
  specials,
  interviews,
  videos,
}: {
  specials: Film[];
  interviews: Film[];
  videos: HubVideo[];
}) {
  const featureFilm =
    specials.find((film) => film.type === 'Live Session' || film.type === 'Awards Performance') ??
    specials[0] ??
    interviews[0];
  const feature = featureFilm ? filmToItem(featureFilm) : null;
  const featureEra = featureFilm ? getEra(featureFilm.eraId) : undefined;
  const featureDescription = featureFilm?.description;

  const recentInterviews = [...interviews].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  const items: HighlightItem[] = [];
  const seen = new Set<string>(feature ? [feature.key] : []);

  const addFilm = (film: Film) => {
    const item = filmToItem(film);
    if (seen.has(item.key)) return;
    seen.add(item.key);
    items.push(item);
  };
  const addVideo = (video: HubVideo) => {
    const item = videoToItem(video);
    if (seen.has(item.key)) return;
    seen.add(item.key);
    items.push(item);
  };

  recentInterviews.slice(0, 2).forEach(addFilm);
  videos.slice(0, 2).forEach(addVideo);
  const pool = [
    ...recentInterviews.slice(2),
    ...specials.filter((film) => film.slug !== featureFilm?.slug),
  ];
  let poolIndex = 0;
  while (items.length < 4 && poolIndex < pool.length) {
    const next = pool[poolIndex];
    poolIndex += 1;
    if (next) addFilm(next);
  }
  const secondary = items.slice(0, 4);

  if (!feature && secondary.length === 0) return null;

  return (
    <section aria-label="Mais no acervo" className="flex flex-col gap-gutter-md">
      <SectionHeader
        title="Mais no acervo"
        href="/search"
        hrefLabel="Explorar acervo"
        subtitle="Entrevistas, especiais ao vivo e os últimos vídeos oficiais em um só lugar."
      />

      <div className="grid gap-gutter-lg lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-stretch">
        {feature ? (
          <Link
            href={feature.href}
            className="group relative isolate flex aspect-video min-h-[260px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-outline-variant/25 bg-media text-on-media focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:aspect-auto lg:h-full lg:min-h-[380px]"
          >
            <CardImage
              src={feature.imageSrc}
              fallbackSrc={feature.imageFallbackSrc}
              finalFallbackSrc={feature.imageFinalSrc}
              alt={feature.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/45 to-black/10"
            />
            <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

            <div className="relative z-10 flex flex-col gap-2 p-gutter-md sm:p-gutter-lg">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 font-label text-label-sm text-white backdrop-blur-sm">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full"
                    style={{
                      backgroundColor: feature.accent,
                      boxShadow: `0 0 10px ${feature.accent}`,
                    }}
                  />
                  {feature.eyebrow}
                </span>
                {featureEra ? (
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-label text-label-sm text-white/90 backdrop-blur-sm">
                    {featureEra.numeral}
                  </span>
                ) : null}
              </div>
              <h3 className="line-clamp-2 max-w-2xl text-balance font-title text-title-lg text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.55)] sm:text-headline-md">
                {feature.title}
              </h3>
              {featureDescription ? (
                <p className="line-clamp-2 hidden max-w-xl font-body text-body-md text-white/78 sm:block">
                  {featureDescription}
                </p>
              ) : null}
              <div className="flex items-center justify-between gap-gutter-sm pt-1">
                <span className="font-label text-label-md text-white/70 tabular-nums">
                  {feature.meta}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-2 font-label text-label-md text-white backdrop-blur-sm transition-colors duration-200 group-hover:bg-white group-hover:text-media">
                  <Play className="size-3.5" fill="currentColor" aria-hidden="true" />
                  Assistir
                </span>
              </div>
            </div>
          </Link>
        ) : null}

        <ul className="flex min-w-0 flex-col gap-gutter-sm">
          {secondary.map((item) => (
            <li key={item.key} className="flex-1">
              <Link
                href={item.href}
                className="group flex h-full items-center gap-gutter-sm rounded-lg border border-transparent p-2 transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline-variant/25 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="relative aspect-video w-[124px] shrink-0 overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container sm:w-[152px]">
                  <CardImage
                    src={item.imageSrc}
                    fallbackSrc={item.imageFallbackSrc}
                    finalFallbackSrc={item.imageFinalSrc}
                    alt={item.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-black/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-media/80 text-on-media shadow-[0_8px_20px_-8px_rgba(0,0,0,0.8)]">
                      <Play className="size-3.5 translate-x-px" fill="currentColor" aria-hidden="true" />
                    </span>
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.accent }}
                    />
                    <span className="line-clamp-1">{item.eyebrow}</span>
                  </span>
                  <h3 className="line-clamp-2 font-title text-title-md text-on-surface">
                    {item.title}
                  </h3>
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {item.meta}
                  </span>
                </div>

                <ArrowUpRight
                  className="size-4 shrink-0 text-on-surface-variant opacity-60 transition-[translate,opacity] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
