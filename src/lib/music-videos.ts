import {
  DEFAULT_ERA_ACCENT,
  films,
  getEra,
  getEraAccent,
  getFilmArtwork,
  getWatchTarget,
  type Era,
  type Film,
} from './catalog';

export type SortDirection = 'asc' | 'desc';

/**
 * Datas de lançamento dos videoclipes (ISO YYYY-MM-DD), usadas para ordenar
 * os clipes do mais antigo ao mais recente. Slugs novos que ainda não estejam
 * aqui caem no fallback `${film.year}-01-01`.
 */
export const VIDEO_RELEASE_DATES: Record<string, string> = {
  'ocean-eyes': '2016-03-24',
  bellyache: '2017-02-24',
  bored: '2017-03-30',
  idontwannabeyouanymore: '2017-08-11',
  lovely: '2018-04-19',
  'you-should-see-me-in-a-crown': '2018-07-18',
  'when-the-partys-over': '2018-10-17',
  'come-out-and-play': '2018-11-20',
  'bury-a-friend': '2019-01-30',
  'bad-guy': '2019-03-29',
  'all-the-good-girls-go-to-hell': '2019-09-03',
  'everything-i-wanted': '2020-01-23',
  'no-time-to-die': '2020-10-01',
  'therefore-i-am': '2020-11-12',
  'your-power': '2021-04-29',
  'lost-cause': '2021-06-02',
  nda: '2021-07-08',
  'happier-than-ever': '2021-07-30',
  'male-fantasy': '2021-10-01',
  'what-was-i-made-for': '2023-07-13',
  lunch: '2024-05-17',
  skinny: '2024-05-17',
  chihiro: '2024-06-06',
  guess: '2024-08-01',
  'birds-of-a-feather': '2024-09-27',
};

export interface MusicVideoAlbum {
  id: string;
  title: string;
  kind: string;
  year: string;
}

const SINGLES_ALBUM: MusicVideoAlbum = {
  id: 'singles-e-trilhas',
  title: 'Singles e trilhas',
  kind: 'Avulsos',
  year: '',
};

const ALBUM_META: Record<string, MusicVideoAlbum> = {
  'dont-smile-at-me': {
    id: 'dont-smile-at-me',
    title: "don't smile at me",
    kind: 'EP',
    year: '2017',
  },
  'when-we-all-fall-asleep': {
    id: 'when-we-all-fall-asleep',
    title: 'WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?',
    kind: 'Álbum',
    year: '2019',
  },
  'happier-than-ever': {
    id: 'happier-than-ever',
    title: 'Happier Than Ever',
    kind: 'Álbum',
    year: '2021',
  },
  'hit-me-hard-and-soft': {
    id: 'hit-me-hard-and-soft',
    title: 'HIT ME HARD AND SOFT',
    kind: 'Álbum',
    year: '2024',
  },
  'singles-e-trilhas': SINGLES_ALBUM,
};

/** Ordem cronológica das eras (Era I → Era IV). */
const ERA_ORDER = [
  'dont-smile-at-me',
  'when-we-all-fall-asleep',
  'happier-than-ever',
  'hit-me-hard-and-soft',
];

/** Ordem de exibição da visão "Por álbum". */
const ALBUM_ORDER = [
  'dont-smile-at-me',
  'when-we-all-fall-asleep',
  'happier-than-ever',
  'hit-me-hard-and-soft',
  'singles-e-trilhas',
];

/** Clipes que não pertencem ao álbum da era: singles avulsos e trilhas. */
const NON_ALBUM_VIDEO_SLUGS = new Set([
  'what-was-i-made-for',
  'no-time-to-die',
  'everything-i-wanted',
  'therefore-i-am',
  'lovely',
  'come-out-and-play',
  'bored',
  'guess',
]);

export function getVideoReleaseDate(film: Film): string {
  return VIDEO_RELEASE_DATES[film.slug] ?? `${film.year}-01-01`;
}

/** Miniatura 16:9 do clipe: YouTube (maxres → hqdefault) quando há ID oficial; senão a arte do catálogo. */
export function getMusicVideoThumbnail(film: Film): { src: string; fallbackSrc?: string } {
  // Usa a mesma arte real do catálogo (ID oficial do YouTube ou imagem local de fallback).
  const { src, fallbackSrc } = getFilmArtwork(film);
  return fallbackSrc ? { src, fallbackSrc } : { src };
}

export function getMusicVideoAlbum(film: Film): MusicVideoAlbum {
  if (NON_ALBUM_VIDEO_SLUGS.has(film.slug)) return SINGLES_ALBUM;
  return ALBUM_META[film.eraId] ?? SINGLES_ALBUM;
}

/** Todos os clipes do catálogo (derivados de films) ordenados por data de lançamento. */
export function getMusicVideosSorted(direction: SortDirection = 'desc'): Film[] {
  return films
    .filter((film) => film.type === 'Music Video')
    .sort((a, b) => {
      const byDate = getVideoReleaseDate(a).localeCompare(getVideoReleaseDate(b));
      if (byDate !== 0) return direction === 'asc' ? byDate : -byDate;
      return a.title.localeCompare(b.title, 'pt-BR');
    });
}

export interface EraVideoGroup {
  era: Era;
  accent: string;
  videos: Film[];
}

/** Agrupa os clipes por era (Era I → IV), com os clipes de cada era em ordem cronológica. */
export function groupVideosByEra(): EraVideoGroup[] {
  const byEra = new Map<string, Film[]>();
  for (const film of getMusicVideosSorted('asc')) {
    const list = byEra.get(film.eraId);
    if (list) list.push(film);
    else byEra.set(film.eraId, [film]);
  }

  const orderedIds = [
    ...ERA_ORDER.filter((id) => byEra.has(id)),
    ...[...byEra.keys()].filter((id) => !ERA_ORDER.includes(id)),
  ];

  return orderedIds.map((eraId) => {
    const list = byEra.get(eraId) ?? [];
    const era = getEra(eraId) ?? {
      id: eraId,
      numeral: 'ERA',
      title: eraId,
      years: String(Math.min(...list.map((film) => film.year))),
      description: '',
      image: '',
      imageAlt: '',
      color: DEFAULT_ERA_ACCENT,
    };
    return { era, accent: getEraAccent(era.id), videos: list };
  });
}

export interface AlbumVideoGroup {
  album: MusicVideoAlbum;
  accent: string;
  videos: Film[];
}

/** Agrupa os clipes por álbum (com "Singles e trilhas" no fim), em ordem cronológica dentro de cada grupo. */
export function groupVideosByAlbum(): AlbumVideoGroup[] {
  const byAlbum = new Map<string, Film[]>();
  for (const film of getMusicVideosSorted('asc')) {
    const album = getMusicVideoAlbum(film);
    const list = byAlbum.get(album.id);
    if (list) list.push(film);
    else byAlbum.set(album.id, [film]);
  }

  return ALBUM_ORDER.filter((id) => byAlbum.has(id)).map((id) => ({
    album: ALBUM_META[id],
    accent: getEra(id) ? getEraAccent(id) : DEFAULT_ERA_ACCENT,
    videos: byAlbum.get(id) ?? [],
  }));
}

export interface MusicVideoCard {
  slug: string;
  title: string;
  year: number;
  duration: string;
  releaseDate: string;
  thumbnail: string;
  fallbackThumbnail?: string;
  eraId: string;
  albumId: string;
  albumTitle: string;
  albumKind: string;
  albumYear: string;
  accent: string;
  /** ID oficial no YouTube, quando o clipe toca no player incorporado. */
  youtubeId?: string;
  description: string;
  directors?: string;
  /** Registro completo do catálogo (para metadados e links do palco). */
  film: Film;
}

export interface MusicVideoEraGroup {
  eraId: string;
  numeral: string;
  title: string;
  years: string;
  accent: string;
  videos: MusicVideoCard[];
}

export interface MusicVideoAlbumGroup {
  albumId: string;
  /** Era associada ao álbum (vazio em "Singles e trilhas"). */
  eraId?: string;
  accent: string;
  title: string;
  kind: string;
  year: string;
  videos: MusicVideoCard[];
}

export interface MusicVideoLibrary {
  total: number;
  eraGroups: MusicVideoEraGroup[];
  albumGroups: MusicVideoAlbumGroup[];
}

export function toMusicVideoCard(film: Film): MusicVideoCard {
  const { src, fallbackSrc } = getMusicVideoThumbnail(film);
  const album = getMusicVideoAlbum(film);
  const target = getWatchTarget(film);
  return {
    slug: film.slug,
    title: film.title,
    year: film.year,
    duration: film.duration,
    releaseDate: getVideoReleaseDate(film),
    thumbnail: src,
    fallbackThumbnail: fallbackSrc,
    eraId: film.eraId,
    albumId: album.id,
    albumTitle: album.title,
    albumKind: album.kind,
    albumYear: album.year,
    accent: getEraAccent(film.eraId),
    youtubeId: target.kind === 'youtube' ? target.youtubeId : undefined,
    description: film.description,
    directors: film.directors,
    film,
  };
}

/** Estrutura pronta para a galeria (dados serializáveis para o componente client). */
export function createMusicVideoLibrary(): MusicVideoLibrary {
  const eraGroups: MusicVideoEraGroup[] = groupVideosByEra().map(({ era, accent, videos }) => ({
    eraId: era.id,
    numeral: era.numeral,
    title: era.title,
    years: era.years,
    accent,
    videos: videos.map(toMusicVideoCard),
  }));

  const albumGroups: MusicVideoAlbumGroup[] = groupVideosByAlbum().map(({ album, accent, videos }) => {
    const era = getEra(album.id);
    return {
      albumId: album.id,
      eraId: era?.id,
      accent,
      title: album.title,
      kind: album.kind,
      year: album.year,
      videos: videos.map(toMusicVideoCard),
    };
  });

  const total = eraGroups.reduce((sum, group) => sum + group.videos.length, 0);
  return { total, eraGroups, albumGroups };
}
