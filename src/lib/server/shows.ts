// Server-only: chronological tours & shows archive.
// Setlist.fm supplies real setlists; Ticketmaster adds future dates; local curated data is the fallback.
import { getCached } from './cache';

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

const localShows: Show[] = [
  {
    id: 'local-2018-10-20-oakland',
    date: '2018-10-20',
    year: 2018,
    city: 'Oakland',
    country: 'Estados Unidos',
    venue: '',
    tour: '1 by 1 Tour',
    setlist: [],
    source: 'local',
    note: 'Cidade de abertura da 1 by 1 Tour.',
  },
  {
    id: 'local-2019-04-13-coachella',
    date: '2019-04-13',
    year: 2019,
    city: 'Indio',
    country: 'Estados Unidos',
    venue: 'Empire Polo Club',
    tour: 'When We All Fall Asleep Tour',
    setlist: [],
    source: 'local',
    note: 'Abertura da turnê no Coachella.',
  },
  {
    id: 'local-2019-09-07-lollapalooza-berlin',
    date: '2019-09-07',
    year: 2019,
    city: 'Berlim',
    country: 'Alemanha',
    venue: 'Olympiapark',
    tour: 'When We All Fall Asleep Tour',
    setlist: [],
    source: 'local',
    note: 'Lollapalooza Berlin.',
  },
  {
    id: 'local-2019-10-19-we-can-survive',
    date: '2019-10-19',
    year: 2019,
    city: 'Los Angeles',
    country: 'Estados Unidos',
    venue: 'Hollywood Bowl',
    tour: 'Show avulso',
    setlist: [],
    source: 'local',
    note: 'We Can Survive 2019.',
  },
  {
    id: 'local-2019-11-17-corona-capital',
    date: '2019-11-17',
    year: 2019,
    city: 'Cidade do México',
    country: 'México',
    venue: 'Autódromo Hermanos Rodríguez',
    tour: 'When We All Fall Asleep Tour',
    setlist: [],
    source: 'local',
    note: 'Encerramento da turnê após 66 shows.',
  },
  {
    id: 'local-2020-03-09-miami',
    date: '2020-03-09',
    year: 2020,
    city: 'Miami',
    country: 'Estados Unidos',
    venue: '',
    tour: 'Where Do We Go? World Tour',
    setlist: [],
    source: 'local',
    note: 'Abertura da primeira turnê em arenas; interrompida dias depois pela pandemia.',
  },
  {
    id: 'local-2022-02-03-new-orleans',
    date: '2022-02-03',
    year: 2022,
    city: 'Nova Orleans',
    country: 'Estados Unidos',
    venue: 'Smoothie King Center',
    tour: 'Happier Than Ever, The World Tour',
    setlist: [],
    source: 'local',
    note: 'Abertura da turnê.',
  },
  {
    id: 'local-2022-04-16-coachella',
    date: '2022-04-16',
    year: 2022,
    city: 'Indio',
    country: 'Estados Unidos',
    venue: 'Empire Polo Club',
    tour: 'Happier Than Ever, The World Tour',
    setlist: [],
    source: 'local',
    note: 'Headliner do Coachella (shows em 16 e 23 de abril).',
  },
  {
    id: 'local-2022-06-10-the-o2',
    date: '2022-06-10',
    year: 2022,
    city: 'Londres',
    country: 'Reino Unido',
    venue: 'The O2',
    tour: 'Happier Than Ever, The World Tour',
    setlist: [],
    source: 'local',
    note: 'Shows entre 10 e 16 de junho, gravados para Billie Eilish: Live at the O2.',
  },
  {
    id: 'local-2022-06-24-glastonbury',
    date: '2022-06-24',
    year: 2022,
    city: 'Pilton',
    country: 'Reino Unido',
    venue: 'Worthy Farm',
    tour: 'Show avulso',
    setlist: [],
    source: 'local',
    note: 'Headliner do Glastonbury.',
  },
  {
    id: 'local-2022-12-13-kia-forum',
    date: '2022-12-13',
    year: 2022,
    city: 'Inglewood',
    country: 'Estados Unidos',
    venue: 'Kia Forum',
    tour: 'Happier Than Ever, The World Tour',
    setlist: [],
    source: 'local',
    note: 'Hometown Encore: três shows entre 13 e 16 de dezembro.',
  },
  {
    id: 'local-2024-08-11-olympics',
    date: '2024-08-11',
    year: 2024,
    city: 'Long Beach',
    country: 'Estados Unidos',
    venue: 'Belmont Shore',
    tour: 'Show avulso',
    setlist: [],
    source: 'local',
    note: 'Cerimônia de encerramento das Olimpíadas de 2024.',
  },
  {
    id: 'local-2024-09-29-quebec-city',
    date: '2024-09-29',
    year: 2024,
    city: 'Quebec City',
    country: 'Canadá',
    venue: 'Videotron Centre',
    tour: 'HIT ME HARD AND SOFT: The Tour',
    setlist: [],
    source: 'local',
    note: 'Abertura da sétima turnê headline.',
  },
  {
    id: 'local-2025-07-10-the-o2',
    date: '2025-07-10',
    year: 2025,
    city: 'Londres',
    country: 'Reino Unido',
    venue: 'The O2',
    tour: 'HIT ME HARD AND SOFT: The Tour',
    setlist: [],
    source: 'local',
    note: 'Residência de seis noites em julho de 2025.',
  },
  {
    id: 'local-2025-07-19-co-op-live',
    date: '2025-07-19',
    year: 2025,
    city: 'Manchester',
    country: 'Reino Unido',
    venue: 'Co-op Live',
    tour: 'HIT ME HARD AND SOFT: The Tour',
    setlist: [],
    source: 'local',
    note: 'Shows de 19 a 23 de julho, gravados para o filme 3D de 2026.',
  },
  {
    id: 'local-2025-11-23-san-francisco',
    date: '2025-11-23',
    year: 2025,
    city: 'São Francisco',
    country: 'Estados Unidos',
    venue: 'Chase Center',
    tour: 'HIT ME HARD AND SOFT: The Tour',
    setlist: [],
    source: 'local',
    note: 'Encerramento da turnê após 106 shows.',
  },
  {
    id: 'local-2027-06-23-glastonbury',
    date: '2027-06-23',
    year: 2027,
    city: 'Pilton',
    country: 'Reino Unido',
    venue: 'Worthy Farm',
    tour: 'Festival',
    setlist: [],
    source: 'local',
    upcoming: true,
    note: 'Glastonbury 2027: headliner anunciada em novembro de 2026.',
  },
  {
    id: 'local-2027-06-30-roskilde',
    date: '2027-06-30',
    year: 2027,
    city: 'Roskilde',
    country: 'Dinamarca',
    venue: 'Roskilde Festival',
    tour: 'Festival',
    setlist: [],
    source: 'local',
    upcoming: true,
    note: 'Roskilde Festival 2027: headliner anunciada em novembro de 2026.',
  },
  {
    id: 'local-2027-07-03-bst-hyde-park',
    date: '2027-07-03',
    year: 2027,
    city: 'Londres',
    country: 'Reino Unido',
    venue: 'Hyde Park',
    tour: 'Festival',
    setlist: [],
    source: 'local',
    upcoming: true,
    note: 'BST Hyde Park 2027: headliner anunciada em novembro de 2026.',
  },
];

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
      'SETLISTFM_API_KEY e TICKETMASTER_API_KEY não configuradas. Exibindo o arquivo local de shows (sem setlists). Preencha o .env para carregar todos os shows e setlists reais.',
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
      `Não foi possível carregar o Setlist.fm agora (${detail}). Exibindo o arquivo local de shows.`,
      setlistfmConfigured,
    );
  }
}

export async function getShowById(id: string): Promise<Show | undefined> {
  const { shows } = await getShows();
  return shows.find((show) => show.id === id);
}
