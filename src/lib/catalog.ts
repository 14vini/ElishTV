export type FilmType =
  | 'Concert Film'
  | 'Music Video'
  | 'Documentary'
  | 'Live Session'
  | 'Awards Performance';

export interface Chapter {
  number: string;
  time: string;
  title: string;
  description: string;
  stage?: string;
  duration?: string;
}

export interface Credit {
  name: string;
  role: string;
  image?: string;
}

export interface Film {
  slug: string;
  title: string;
  type: FilmType;
  year: number;
  duration: string;
  eraId: string;
  image: string;
  imageAlt: string;
  badge?: string;
  description: string;
  formats: string[];
  directors?: string;
  venue?: string;
  chapters?: Chapter[];
  cast?: Credit[];
  topRank?: number;
  progress?: number;
  remaining?: string;
  categorySlugs?: string[];
}

export interface Era {
  id: string;
  numeral: string;
  title: string;
  years: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface BrowseCategory {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
}

export const eras: Era[] = [
  {
    id: 'hit-me-hard-and-soft',
    numeral: 'ERA IV',
    title: 'HIT ME HARD AND SOFT',
    years: '2024 — 2026',
    description:
      'Featuring the 3D concert film directed with James Cameron, the global arena tour, and official music videos for BIRDS OF A FEATHER and CHIHIRO.',
    image: '/images/bec661407f.jpg',
    imageAlt: 'HIT ME HARD AND SOFT Era Banner',
  },
  {
    id: 'happier-than-ever',
    numeral: 'ERA III',
    title: 'Happier Than Ever',
    years: '2021 — 2023',
    description:
      'The intimate world tour, the Hollywood Bowl love letter to Los Angeles, and the documentary that opened the archive.',
    image: '/images/b4c4e39290.jpg',
    imageAlt: 'Happier Than Ever era',
  },
  {
    id: 'when-we-all-fall-asleep',
    numeral: 'ERA II',
    title: 'WHEN WE ALL FALL ASLEEP',
    years: '2019 — 2020',
    description:
      'The Grammy-winning album cycle, the arena debut, and the iconic visuals that defined a generation.',
    image: '/images/d109da1200.jpg',
    imageAlt: 'WHEN WE ALL FALL ASLEEP era',
  },
  {
    id: 'dont-smile-at-me',
    numeral: 'ERA I',
    title: "don't smile at me",
    years: '2017 — 2018',
    description:
      'The first chapter: early performances, live sessions, and the origins of the visual archive.',
    image: '/images/7f26c5ce34.jpg',
    imageAlt: "don't smile at me era",
  },
];

const tourChapters: Chapter[] = [
  {
    number: 'CHAPTER 01',
    time: '00:00',
    title: 'CHIHIRO',
    description: 'Opening cube descent and laser sequence.',
    stage: 'Co-op Live',
    duration: '14m',
  },
  {
    number: 'CHAPTER 02',
    time: '14:20',
    title: 'LUNCH',
    description: 'Full-arena catwalk performance in 3D.',
    stage: 'Main Stage',
    duration: '11m',
  },
  {
    number: 'CHAPTER 03',
    time: '48:10',
    title: 'What Was I Made For?',
    description: 'Intimate B-stage acoustic piano arrangement.',
    stage: 'Acoustic Cube',
    duration: '16m',
  },
  {
    number: 'CHAPTER 04',
    time: '1:29:05',
    title: 'BIRDS OF A FEATHER',
    description: 'Encore finale with full house chorus.',
    stage: 'Finale',
    duration: '19m',
  },
];

const tourCast: Credit[] = [
  { name: 'Billie Eilish', role: 'Performer & Co-Director', image: '/images/bec661407f.jpg' },
  { name: 'FINNEAS', role: 'Musical Director & Producer', image: '/images/e7f11194a5.jpg' },
  { name: 'James Cameron', role: 'Co-Director & 3D Producer', image: '/images/b4c4e39290.jpg' },
];

export const films: Film[] = [
  {
    slug: 'hit-me-hard-and-soft-the-tour',
    title: 'HIT ME HARD AND SOFT: The Tour',
    type: 'Concert Film',
    year: 2026,
    duration: '1h 48m',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/78927586d3.jpg',
    imageAlt: 'HIT ME HARD AND SOFT: The Tour (Live in 3D)',
    badge: 'NEW CONCERT FILM',
    description:
      'Recorded live at Co-op Live in Manchester and co-directed by James Cameron and Billie Eilish, this immersive concert film brings every note of the sold-out world tour to the screen.',
    formats: ['4K', 'DOLBY VISION', 'DOLBY ATMOS'],
    directors: 'Billie Eilish, James Cameron',
    venue: 'Co-op Live, Manchester',
    chapters: tourChapters,
    cast: tourCast,
    topRank: 1,
    categorySlugs: ['concert-films', 'spatial-audio-visuals'],
  },
  {
    slug: 'birds-of-a-feather',
    title: 'BIRDS OF A FEATHER',
    type: 'Music Video',
    year: 2024,
    duration: '3m 50s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/d109da1200.jpg',
    imageAlt: 'BIRDS OF A FEATHER',
    description: 'Official music video from the HIT ME HARD AND SOFT era, remastered in 4K.',
    formats: ['4K', 'DOLBY VISION'],
    cast: [{ name: 'Billie Eilish', role: 'Performer & Co-Director' }],
    topRank: 2,
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'live-at-the-o2',
    title: 'Live at the O2',
    type: 'Concert Film',
    year: 2022,
    duration: '1h 52m',
    eraId: 'happier-than-ever',
    image: '/images/b4c4e39290.jpg',
    imageAlt: 'Billie Eilish: Live at the O2',
    description:
      'A full-length capture of the sold-out O2 London night from the Happier Than Ever world tour.',
    formats: ['4K', 'DOLBY ATMOS'],
    venue: 'The O2, London',
    topRank: 3,
    progress: 0.8,
    remaining: '18m left',
    categorySlugs: ['concert-films', 'live-sessions'],
  },
  {
    slug: 'chihiro',
    title: 'CHIHIRO',
    type: 'Music Video',
    year: 2024,
    duration: '5m 14s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/f1e546c3bc.jpg',
    imageAlt: 'CHIHIRO',
    description: 'Directed by Billie Eilish. Official visual from HIT ME HARD AND SOFT.',
    formats: ['4K', 'DOLBY VISION'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director' }],
    topRank: 4,
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'the-worlds-a-little-blurry',
    title: "The World's a Little Blurry",
    type: 'Documentary',
    year: 2021,
    duration: '2h 20m',
    eraId: 'happier-than-ever',
    image: '/images/e7f11194a5.jpg',
    imageAlt: "Billie Eilish: The World's a Little Blurry",
    description:
      'An intimate portrait following Billie Eilish and her family through the making of WHEN WE ALL FALL ASLEEP, WHERE DO WE GO? and the tour that followed.',
    formats: ['4K', 'SPATIAL AUDIO'],
    topRank: 5,
    progress: 0.33,
    remaining: '42m left',
    categorySlugs: ['documentaries'],
  },
  {
    slug: 'happier-than-ever-a-love-letter-to-los-angeles',
    title: 'Happier Than Ever: A Love Letter to Los Angeles',
    type: 'Concert Film',
    year: 2021,
    duration: '1h 37m',
    eraId: 'happier-than-ever',
    image: '/images/b4c4e39290.jpg',
    imageAlt: 'Happier Than Ever: A Love Letter to Los Angeles',
    description:
      'A cinematic performance filmed at the Hollywood Bowl, weaving live music with the city that shaped it.',
    formats: ['4K', 'DOLBY ATMOS'],
    venue: 'Hollywood Bowl, Los Angeles',
    progress: 0.61,
    remaining: '38m left',
    categorySlugs: ['concert-films', 'spatial-audio-visuals'],
  },
  {
    slug: 'happier-than-ever-the-world-tour',
    title: 'Happier Than Ever, The World Tour',
    type: 'Concert Film',
    year: 2023,
    duration: '1h 55m',
    eraId: 'happier-than-ever',
    image: '/images/b4c4e39290.jpg',
    imageAlt: 'Happier Than Ever, The World Tour',
    description: 'The complete arena production captured across the 2022–2023 world tour.',
    formats: ['4K', 'DOLBY VISION'],
    venue: 'The O2 London',
    categorySlugs: ['concert-films'],
  },
  {
    slug: 'bad-guy',
    title: 'bad guy',
    type: 'Music Video',
    year: 2019,
    duration: '3m 25s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/f1e546c3bc.jpg',
    imageAlt: 'bad guy music video',
    description: 'The iconic official music video, remastered in 4K.',
    formats: ['4K'],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'what-was-i-made-for',
    title: 'What Was I Made For?',
    type: 'Music Video',
    year: 2023,
    duration: '3m 45s',
    eraId: 'happier-than-ever',
    image: '/images/6975f4ff4b.jpg',
    imageAlt: 'What Was I Made For? music video',
    description: 'Official music video for the Academy Award-winning song.',
    formats: ['4K', 'DOLBY VISION'],
    categorySlugs: ['music-videos', 'awards-performances'],
  },
];

export const browseCategories: BrowseCategory[] = [
  {
    slug: 'concert-films',
    title: 'Concert Films',
    subtitle: '3 Tours',
    image: '/images/78927586d3.jpg',
    imageAlt: 'Concert Films',
  },
  {
    slug: 'music-videos',
    title: 'Music Videos',
    subtitle: '28 Visuals',
    image: '/images/f1e546c3bc.jpg',
    imageAlt: 'Music Videos',
  },
  {
    slug: 'documentaries',
    title: 'Documentaries',
    subtitle: 'Behind the Music',
    image: '/images/e7f11194a5.jpg',
    imageAlt: 'Documentaries',
  },
  {
    slug: 'live-sessions',
    title: 'Live Sessions',
    subtitle: 'SNL & BBC',
    image: '/images/7f26c5ce34.jpg',
    imageAlt: 'Live Sessions',
  },
  {
    slug: 'awards-performances',
    title: 'Awards Performances',
    subtitle: 'Oscars & Grammys',
    image: '/images/6975f4ff4b.jpg',
    imageAlt: 'Awards Performances',
  },
  {
    slug: 'spatial-audio-visuals',
    title: 'Spatial Audio',
    subtitle: 'Dolby Atmos',
    image: '/images/bec661407f.jpg',
    imageAlt: 'Spatial Audio Visuals',
  },
];

export function getFilm(slug: string): Film | undefined {
  return films.find((film) => film.slug === slug);
}

export function getEra(id: string): Era | undefined {
  return eras.find((era) => era.id === id);
}

export function getTopFilms(): Film[] {
  return films
    .filter((film) => film.topRank !== undefined)
    .sort((a, b) => (a.topRank ?? 99) - (b.topRank ?? 99));
}

export function getContinueWatching(): Film[] {
  return films.filter((film) => film.progress !== undefined);
}

export function getTours(): Film[] {
  return films.filter((film) => film.type === 'Concert Film');
}

export function getMusicVideos(): Film[] {
  return films.filter((film) => film.type === 'Music Video');
}

export function getFilmsByEra(eraId: string): Film[] {
  return films.filter((film) => film.eraId === eraId);
}

export function searchCatalog(query = '', category?: string): Film[] {
  const q = query.trim().toLowerCase();
  return films.filter((film) => {
    if (category && !film.categorySlugs?.includes(category)) return false;
    if (!q) return true;
    const era = getEra(film.eraId);
    return [film.title, film.type, String(film.year), film.venue ?? '', era?.title ?? '']
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}
