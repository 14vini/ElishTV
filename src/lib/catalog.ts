export type FilmType =
  | 'Concert Film'
  | 'Music Video'
  | 'Documentary'
  | 'Live Session'
  | 'Awards Performance'
  | 'Interview';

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
  color: string;
}

export interface BrowseCategory {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
}

export const DEFAULT_ERA_ACCENT = '#0A84FF';

export const eras: Era[] = [
  {
    id: 'hit-me-hard-and-soft',
    numeral: 'ERA IV',
    title: 'HIT ME HARD AND SOFT',
    years: '2024 — 2026',
    description:
      'Third studio album, released May 17, 2024, and its world tour (2024–2025), captured in the 3D concert film co-directed with James Cameron and released in theaters on May 8, 2026.',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'HIT ME HARD AND SOFT era',
    color: '#0A84FF',
  },
  {
    id: 'happier-than-ever',
    numeral: 'ERA III',
    title: 'Happier Than Ever',
    years: '2021 — 2023',
    description:
      'Second studio album, released July 30, 2021, followed by Happier Than Ever: A Love Letter to Los Angeles (2021), Happier Than Ever, The World Tour (2022–2023), and Billie Eilish: Live at the O2 (2023).',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'Happier Than Ever era',
    color: '#FFB691',
  },
  {
    id: 'when-we-all-fall-asleep',
    numeral: 'ERA II',
    title: 'WHEN WE ALL FALL ASLEEP',
    years: '2019 — 2020',
    description:
      'Debut studio album, released March 29, 2019, featuring bad guy, bury a friend and when the party’s over, and documented in Billie Eilish: The World’s a Little Blurry (2021).',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'WHEN WE ALL FALL ASLEEP era',
    color: '#8B5CF6',
  },
  {
    id: 'dont-smile-at-me',
    numeral: 'ERA I',
    title: "don't smile at me",
    years: '2017 — 2018',
    description:
      'Debut EP, released August 11, 2017, featuring ocean eyes, bellyache, idontwannabeyouanymore and hostage.',
    image: '/images/real-dontsmile-2017.jpg',
    imageAlt: "don't smile at me era",
    color: '#2DD4BF',
  },
];

const tourChapters: Chapter[] = [
  {
    number: 'CHAPTER 01',
    time: '00:00',
    title: 'Intro',
    description: 'Orchestral intro with elements of THE GREATEST, recorded at Co-op Live in Manchester.',
    stage: 'Co-op Live',
    duration: '1:57',
  },
  {
    number: 'CHAPTER 02',
    time: '01:57',
    title: 'CHIHIRO',
    description: 'Tour live version of the HIT ME HARD AND SOFT opener.',
    stage: 'Co-op Live',
    duration: '5:05',
  },
  {
    number: 'CHAPTER 03',
    time: '07:02',
    title: 'LUNCH',
    description: 'Tour live version from HIT ME HARD AND SOFT.',
    stage: 'Co-op Live',
    duration: '3:03',
  },
  {
    number: 'CHAPTER 04',
    time: '14:08',
    title: 'WILDFLOWER',
    description: 'Tour live version from HIT ME HARD AND SOFT.',
    stage: 'Co-op Live',
    duration: '5:04',
  },
  {
    number: 'CHAPTER 05',
    time: '32:28',
    title: 'THE GREATEST',
    description: 'Tour live version from HIT ME HARD AND SOFT.',
    stage: 'Co-op Live',
    duration: '5:20',
  },
  {
    number: 'CHAPTER 06',
    time: '72:26',
    title: "L'AMOUR DE MA VIE / OVER NOW",
    description: "Extended live version combining L'AMOUR DE MA VIE and OVER NOW.",
    stage: 'Co-op Live',
    duration: '8:25',
  },
  {
    number: 'CHAPTER 07',
    time: '80:51',
    title: 'What Was I Made For?',
    description: 'Tour live version with FINNEAS.',
    stage: 'Co-op Live',
    duration: '3:38',
  },
  {
    number: 'CHAPTER 08',
    time: '88:06',
    title: 'BIRDS OF A FEATHER',
    description: 'Tour live version with FINNEAS.',
    stage: 'Co-op Live',
    duration: '3:51',
  },
];

const tourCast: Credit[] = [
  { name: 'Billie Eilish', role: 'Performer & Co-Director', image: '/images/real-billie.jpg' },
  { name: 'James Cameron', role: 'Co-Director', image: '/images/real-james-cameron.jpg' },
  { name: 'FINNEAS', role: 'Guest Performer & Producer', image: '/images/real-finneas.jpg' },
];

export const films: Film[] = [
  {
    slug: 'hit-me-hard-and-soft-the-tour',
    title: 'HIT ME HARD AND SOFT: The Tour (Live in 3D)',
    type: 'Concert Film',
    year: 2026,
    duration: '1h 54m',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'Billie Eilish silhouetted in deep cobalt stage light during HIT ME HARD AND SOFT: The Tour',
    badge: 'NEW CONCERT FILM',
    description:
      "Captured during Billie Eilish's sold-out HIT ME HARD AND SOFT world tour, this immersive 3D concert film documents the Manchester shows. Co-directed by James Cameron and Billie Eilish, it was released in theaters on May 8, 2026.",
    formats: ['4K', 'DOLBY VISION', 'DOLBY ATMOS', '3D'],
    directors: 'James Cameron, Billie Eilish',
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
    duration: '3m 51s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'BIRDS OF A FEATHER',
    description:
      "Official music video for 'BIRDS OF A FEATHER', directed by Aidan Zamiri and released on September 27, 2024.",
    formats: ['4K', 'DOLBY VISION'],
    directors: 'Aidan Zamiri',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    topRank: 2,
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'live-at-the-o2',
    title: 'Billie Eilish: Live at the O2 (Extended Cut)',
    type: 'Concert Film',
    year: 2023,
    duration: '1h 45m',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Billie Eilish: Live at the O2 (Extended Cut)',
    badge: 'EXTENDED CUT',
    description:
      'Filmed at The O2 in London during Happier Than Ever, The World Tour, this concert film captures the full 27-song show with 20 full-sensor cameras. Directed by Sam Wrench and released in cinemas on January 27, 2023.',
    formats: ['4K', 'DOLBY ATMOS'],
    directors: 'Sam Wrench',
    venue: 'The O2, London',
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'Sam Wrench', role: 'Director' },
    ],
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
    duration: '5m 24s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'CHIHIRO',
    description:
      "Official music video for 'CHIHIRO', written and directed by Billie Eilish and released on June 6, 2024.",
    formats: ['4K', 'DOLBY VISION'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    topRank: 4,
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'the-worlds-a-little-blurry',
    title: "Billie Eilish: The World's a Little Blurry",
    type: 'Documentary',
    year: 2021,
    duration: '2h 20m',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: "Billie Eilish: The World's a Little Blurry",
    badge: 'APPLE TV+',
    description:
      "Directed by R.J. Cutler, this documentary follows 17-year-old Billie Eilish on the road, on stage, and at home while she writes, records, and releases her debut album. Released on Apple TV+ and in select theaters on February 26, 2021.",
    formats: ['4K', 'DOLBY VISION', 'DOLBY ATMOS'],
    directors: 'R.J. Cutler',
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Producer & Brother', image: '/images/real-finneas.jpg' },
      { name: 'R.J. Cutler', role: 'Director' },
    ],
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
    duration: '1h 5m',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Happier Than Ever: A Love Letter to Los Angeles',
    description:
      "Directed by Robert Rodriguez and Patrick Osborne, this concert film features all 16 tracks from Happier Than Ever performed in sequence at the Hollywood Bowl with FINNEAS, the Los Angeles Children's Chorus, and the Los Angeles Philharmonic conducted by Gustavo Dudamel. Released on Disney+ on September 3, 2021.",
    formats: ['4K', 'DOLBY ATMOS'],
    directors: 'Robert Rodriguez, Patrick Osborne',
    venue: 'Hollywood Bowl, Los Angeles',
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Guest Performer', image: '/images/real-finneas.jpg' },
      { name: 'Gustavo Dudamel', role: 'Conductor' },
    ],
    progress: 0.61,
    remaining: '38m left',
    categorySlugs: ['concert-films', 'spatial-audio-visuals'],
  },
  {
    slug: 'bad-guy',
    title: 'bad guy',
    type: 'Music Video',
    year: 2019,
    duration: '3m 25s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-brits-2020.jpg',
    imageAlt: 'bad guy music video',
    description:
      "Official music video for 'bad guy', directed by Dave Meyers and released on March 29, 2019.",
    formats: ['4K'],
    directors: 'Dave Meyers',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'what-was-i-made-for',
    title: 'What Was I Made For?',
    type: 'Music Video',
    year: 2023,
    duration: '4m 09s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'What Was I Made For? music video',
    description:
      "Official music video for 'What Was I Made For?', written and directed by Billie Eilish and released on July 13, 2023.",
    formats: ['4K', 'DOLBY VISION'],
    directors: 'Billie Eilish',
    cast: [
      { name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' },
    ],
    categorySlugs: ['music-videos', 'awards-performances'],
  },
  {
    slug: 'bury-a-friend',
    title: 'bury a friend',
    type: 'Music Video',
    year: 2019,
    duration: '3m 13s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'bury a friend music video',
    description:
      "Official music video for 'bury a friend', directed by Michael Chaves, from WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?.",
    formats: ['4K'],
    directors: 'Michael Chaves',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'ocean-eyes',
    title: 'ocean eyes',
    type: 'Music Video',
    year: 2016,
    duration: '3m 20s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: 'ocean eyes music video',
    description:
      "Billie Eilish's early single, written and produced by Finneas O'Connell, first released in 2016 and later included on the EP don't smile at me.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'vanity-fair-same-interview-second-year',
    title: 'Billie Eilish: Same Interview, One Year Apart',
    type: 'Interview',
    year: 2018,
    duration: '10m 58s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: 'Billie Eilish: Same Interview, One Year Apart',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's second annual time-capsule interview with Billie Eilish, released on November 6, 2018, revisiting the same questions first answered on October 18, 2017. Directed and interviewed by Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vanity-fair-same-interview-third-year',
    title: 'Billie Eilish: Same Interview, The Third Year',
    type: 'Interview',
    year: 2019,
    duration: '24m 20s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'Billie Eilish: Same Interview, The Third Year',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's third annual time-capsule interview, released on November 25, 2019, tracking her rise from the debut album to her third world tour. Directed and interviewed by Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vanity-fair-same-interview-fourth-year',
    title: 'Billie Eilish: Same Interview, The Fourth Year',
    type: 'Interview',
    year: 2020,
    duration: '27m 02s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-brits-2020.jpg',
    imageAlt: 'Billie Eilish: Same Interview, The Fourth Year',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's fourth annual time-capsule interview, released on November 30, 2020, after winning five Grammy Awards and adopting her dog Shark. Directed and interviewed by Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vanity-fair-same-interview-fifth-year',
    title: 'Billie Eilish: Same Interview, The Fifth Year',
    type: 'Interview',
    year: 2021,
    duration: '22m 14s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Billie Eilish: Same Interview, The Fifth Year',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's fifth annual time-capsule interview, released on November 30, 2021, on the verge of 100 million Instagram followers after releasing Happier Than Ever. Directed and interviewed by Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vanity-fair-same-interview-sixth-year',
    title: 'Billie Eilish: Same Interview, The Sixth Year',
    type: 'Interview',
    year: 2022,
    duration: '21m 18s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'Billie Eilish: Same Interview, The Sixth Year',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's sixth annual time-capsule interview, released on November 28, 2022, after Happier Than Ever, The World Tour, Coachella, Glastonbury and her first Oscar. Directed and interviewed by Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vanity-fair-same-interview-eighth-year',
    title: 'Billie Eilish: Same Interview, The Eighth Year',
    type: 'Interview',
    year: 2024,
    duration: '17m 40s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'Billie Eilish: Same Interview, The Eighth Year',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's eighth annual time-capsule interview, released on December 18, 2024, including clips from the unreleased 2023 session. Directed and interviewed by Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vanity-fair-career-timeline',
    title: "Billie Eilish Breaks Down Her Career, from 'Ocean Eyes' to 'Barbie'",
    type: 'Interview',
    year: 2024,
    duration: '22m 46s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: "Billie Eilish Breaks Down Her Career, from 'Ocean Eyes' to 'Barbie'",
    badge: 'VANITY FAIR',
    description:
      "Billie Eilish walks Vanity Fair through her career timeline, from 'ocean eyes' and don't smile at me to Happier Than Ever, What Was I Made For? and HIT ME HARD AND SOFT. Released on October 3, 2024.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'npr-tiny-desk-concert',
    title: 'Billie Eilish: Tiny Desk Concert',
    type: 'Interview',
    year: 2024,
    duration: '18m 26s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'Billie Eilish: Tiny Desk Concert',
    badge: 'NPR MUSIC',
    description:
      'Billie Eilish performs an intimate Tiny Desk Concert for NPR Music, released on December 12, 2024.',
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews', 'live-sessions'],
  },
  {
    slug: 'zane-lowe-hmhas-interview',
    title: 'Billie Eilish & FINNEAS on HIT ME HARD AND SOFT',
    type: 'Interview',
    year: 2024,
    duration: '1h 12m',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Billie Eilish & FINNEAS on HIT ME HARD AND SOFT',
    badge: 'APPLE MUSIC',
    description:
      'Billie Eilish and FINNEAS join Zane Lowe at their studio for a track-by-track conversation about HIT ME HARD AND SOFT, released on May 21, 2024.',
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Interviewee', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['interviews'],
  },
];

export const browseCategories: BrowseCategory[] = [
  {
    slug: 'concert-films',
    title: 'Concert Films',
    subtitle: '3 Full-Length Films',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'Concert Films',
  },
  {
    slug: 'music-videos',
    title: 'Music Videos',
    subtitle: 'Official Visuals',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Music Videos',
  },
  {
    slug: 'documentaries',
    title: 'Documentaries',
    subtitle: 'Behind the Music',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'Documentaries',
  },
  {
    slug: 'interviews',
    title: 'Interviews',
    subtitle: 'Vanity Fair, Zane Lowe & more',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'Interviews',
  },
  {
    slug: 'live-sessions',
    title: 'Live Sessions',
    subtitle: 'Live at The O2',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Live Sessions',
  },
  {
    slug: 'spatial-audio-visuals',
    title: 'Spatial Audio',
    subtitle: 'Dolby Atmos Mixes',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Spatial Audio Visuals',
  },
];

export interface WatchTarget {
  kind: 'youtube' | 'external' | 'search';
  platform: string;
  label: string;
  url: string;
  youtubeId?: string;
  trailerYoutubeId?: string;
  verified: boolean;
}

interface WatchSource {
  youtubeId?: string;
  trailerYoutubeId?: string;
  externalUrl?: string;
  platform?: string;
}

/** IDs e URLs só entram aqui quando confirmados em fonte oficial (canal oficial, site da plataforma ou página do artista). */
const watchSources: Record<string, WatchSource> = {
  'hit-me-hard-and-soft-the-tour': {
    platform: 'Paramount+',
    externalUrl: 'https://www.paramountplus.com',
  },
  'birds-of-a-feather': { youtubeId: 'V9PVRfjEBTI' },
  'live-at-the-o2': {},
  chihiro: { youtubeId: 'BY_XwvKogC8' },
  'the-worlds-a-little-blurry': {
    platform: 'Apple TV+',
    externalUrl:
      'https://tv.apple.com/us/movie/billie-eilish-the-worlds-a-little-blurry/umc.cmc.5waz3hfo9r1133t8arap8b6nq',
  },
  'happier-than-ever-a-love-letter-to-los-angeles': {
    platform: 'Disney+',
    externalUrl: 'https://www.disneyplus.com/browse/entity-93225bad-76d9-4952-9722-887e16e906ff',
    trailerYoutubeId: 'B1q_mxkGUTg',
  },
  'bad-guy': { youtubeId: 'DyDfgMOUjCI' },
  'what-was-i-made-for': { youtubeId: 'cW8VLC9nnTo' },
  'vanity-fair-same-interview-second-year': { youtubeId: 'Cm0MGnuRnH0' },
  'vanity-fair-same-interview-third-year': { youtubeId: 'YltHGKX80Y8' },
  'vanity-fair-same-interview-fourth-year': { youtubeId: 'hS2x1zl4rn0' },
  'vanity-fair-same-interview-fifth-year': { youtubeId: '_wNsZEqpKUA' },
  'vanity-fair-same-interview-sixth-year': { youtubeId: '55XJ1ObZKaM' },
  'vanity-fair-same-interview-eighth-year': { youtubeId: 'PsHx7bMIFC4' },
  'vanity-fair-career-timeline': { youtubeId: 'GZLay3ULIn4' },
  'npr-tiny-desk-concert': { youtubeId: 'fOAIrUZbOwo' },
  'zane-lowe-hmhas-interview': { externalUrl: 'https://zanelowe.com/podcasts' },
};

/** Onde o vídeo toca: YouTube embutido quando há ID oficial; senão a plataforma original ou busca no YouTube. */
export function getWatchTarget(film: Film): WatchTarget {
  const source = watchSources[film.slug] ?? {};
  if (source.youtubeId) {
    return {
      kind: 'youtube',
      platform: 'YouTube',
      label: 'Assistir no YouTube',
      url: `https://www.youtube.com/watch?v=${source.youtubeId}`,
      youtubeId: source.youtubeId,
      trailerYoutubeId: source.trailerYoutubeId,
      verified: true,
    };
  }
  if (source.externalUrl) {
    const platform = source.platform ?? 'Plataforma oficial';
    return {
      kind: 'external',
      platform,
      label: `Assistir no ${platform}`,
      url: source.externalUrl,
      trailerYoutubeId: source.trailerYoutubeId,
      verified: true,
    };
  }
  const query = encodeURIComponent(`Billie Eilish ${film.title}`);
  return {
    kind: 'search',
    platform: 'YouTube',
    label: 'Procurar no YouTube',
    url: `https://www.youtube.com/results?search_query=${query}`,
    trailerYoutubeId: source.trailerYoutubeId,
    verified: false,
  };
}

export interface Tour {
  slug: string;
  title: string;
  years: string;
  eraId: string;
  image: string;
  imageAlt: string;
  description: string;
}

export const tours: Tour[] = [
  {
    slug: "dont-smile-at-me-tour",
    title: "Don't Smile at Me Tour",
    years: '2017 — 2018',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2017.jpg',
    imageAlt: "Don't Smile at Me Tour",
    description:
      'Primeira turnê headline de Billie Eilish, em apoio ao EP don\'t smile at me (2017): 17 shows, 12 na América do Norte e 5 na Europa.',
  },
  {
    slug: 'wheres-my-mind-tour',
    title: "Where's My Mind Tour",
    years: '2018',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: "Where's My Mind Tour",
    description: 'Segunda turnê headline, em apoio ao EP don\'t smile at me, com shows na América do Norte e na Europa.',
  },
  {
    slug: '1-by-1-tour',
    title: '1 by 1 Tour',
    years: '2018 — 2019',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: '1 by 1 Tour',
    description: 'Terceira turnê, iniciada em Oakland em outubro de 2018 e encerrada em Barcelona em março de 2019.',
  },
  {
    slug: 'when-we-all-fall-asleep-tour',
    title: 'When We All Fall Asleep Tour',
    years: '2019',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'When We All Fall Asleep Tour',
    description: 'Quarta turnê, em apoio ao álbum de estreia, com início em 13 de abril de 2019 em Indio, Califórnia.',
  },
  {
    slug: 'where-do-we-go-world-tour',
    title: 'Where Do We Go? World Tour',
    years: '2020',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-brits-2020.jpg',
    imageAlt: 'Where Do We Go? World Tour',
    description: 'Primeira turnê em arenas, em apoio a WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?, com início em Miami em março de 2020.',
  },
  {
    slug: 'happier-than-ever-world-tour',
    title: 'Happier Than Ever, The World Tour',
    years: '2022 — 2023',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Happier Than Ever, The World Tour',
    description: 'Sexta turnê headline e primeira turnê completa em arenas, iniciada em 3 de fevereiro de 2022, com passagem por The O2 em Londres.',
  },
  {
    slug: 'hit-me-hard-and-soft-tour',
    title: 'HIT ME HARD AND SOFT: The Tour',
    years: '2024 — 2025',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'HIT ME HARD AND SOFT: The Tour',
    description:
      'Sétima turnê headline, anunciada em 29 de abril de 2024, iniciada em 29 de setembro de 2024 e encerrada em 23 de novembro de 2025. Gravada em Manchester (Co-op Live) para o filme 3D de 2026.',
  },
];

export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  eraId?: string;
  filmSlug?: string;
}

/** Eventos conferidos em fontes públicas (Wikipedia, Apple Music, Vanity Fair, NPR, Setlist). */
export const timeline: TimelineEvent[] = [
  {
    date: '2017-08-11',
    title: "don't smile at me",
    description: 'Lançamento do EP de estreia, produzido por FINNEAS.',
    eraId: 'dont-smile-at-me',
  },
  {
    date: '2017-10-18',
    title: 'Primeira entrevista da série Same Interview',
    description: 'A Vanity Fair começa a série que repete as mesmas perguntas a cada ano.',
    filmSlug: 'vanity-fair-same-interview-second-year',
  },
  {
    date: '2019-03-29',
    title: 'WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?',
    description: 'Álbum de estreia, com bad guy, ocean eyes e when the party\'s over.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2019-11-25',
    title: 'Terceiro ano do Same Interview',
    description: 'Entrevista da Vanity Fair acompanha a ascensão da artista até a terceira turnê.',
    filmSlug: 'vanity-fair-same-interview-third-year',
  },
  {
    date: '2020-03-09',
    title: 'Where Do We Go? World Tour',
    description: 'Início da primeira turnê em arenas, em Miami.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2021-02-26',
    title: "Billie Eilish: The World's a Little Blurry",
    description: 'Documentário dirigido por R.J. Cutler, lançado no Apple TV+ e em cinemas selecionados.',
    filmSlug: 'the-worlds-a-little-blurry',
  },
  {
    date: '2021-07-30',
    title: 'Happier Than Ever',
    description: 'Segundo álbum de estúdio.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2021-09-03',
    title: 'Happier Than Ever: A Love Letter to Los Angeles',
    description: 'Concerto no Hollywood Bowl com as 16 faixas do álbum, estreia no Disney+.',
    filmSlug: 'happier-than-ever-a-love-letter-to-los-angeles',
  },
  {
    date: '2022-03-27',
    title: 'Oscar de Melhor Canção Original',
    description: 'Vitória por "No Time to Die", com FINNEAS, na cerimônia do Oscar 2022.',
  },
  {
    date: '2022-02-03',
    title: 'Happier Than Ever, The World Tour',
    description: 'Início da primeira turnê completa em arenas.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2023-01-27',
    title: 'Billie Eilish: Live at the O2 (Extended Cut)',
    description: 'Versão estendida do show no The O2, lançada em cinemas em uma única noite.',
    filmSlug: 'live-at-the-o2',
  },
  {
    date: '2023-07-13',
    title: 'What Was I Made For?',
    description: 'Videoclipe oficial, dirigido por Billie Eilish, da trilha do filme Barbie.',
    filmSlug: 'what-was-i-made-for',
  },
  {
    date: '2024-05-17',
    title: 'HIT ME HARD AND SOFT',
    description: 'Terceiro álbum de estúdio.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2024-06-06',
    title: 'CHIHIRO',
    description: 'Videoclipe oficial, dirigido por Billie Eilish.',
    filmSlug: 'chihiro',
  },
  {
    date: '2024-09-27',
    title: 'BIRDS OF A FEATHER',
    description: 'Videoclipe oficial, dirigido por Aidan Zamiri.',
    filmSlug: 'birds-of-a-feather',
  },
  {
    date: '2024-09-29',
    title: 'HIT ME HARD AND SOFT: The Tour',
    description: 'Início da sétima turnê headline.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2024-12-12',
    title: 'NPR Music Tiny Desk Concert',
    description: 'Apresentação intimista para a NPR Music.',
    filmSlug: 'npr-tiny-desk-concert',
  },
  {
    date: '2025-11-23',
    title: 'Último show da turnê HIT ME HARD AND SOFT',
    description: 'Encerramento da turnê em San Francisco.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2026-05-08',
    title: 'HIT ME HARD AND SOFT: The Tour (Live in 3D)',
    description: 'Estreia nos cinemas do filme 3D, codirigido com James Cameron.',
    filmSlug: 'hit-me-hard-and-soft-the-tour',
  },
];

export function getFilm(slug: string): Film | undefined {
  return films.find((film) => film.slug === slug);
}

export function getTour(slug: string): Tour | undefined {
  return tours.find((tour) => tour.slug === slug);
}

export function getEra(id: string): Era | undefined {
  return eras.find((era) => era.id === id);
}

export function getEraAccent(eraId?: string): string {
  return getEra(eraId ?? '')?.color ?? DEFAULT_ERA_ACCENT;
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
    return [
      film.title,
      film.type,
      String(film.year),
      film.venue ?? '',
      film.directors ?? '',
      era?.title ?? '',
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}
