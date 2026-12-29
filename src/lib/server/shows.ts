// Server-only: chronological tours & shows archive.
// Setlist.fm supplies real setlists; Ticketmaster adds future dates; local curated data is the fallback.
import { getCached } from './cache';
import { archiveShows } from '../shows-archive-data';

export type ShowSource = 'setlistfm' | 'ticketmaster' | 'local';

export interface Show {
  id: string;
  date: string;
  year: number;
  city: string;
  country: string;
  venue: string;
  tour: string;
  setlist: string[];
  url?: string;
  source: ShowSource;
  upcoming?: boolean;
  note?: string;
  sourceUrl?: string;
}

export interface ShowsResult {
  shows: Show[];
  source: 'setlistfm' | 'local';
  setlistfmConfigured: boolean;
  ticketmasterConfigured: boolean;
  fetchedAt: string;
  stale?: boolean;
  truncated?: boolean;
  totalFromSetlistfm?: number;
  message?: string;
}

function numberEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function slugifyCity(city: string): string {
  return city
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Complete static archive of Billie Eilish shows (7 headlining tours + verified festivals/one-offs).
// Generated from Wikipedia tour-date tables; see research/shows/README.md and src/lib/shows-archive-data.ts.
const localShows: Show[] = (() => {
  const usedIds = new Map<string, number>();
  return archiveShows.map((seed) => {
    const baseId = `archive-${seed.date}-${slugifyCity(seed.city)}`;
    const count = (usedIds.get(baseId) ?? 0) + 1;
    usedIds.set(baseId, count);
    return {
      id: count === 1 ? baseId : `${baseId}-${count}`,
      date: seed.date,
      year: Number(seed.date.slice(0, 4)),
      city: seed.city,
      country: seed.country,
      venue: seed.venue,
      tour: seed.tour,
      setlist: [],
      source: 'local' as const,
      ...(seed.upcoming ? { upcoming: true } : {}),
      ...(seed.note ? { note: seed.note } : {}),
      ...(seed.sourceUrl ? { sourceUrl: seed.sourceUrl } : {}),
    };
  });
})();

function sortShows(shows: Show[]): Show[] {
  return [...shows].sort((a, b) => b.date.localeCompare(a.date) || a.city.localeCompare(b.city));
}

function dedupeShows(shows: Show[]): Show[] {
  const byKey = new Map<string, Show>();
  const keyOf = (show: Show) => show.date;
  // Priority: setlist.fm > ticketmaster > local.
  const priority: Record<ShowSource, number> = { local: 0, ticketmaster: 1, setlistfm: 2 };
  for (const show of shows) {
    const key = keyOf(show);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, show);
      continue;
    }
    const next = priority[show.source] >= priority[existing.source] ? show : existing;
    const other = next === show ? existing : show;
    byKey.set(key, {
      ...next,
      setlist: next.setlist.length > 0 ? next.setlist : other.setlist,
      note: next.note ?? other.note,
      sourceUrl: next.sourceUrl ?? other.sourceUrl,
    });
  }
  return sortShows([...byKey.values()]);
}

interface SetlistFmArtistResponse {
  artist?: Array<{ mbid?: string; name?: string }>;
}

interface SetlistFmSetlist {
  id?: string;
  eventDate?: string;
  url?: string;
  tour?: { name?: string };
  venue?: {
    name?: string;
    city?: { name?: string; country?: { name?: string; code?: string } };
  };
  sets?: { set?: Array<{ song?: Array<{ name?: string }> }> };
}

interface SetlistFmSetlistsResponse {
  setlist?: SetlistFmSetlist[];
  total?: number;
  page?: number;
  itemsPerPage?: number;
}

async function setlistFmRequest<T>(path: string, apiKey: string): Promise<T> {
  const response = await fetch(`https://api.setlist.fm/rest/1.0${path}`, {
    headers: { 'x-api-key': apiKey, Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    throw new Error(`Setlist.fm ${response.status}`);
  }
  return (await response.json()) as T;
}

async function resolveArtistMbid(apiKey: string): Promise<string> {
  const configured = process.env.SETLISTFM_ARTIST_MBID?.trim();
  if (configured) return configured;
  const cached = await getCached(
    'setlistfm:artist-mbid',
    30 * 24 * 60 * 60 * 1000,
    async () => {
      const data = await setlistFmRequest<SetlistFmArtistResponse>(
        '/search/artists?artistName=Billie%20Eilish&p=1',
        apiKey,
      );
      const artists = data.artist ?? [];
      const exact = artists.find((artist) => artist.name?.toLowerCase() === 'billie eilish');
      const mbid = exact?.mbid ?? artists[0]?.mbid;
      if (!mbid) throw new Error('Artista não encontrado no Setlist.fm.');
      return mbid;
    },
    { allowStale: true },
  );
  return cached.value;
}

function isoFromSetlistDate(raw: string | undefined): string | null {
  if (!raw) return null;
  const match = raw.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function mapSetlistFm(item: SetlistFmSetlist): Show | null {
  const date = isoFromSetlistDate(item.eventDate);
  if (!date || !item.id) return null;
  const city = item.venue?.city?.name?.trim() || 'Cidade não informada';
  const country = item.venue?.city?.country?.name?.trim() || '';
  const setlist = (item.sets?.set ?? [])
    .flatMap((set) => set.song ?? [])
    .map((song) => song.name?.trim())
    .filter((name): name is string => Boolean(name));
  return {
    id: `sf-${item.id}`,
    date,
    year: Number(date.slice(0, 4)),
    city,
    country,
    venue: item.venue?.name?.trim() || '',
    tour: item.tour?.name?.trim() || 'Sem turnê',
    setlist,
    url: item.url,
    source: 'setlistfm',
  };
}

async function loadSetlistFmShows(apiKey: string): Promise<{
  shows: Show[];
  total: number;
  truncated: boolean;
}> {
  const mbid = await resolveArtistMbid(apiKey);
  const maxPages = Math.min(Math.max(numberEnv('SETLISTFM_MAX_PAGES', 8), 1), 40);
  const collected: Show[] = [];
  let total = 0;
  let fetchedItems = 0;

  for (let page = 1; page <= maxPages; page += 1) {
    let data: SetlistFmSetlistsResponse;
    try {
      data = await setlistFmRequest<SetlistFmSetlistsResponse>(
        `/search/artists/${encodeURIComponent(mbid)}/setlists?p=${page}`,
        apiKey,
      );
    } catch (error) {
      if (page === 1) throw error;
      break;
    }
    if (page === 1) total = data.total ?? 0;
    const items = data.setlist ?? [];
    fetchedItems += items.length;
    for (const item of items) {
      const mapped = mapSetlistFm(item);
      if (mapped) collected.push(mapped);
    }
    const pageSize = data.itemsPerPage ?? 20;
    if (items.length === 0 || fetchedItems >= total || page * pageSize >= total) break;
  }

  return {
    shows: dedupeShows(collected),
    total,
    truncated: total > 0 && fetchedItems < total,
  };
}

interface TicketmasterResponse {
  _embedded?: {
    events?: Array<{
      id?: string;
      name?: string;
      url?: string;
      dates?: { start?: { localDate?: string; dateTime?: string } };
      _embedded?: {
        venues?: Array<{
          name?: string;
          city?: { name?: string };
          country?: { name?: string; countryCode?: string };
        }>;
        attractions?: Array<{ name?: string }>;
      };
    }>;
  };
}

async function loadTicketmasterShows(apiKey: string): Promise<Show[]> {
  const url =
    'https://app.ticketmaster.com/discovery/v2/events.json?keyword=' +
    encodeURIComponent('Billie Eilish') +
    `&size=40&sort=date,asc&classificationName=music&apikey=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Ticketmaster ${response.status}`);
  const data = (await response.json()) as TicketmasterResponse;
  const today = new Date().toISOString().slice(0, 10);
  const shows: Show[] = [];
  for (const event of data._embedded?.events ?? []) {
    const isBillie =
      event.name?.toLowerCase().includes('billie eilish') ||
      event._embedded?.attractions?.some((attraction) =>
        attraction.name?.toLowerCase().includes('billie eilish'),
      );
    const date = event.dates?.start?.localDate;
    if (!isBillie || !date || date < today || !event.id) continue;
    const venue = event._embedded?.venues?.[0];
    shows.push({
      id: `tm-${event.id}`,
      date,
      year: Number(date.slice(0, 4)),
      city: venue?.city?.name?.trim() || 'Cidade não informada',
      country: venue?.country?.name?.trim() || venue?.country?.countryCode || '',
      venue: venue?.name?.trim() || '',
      tour: event.name?.trim() || 'Show futuro',
      setlist: [],
      url: event.url,
      source: 'ticketmaster',
      upcoming: true,
    });
  }
  return shows;
}

function localFallbackResult(message: string, configured: boolean): ShowsResult {
  return {
    shows: sortShows(localShows),
    source: 'local',
    setlistfmConfigured: configured,
    ticketmasterConfigured: Boolean(process.env.TICKETMASTER_API_KEY?.trim()),
    fetchedAt: new Date().toISOString(),
    message,
  };
}

export async function getShows(): Promise<ShowsResult> {
  const setlistKey = process.env.SETLISTFM_API_KEY?.trim();
  const ticketmasterKey = process.env.TICKETMASTER_API_KEY?.trim();
  const setlistfmConfigured = Boolean(setlistKey);
  const ticketmasterConfigured = Boolean(ticketmasterKey);

  if (!setlistfmConfigured && !ticketmasterConfigured) {
    return localFallbackResult(
      `Arquivo com ${archiveShows.length} shows (Wikipedia). Configure SETLISTFM_API_KEY para setlists reais e TICKETMASTER_API_KEY para datas futuras.`,
      false,
    );
  }

  const ttlMs = Math.max(1, numberEnv('SHOWS_CACHE_HOURS', 6)) * 60 * 60 * 1000;
  try {
    const cached = await getCached(
      'shows:archive',
      ttlMs,
      async (): Promise<ShowsResult> => {
        let setlistData: Awaited<ReturnType<typeof loadSetlistFmShows>> | null = null;
        let setlistError: string | null = null;
        if (setlistKey) {
          try {
            setlistData = await loadSetlistFmShows(setlistKey);
          } catch (error) {
            setlistError = error instanceof Error ? error.message : 'erro desconhecido';
          }
        }
        const ticketmasterShows = ticketmasterKey
          ? await loadTicketmasterShows(ticketmasterKey).catch(() => [])
          : [];
        if (setlistKey && !setlistData && ticketmasterShows.length === 0) {
          throw new Error(setlistError ?? 'Falha no Setlist.fm');
        }
        const merged = dedupeShows([
          ...localShows,
          ...ticketmasterShows,
          ...(setlistData?.shows ?? []),
        ]);
        const truncated = setlistData?.truncated ?? false;
        let message: string | undefined;
        if (setlistError) {
          message = `Setlist.fm indisponível agora (${setlistError}). Exibindo shows locais e do Ticketmaster sem setlists do Setlist.fm.`;
        } else if (setlistData && truncated) {
          message = `Exibindo ${setlistData.shows.length} shows mais recentes do Setlist.fm (de ${setlistData.total}). Aumente SETLISTFM_MAX_PAGES para carregar mais páginas.`;
        }
        return {
          shows: merged,
          source: setlistData ? 'setlistfm' : 'local',
          setlistfmConfigured,
          ticketmasterConfigured,
          fetchedAt: new Date().toISOString(),
          truncated,
          totalFromSetlistfm: setlistData?.total,
          message,
        };
      },
      { allowStale: true },
    );
    return { ...cached.value, stale: cached.stale };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'erro desconhecido';
    return localFallbackResult(
      `Não foi possível carregar o Setlist.fm agora (${detail}). Exibindo o arquivo de ${archiveShows.length} shows (Wikipedia) sem setlists.`,
      setlistfmConfigured,
    );
  }
}

export async function getShowById(id: string): Promise<Show | undefined> {
  const { shows } = await getShows();
  return shows.find((show) => show.id === id);
}
