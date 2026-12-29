// Server-only: YouTube Data API v3 integration with cache + daily search quota guard.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { films, getWatchTarget } from '@/lib/catalog';
import { getCacheDir, getCached } from './cache';

export interface HubVideo {
  id: string;
  title: string;
  description?: string;
  publishedAt?: string;
  year?: number;
  thumbnail: string;
  duration?: string;
  seconds?: number;
  isShort?: boolean;
  url: string;
  channelTitle?: string;
  viewCount?: string;
}

export interface YouTubeVideosResult {
  videos: HubVideo[];
  source: 'youtube-api' | 'fallback';
  configured: boolean;
  fetchedAt: string;
  stale?: boolean;
  message?: string;
}

export interface YouTubeSearchResult {
  query: string;
  videos: HubVideo[];
  source: 'youtube-api' | 'youtube-web' | 'unconfigured' | 'quota' | 'fallback';
  configured: boolean;
  fetchedAt?: string;
  stale?: boolean;
  searchUrl: string;
  message?: string;
}

class QuotaExceededError extends Error {
  constructor(limit: number) {
    super(`Limite diário de buscas do YouTube atingido (${limit}).`);
    this.name = 'QuotaExceededError';
  }
}

function numberEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function minutesEnv(name: string, fallbackMinutes: number): number {
  return numberEnv(name, fallbackMinutes) * 60_000;
}

export function youtubeApiKey(): string | undefined {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  return key ? key : undefined;
}

function youtubeHandle(): string {
  const raw = process.env.YOUTUBE_HANDLE?.trim() || 'BillieEilish';
  return raw.startsWith('@') ? raw.slice(1) : raw;
}

export function parseIsoDuration(iso: string | undefined): number | undefined {
  if (!iso) return undefined;
  const match = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return undefined;
  const [, days, hours, minutes, seconds] = match.map((part) => Number(part ?? 0));
  return (days || 0) * 86400 + (hours || 0) * 3600 + (minutes || 0) * 60 + (seconds || 0);
}

export function formatVideoDuration(totalSeconds: number | undefined): string | undefined {
  if (totalSeconds === undefined || !Number.isFinite(totalSeconds) || totalSeconds <= 0) return undefined;
  const safe = Math.round(totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

function thumbFor(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function fallbackOfficialVideos(): HubVideo[] {
  const seen = new Set<string>();
  const list: HubVideo[] = [];
  for (const film of films) {
    const target = getWatchTarget(film);
    if (target.kind !== 'youtube' || !target.youtubeId || seen.has(target.youtubeId)) continue;
    seen.add(target.youtubeId);
    const seconds = (() => {
      const match = film.duration.match(/(\d+)h\s*(\d+)?m?|(\d+)m\s*(\d+)s/);
      if (!match) return undefined;
      if (match[1]) return Number(match[1]) * 3600 + Number(match[2] ?? 0) * 60;
      return Number(match[3]) * 60 + Number(match[4] ?? 0);
    })();
    list.push({
      id: target.youtubeId,
      title: film.title,
      description: film.description,
      year: film.year,
      thumbnail: thumbFor(target.youtubeId),
      duration: film.duration,
      seconds,
      isShort: false,
      url: target.url,
      channelTitle: 'Billie Eilish',
    });
  }
  return list;
}

interface YouTubeListResponse<T> {
  items?: T[];
  error?: { message?: string };
}

interface YouTubeChannelItem {
  id: string;
  snippet?: { title?: string };
  contentDetails?: { relatedPlaylists?: { uploads?: string } };
}

interface YouTubePlaylistItem {
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelTitle?: string;
    thumbnails?: Record<string, { url?: string }>;
    resourceId?: { videoId?: string };
  };
  contentDetails?: { videoId?: string };
}

interface YouTubeVideoItem {
  id: string;
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelTitle?: string;
    thumbnails?: Record<string, { url?: string }>;
  };
  contentDetails?: { duration?: string };
  statistics?: { viewCount?: string };
}

interface YouTubeSearchItem {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelTitle?: string;
    thumbnails?: Record<string, { url?: string }>;
  };
}

async function youtubeRequest<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  const body = (await response.json().catch(() => null)) as (T & YouTubeListResponse<unknown>) | null;
  if (!response.ok) {
    const detail = body?.error?.message ? `: ${body.error.message}` : '';
    throw new Error(`YouTube API ${response.status}${detail}`);
  }
  if (!body) throw new Error('Resposta vazia da YouTube API.');
  return body;
}

function bestThumbnail(
  id: string,
  thumbnails: Record<string, { url?: string }> | undefined,
): string {
  return (
    thumbnails?.maxres?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url ??
    thumbFor(id)
  );
}

function detectShort(video: { seconds?: number; title?: string; description?: string }): boolean {
  const text = `${video.title ?? ''} ${video.description ?? ''}`.toLowerCase();
  if (text.includes('#shorts') || text.includes('/shorts/')) return true;
  return video.seconds !== undefined && video.seconds > 0 && video.seconds <= 61;
}

async function resolveUploadsPlaylist(apiKey: string): Promise<{ uploadsPlaylistId: string; title: string }> {
  const cacheKey = 'youtube:channel-uploads';
  const channelId = process.env.YOUTUBE_CHANNEL_ID?.trim();
  const result = await getCached(
    cacheKey,
    7 * 24 * 60 * 60 * 1000,
    async () => {
      const base = 'https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&key=';
      let data: YouTubeListResponse<YouTubeChannelItem> | null = null;
      if (channelId) {
        data = await youtubeRequest<YouTubeListResponse<YouTubeChannelItem>>(
          `${base}${apiKey}&id=${encodeURIComponent(channelId)}`,
        );
      } else {
        const handle = youtubeHandle();
        data = await youtubeRequest<YouTubeListResponse<YouTubeChannelItem>>(
          `${base}${apiKey}&forHandle=${encodeURIComponent('@' + handle)}`,
        );
        if (!data.items?.length) {
          data = await youtubeRequest<YouTubeListResponse<YouTubeChannelItem>>(
            `${base}${apiKey}&forHandle=${encodeURIComponent(handle)}`,
          );
        }
      }
      const channel = data.items?.[0];
      const uploadsPlaylistId = channel?.contentDetails?.relatedPlaylists?.uploads;
      if (!channel || !uploadsPlaylistId) {
        throw new Error('Canal do YouTube não encontrado. Defina YOUTUBE_CHANNEL_ID no .env.');
      }
      return { uploadsPlaylistId, title: channel.snippet?.title ?? 'Billie Eilish' };
    },
    { allowStale: true },
  );
  return result.value;
}

async function loadOfficialVideos(apiKey: string): Promise<HubVideo[]> {
  const maxResults = Math.min(Math.max(numberEnv('YOUTUBE_MAX_RESULTS', 24), 1), 50);
  const channel = await resolveUploadsPlaylist(apiKey);
  const playlistData = await youtubeRequest<YouTubeListResponse<YouTubePlaylistItem>>(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(
      channel.uploadsPlaylistId,
    )}&maxResults=${maxResults}&key=${apiKey}`,
  );
  const playlistItems = playlistData.items ?? [];
  const ids = playlistItems
    .map((item) => item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId)
    .filter((id): id is string => Boolean(id));
  if (ids.length === 0) return [];

  let detailsById = new Map<string, YouTubeVideoItem>();
  try {
    const details = await youtubeRequest<YouTubeListResponse<YouTubeVideoItem>>(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${ids.join(
        ',',
      )}&key=${apiKey}`,
    );
    detailsById = new Map((details.items ?? []).map((item) => [item.id, item]));
  } catch {
    // Details only add duration/stats; keep playlist metadata if this extra call fails.
  }

  return playlistItems
    .map((item): HubVideo | null => {
      const id = item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId;
      if (!id) return null;
      const detail = detailsById.get(id);
      const snippet = detail?.snippet ?? item.snippet;
      const seconds = parseIsoDuration(detail?.contentDetails?.duration);
      const title = snippet?.title ?? 'Vídeo';
      const description = snippet?.description ?? '';
      return {
        id,
        title,
        description,
        publishedAt: snippet?.publishedAt,
        thumbnail: bestThumbnail(id, snippet?.thumbnails),
        duration: formatVideoDuration(seconds),
        seconds,
        isShort: detectShort({ seconds, title, description }),
        url: `https://www.youtube.com/watch?v=${id}`,
        channelTitle: snippet?.channelTitle ?? channel.title,
        viewCount: detail?.statistics?.viewCount,
      };
    })
    .filter((video): video is HubVideo => video !== null);
}

export async function getOfficialVideos(): Promise<YouTubeVideosResult> {
  const apiKey = youtubeApiKey();
  const fetchedAt = new Date().toISOString();
  if (!apiKey) {
    return {
      videos: fallbackOfficialVideos(),
      source: 'fallback',
      configured: false,
      fetchedAt,
      message:
        'YOUTUBE_API_KEY não configurada. Exibindo os vídeos oficiais com ID verificado no arquivo local.',
    };
  }

  try {
    const ttlMs = minutesEnv('YOUTUBE_FEED_CACHE_MINUTES', 30);
    const cached = await getCached('youtube:official-videos', ttlMs, () => loadOfficialVideos(apiKey), {
      allowStale: true,
    });
    return {
      videos: cached.value,
      source: 'youtube-api',
      configured: true,
      fetchedAt: cached.cachedAt,
      stale: cached.stale,
      message: cached.stale ? 'Exibindo o último cache disponível da YouTube API.' : undefined,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'erro desconhecido';
    return {
      videos: fallbackOfficialVideos(),
      source: 'fallback',
      configured: true,
      fetchedAt,
      message: `Falha ao consultar a YouTube API (${detail}). Exibindo vídeos verificados do arquivo local.`,
    };
  }
}

interface SearchQuotaState {
  date: string;
  count: number;
}

async function consumeSearchQuota(limit: number): Promise<void> {
  const file = path.join(getCacheDir(), 'youtube-search-quota.json');
  const today = new Date().toISOString().slice(0, 10);
  let state: SearchQuotaState = { date: today, count: 0 };
  try {
    const raw = await readFile(file, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SearchQuotaState>;
    if (parsed.date === today && typeof parsed.count === 'number') {
      state = { date: today, count: parsed.count };
    }
  } catch {
    // First search of the day.
  }
  if (state.count >= limit) throw new QuotaExceededError(limit);
  state.count += 1;
  try {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(state), 'utf8');
  } catch {
    // Quota accounting is best-effort; don't block searches if disk is read-only.
  }
}

async function loadSearchResults(apiKey: string, query: string, maxResults: number): Promise<HubVideo[]> {
  const limit = Math.max(0, numberEnv('YOUTUBE_SEARCH_DAILY_LIMIT', 20));
  await consumeSearchQuota(limit);
  const searchUrl =
    'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=moderate' +
    `&maxResults=${maxResults}&q=${encodeURIComponent(query)}&key=${apiKey}`;
  const searchData = await youtubeRequest<YouTubeListResponse<YouTubeSearchItem>>(searchUrl);
  const items = (searchData.items ?? []).filter((item) => item.id?.videoId);
  if (items.length === 0) return [];

  const ids = items.map((item) => item.id?.videoId as string);
  const durations = new Map<string, number>();
  try {
    const detail = await youtubeRequest<YouTubeListResponse<YouTubeVideoItem>>(
      `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids.join(',')}&key=${apiKey}`,
    );
    for (const item of detail.items ?? []) {
      const seconds = parseIsoDuration(item.contentDetails?.duration);
      if (seconds !== undefined) durations.set(item.id, seconds);
    }
  } catch {
    // Duration is optional metadata.
  }

  return items.map((item): HubVideo => {
    const id = item.id?.videoId as string;
    const snippet = item.snippet;
    const seconds = durations.get(id);
    const title = snippet?.title ?? 'Vídeo';
    const description = snippet?.description ?? '';
    return {
      id,
      title,
      description,
      publishedAt: snippet?.publishedAt,
      thumbnail: bestThumbnail(id, snippet?.thumbnails),
      duration: formatVideoDuration(seconds),
      seconds,
      isShort: detectShort({ seconds, title, description }),
      url: `https://www.youtube.com/watch?v=${id}`,
      channelTitle: snippet?.channelTitle,
    };
  });
}

const YT_WEB_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9,pt-BR;q=0.8',
  Accept: 'text/html,application/xhtml+xml',
};

function ytText(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  const record = value as { runs?: Array<{ text?: string }>; simpleText?: string };
  if (Array.isArray(record.runs)) return record.runs.map((run) => run.text ?? '').join('');
  return typeof record.simpleText === 'string' ? record.simpleText : '';
}

function clockToSeconds(text: string): number | undefined {
  const parts = text.split(':').map((part) => Number(part));
  if (parts.length < 2 || parts.some((part) => !Number.isFinite(part))) return undefined;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

function collectVideoRenderers(node: unknown, out: Record<string, unknown>[], limit: number): void {
  if (out.length >= limit) return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectVideoRenderers(item, out, limit);
      if (out.length >= limit) return;
    }
    return;
  }
  if (!node || typeof node !== 'object') return;
  const record = node as Record<string, unknown>;
  if (record.videoRenderer && typeof record.videoRenderer === 'object') {
    out.push(record.videoRenderer as Record<string, unknown>);
    if (out.length >= limit) return;
  }
  for (const [key, value] of Object.entries(record)) {
    if (key === 'videoRenderer') continue;
    if (value && typeof value === 'object') {
      collectVideoRenderers(value, out, limit);
      if (out.length >= limit) return;
    }
  }
}

/**
 * Busca pública no YouTube (sem chave) usando a página de resultados e o ytInitialData.
 * É o fallback de cota zero para vídeos de fãs por show quando YOUTUBE_API_KEY não está definida.
 */
async function loadKeylessWebSearch(query: string, maxResults: number): Promise<HubVideo[]> {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en-US&gl=US`;
  const response = await fetch(url, {
    headers: YT_WEB_HEADERS,
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`YouTube busca pública ${response.status}`);
  const html = await response.text();
  const marker = 'var ytInitialData = ';
  const start = html.indexOf(marker);
  const end = start >= 0 ? html.indexOf(';</script>', start) : -1;
  if (start < 0 || end < 0) throw new Error('YouTube busca pública sem ytInitialData');
  const data = JSON.parse(html.slice(start + marker.length, end)) as unknown;
  const renderers: Record<string, unknown>[] = [];
  collectVideoRenderers(data, renderers, Math.max(maxResults * 3, 18));

  const seen = new Set<string>();
  const videos: HubVideo[] = [];
  for (const renderer of renderers) {
    const id = typeof renderer.videoId === 'string' ? renderer.videoId : '';
    if (!/^[A-Za-z0-9_-]{11}$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    const title = ytText(renderer.title) || 'Vídeo';
    const owner = ytText(renderer.ownerText) || ytText(renderer.longBylineText) || 'YouTube';
    const lengthText = ytText(renderer.lengthText);
    const seconds = clockToSeconds(lengthText);
    // Ignora Shorts curtos em resultados de shows; o canal oficial cobre Shorts na outra aba.
    if (seconds !== undefined && seconds <= 61) continue;
    const thumbnails = (renderer.thumbnail as { thumbnails?: Array<{ url?: string }> } | undefined)?.thumbnails;
    const thumbnail =
      thumbnails && thumbnails.length > 0 && thumbnails[thumbnails.length - 1]?.url
        ? (thumbnails[thumbnails.length - 1].url as string)
        : thumbFor(id);
    const publishedText = ytText(renderer.publishedTimeText);
    const description = ytText(renderer.descriptionSnippet);
    videos.push({
      id,
      title,
      description: description || (publishedText ? `Publicado ${publishedText.toLowerCase()}` : undefined),
      thumbnail,
      duration: formatVideoDuration(seconds) ?? lengthText ?? undefined,
      seconds,
      isShort: false,
      url: `https://www.youtube.com/watch?v=${id}`,
      channelTitle: owner,
    });
    if (videos.length >= maxResults) break;
  }
  return videos;
}

export async function searchYouTubeVideos(
  rawQuery: string,
  options: { maxResults?: number } = {},
): Promise<YouTubeSearchResult> {
  const query = rawQuery.trim().slice(0, 160);
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const apiKey = youtubeApiKey();
  const maxResults = Math.min(Math.max(options.maxResults ?? 8, 1), 12);
  const ttlMs = minutesEnv('YOUTUBE_SEARCH_CACHE_TTL_MINUTES', 7 * 24 * 60);
  if (!apiKey) {
    try {
      const cached = await getCached(
        `youtube:web-search:${query.toLowerCase()}:${maxResults}`,
        ttlMs,
        () => loadKeylessWebSearch(query, maxResults),
        { allowStale: true },
      );
      if (cached.value.length > 0) {
        return {
          query,
          videos: cached.value,
          source: 'youtube-web',
          configured: false,
          fetchedAt: cached.cachedAt,
          stale: cached.stale,
          searchUrl,
          message: cached.stale ? 'Exibindo resultados salvos em cache.' : undefined,
        };
      }
      return {
        query,
        videos: [],
        source: 'fallback',
        configured: false,
        searchUrl,
        message:
          'Nenhum vídeo foi encontrado para essa busca. Tente outro termo ou abra a busca diretamente no YouTube.',
      };
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'erro desconhecido';
      return {
        query,
        videos: [],
        source: 'fallback',
        configured: false,
        searchUrl,
        message: `Não foi possível buscar vídeos automaticamente agora (${detail}). Use a busca manual no YouTube ou configure YOUTUBE_API_KEY.`,
      };
    }
  }
  try {
    const cached = await getCached(
      `youtube:search:${query.toLowerCase()}:${maxResults}`,
      ttlMs,
      () => loadSearchResults(apiKey, query, maxResults),
      { allowStale: true },
    );
    return {
      query,
      videos: cached.value,
      source: 'youtube-api',
      configured: true,
      fetchedAt: cached.cachedAt,
      stale: cached.stale,
      searchUrl,
      message: cached.stale ? 'Exibindo resultados salvos em cache para economizar cota.' : undefined,
    };
  } catch (error) {
    if (error instanceof QuotaExceededError) {
      return {
        query,
        videos: [],
        source: 'quota',
        configured: true,
        searchUrl,
        message:
          'O limite diário de buscas no YouTube foi atingido para proteger a cota. Tente novamente amanhã ou abra a busca diretamente no YouTube.',
      };
    }
    const detail = error instanceof Error ? error.message : 'erro desconhecido';
    return {
      query,
      videos: [],
      source: 'fallback',
      configured: true,
      searchUrl,
      message: `Não foi possível buscar vídeos agora (${detail}). Use a busca manual no YouTube.`,
    };
  }
}
