'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import YouTubePlayer from '@/shared/ui/YouTubePlayer';
import { formatDatePt } from '@/lib/format';
import type { HubVideo } from '@/lib/server/youtube';
import { cn } from '@/lib/utils';

interface SearchMeta {
  source: 'youtube-api' | 'unconfigured' | 'quota' | 'fallback';
  message?: string;
  searchUrl?: string;
  stale?: boolean;
}

export default function ShowMedia({
  city,
  year,
  setlist,
}: {
  city: string;
  year: number;
  setlist: string[];
}) {
  const defaultQuery = `Billie Eilish ${city} ${year} full show`;
  const [query, setQuery] = useState(defaultQuery);
  const [activeQuery, setActiveQuery] = useState(defaultQuery);
  const [videos, setVideos] = useState<HubVideo[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<SearchMeta>({ source: 'youtube-api' });
  const requestRef = useRef(0);

  async function runSearch(term: string) {
    const nextQuery = term.trim();
    if (nextQuery.length < 3) return;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setLoading(true);
    setActiveQuery(nextQuery);
    setVideos([]);
    setSelectedId('');
    setMeta({ source: 'youtube-api' });
    try {
      const response = await fetch(
        `/api/youtube/search?q=${encodeURIComponent(nextQuery)}&max=8`,
        { cache: 'no-store' },
      );
      const json = (await response.json().catch(() => null)) as
        | (SearchMeta & { videos?: HubVideo[]; error?: string })
        | null;
      if (requestRef.current !== requestId) return;
      if (!response.ok || !json) {
        setMeta({ source: 'fallback', message: json?.error ?? 'Não foi possível buscar vídeos agora.' });
        setVideos([]);
        return;
      }
      const nextVideos = json.videos ?? [];
      setVideos(nextVideos);
      setSelectedId(nextVideos[0]?.id ?? '');
      setMeta({
        source: json.source ?? 'fallback',
        message: json.message,
        searchUrl: json.searchUrl,
        stale: json.stale,
      });
    } catch {
      if (requestRef.current !== requestId) return;
      setMeta({ source: 'fallback', message: 'Falha de conexão ao buscar vídeos.' });
      setVideos([]);
    } finally {
      if (requestRef.current === requestId) setLoading(false);
    }
  }

  useEffect(() => {
    void runSearch(defaultQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(query);
  }

  const selected = videos.find((video) => video.id === selectedId) ?? videos[0] ?? null;
  const manualSearchUrl =
    meta.searchUrl ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(activeQuery)}`;

  function searchSong(song: string) {
    if (!song) return;
    const nextQuery = `Billie Eilish ${song} ${city} ${year} live`;
    setQuery(nextQuery);
    void runSearch(nextQuery);
  }

  return (
    <section aria-label="Vídeos do show no YouTube" className="flex flex-col gap-gutter-md">
      <div className="flex flex-col gap-gutter-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm sm:flex-row">
          <label htmlFor="show-video-query" className="sr-only">
            Buscar vídeos do show no YouTube
          </label>
          <input
            id="show-video-query"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            maxLength={160}
            className="min-h-11 w-full flex-1 rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-gutter-xs rounded-full bg-primary px-gutter-lg py-2 font-label text-label-lg text-on-primary transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Search className="size-4" aria-hidden="true" />
            {loading ? 'Buscando…' : 'Buscar'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {setlist.length > 0 ? (
            <>
              <label htmlFor="show-song-select" className="font-label text-label-md text-on-surface-variant">
                Ou busque por uma música do setlist:
              </label>
              <select
                id="show-song-select"
                defaultValue=""
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  event.currentTarget.value = '';
                  searchSong(value);
                }}
                className="min-h-11 max-w-full rounded-full border border-outline-variant/25 bg-surface-container-low px-gutter-md py-2 font-label text-label-md text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="">Escolher música…</option>
                {setlist.map((song, index) => (
                  <option key={`${song}-${index}`} value={song}>
                    {song}
                  </option>
                ))}
              </select>
            </>
          ) : null}
          <a
            href={manualSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Abrir busca no YouTube
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {loading ? (
        <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-outline-variant/25 bg-surface-container">
          <p className="font-label text-label-md text-on-surface-variant" role="status">
            Buscando vídeos de fãs no YouTube…
          </p>
        </div>
      ) : selected ? (
        <div className="flex flex-col gap-gutter-md">
          <YouTubePlayer videoId={selected.id} title={selected.title} />
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-headline-md text-balance text-on-surface">{selected.title}</h3>
            <p className="font-label text-label-md text-on-surface-variant tabular-nums">
              {[
                selected.channelTitle,
                formatDatePt(selected.publishedAt?.slice(0, 10)),
                selected.duration,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {meta.message ? (
              <p className="font-label text-label-sm text-on-surface-variant">{meta.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface">
                Vídeos encontrados para “{activeQuery}”
              </h3>
              <span className="font-label text-label-sm text-on-surface-variant">
                {videos.length} resultados · vídeos públicos de fãs, não oficiais
              </span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
              {videos.map((video) => {
                const isActive = video.id === selected.id;
                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(video.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    aria-current={isActive ? 'true' : undefined}
                    className="group flex flex-col gap-gutter-sm rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="relative block aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25 bg-surface-container">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                      />
                      {video.duration ? (
                        <span className="absolute right-2 bottom-2 rounded-sm bg-media/85 px-1.5 py-0.5 font-label text-label-sm text-on-media tabular-nums">
                          {video.duration}
                        </span>
                      ) : null}
                      {isActive ? (
                        <span className="absolute inset-0 rounded-md ring-2 ring-accent ring-inset" aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="flex flex-col gap-gutter-xs px-gutter-xs">
                      <span className="line-clamp-2 font-label text-label-lg text-on-surface">{video.title}</span>
                      <span className="line-clamp-1 font-label text-label-sm text-on-surface-variant">
                        {video.channelTitle ?? 'YouTube'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-gutter-md rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-lg">
          <p className="max-w-prose font-body text-body-md text-on-surface-variant">
            {meta.source === 'unconfigured'
              ? 'A busca automática no YouTube precisa de YOUTUBE_API_KEY no .env. Enquanto isso, abra a busca diretamente no YouTube:'
              : meta.message ??
                `Nenhum vídeo encontrado para “${activeQuery}”. Tente outra busca ou abra o YouTube.`}
          </p>
          {meta.source === 'unconfigured' ? (
            <p className="font-label text-label-sm text-on-surface-variant">
              Cada busca usa a cota diária da YouTube Data API; os resultados ficam em cache por vários dias.
            </p>
          ) : null}
          <a
            href={manualSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-gutter-xs rounded-full bg-primary px-gutter-lg py-2 font-label text-label-lg text-on-primary transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Abrir busca no YouTube
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      )}

      <p className={cn('font-label text-label-sm text-on-surface-variant')}>
        Os vídeos são encontrados publicamente no YouTube e não têm vínculo oficial com Billie Eilish. Use o
        botão “Abrir no YouTube” se o player não carregar.
      </p>
    </section>
  );
}
