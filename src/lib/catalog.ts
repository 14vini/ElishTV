export type FilmType =
  | 'Concert Film'
  | 'Music Video'
  | 'Documentary'
  | 'Live Session'
  | 'Awards Performance'
  | 'Interview'
  | 'Trailer'
  | 'Behind the Scenes';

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
    topRank: 6,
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
    topRank: 8,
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
    topRank: 7,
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
    topRank: 10,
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
  {
    slug: 'everything-i-wanted',
    title: 'everything i wanted',
    type: 'Music Video',
    year: 2020,
    duration: '4m 48s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-brits-2020.jpg',
    imageAlt: 'everything i wanted music video',
    description:
      "Official music video for 'everything i wanted', directed by Billie Eilish and released on January 23, 2020.",
    formats: ['4K'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'no-time-to-die',
    title: 'No Time To Die',
    type: 'Music Video',
    year: 2020,
    duration: '3m 59s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'No Time To Die music video',
    description:
      "Official music video for 'No Time To Die', the theme song for the 25th James Bond film, directed by Daniel Kleinman and released on October 1, 2020.",
    formats: ['4K'],
    directors: 'Daniel Kleinman',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'therefore-i-am',
    title: 'Therefore I Am',
    type: 'Music Video',
    year: 2020,
    duration: '4m 59s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'Therefore I Am music video',
    description:
      "Official music video for 'Therefore I Am', directed by Billie Eilish and released on November 12, 2020.",
    formats: ['4K'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'your-power',
    title: 'Your Power',
    type: 'Music Video',
    year: 2021,
    duration: '4m 22s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Your Power music video',
    description:
      "Official music video for 'Your Power', directed by Billie Eilish and released on April 29, 2021.",
    formats: ['4K'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'nda',
    title: 'NDA',
    type: 'Music Video',
    year: 2021,
    duration: '3m 37s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'NDA music video',
    description:
      "Official music video for 'NDA', self-directed by Billie Eilish in a single take and released on July 8, 2021.",
    formats: ['4K'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'happier-than-ever',
    title: 'Happier Than Ever',
    type: 'Music Video',
    year: 2021,
    duration: '5m 15s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'Happier Than Ever music video',
    description:
      "Official music video for 'Happier Than Ever', directed by Billie Eilish and released on July 30, 2021.",
    formats: ['4K'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'lunch',
    title: 'LUNCH',
    type: 'Music Video',
    year: 2024,
    duration: '3m 23s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'LUNCH music video',
    description:
      "Official music video for 'LUNCH', directed by Billie Eilish and released on May 17, 2024.",
    formats: ['4K'],
    directors: 'Billie Eilish',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'skinny',
    title: 'SKINNY',
    type: 'Music Video',
    year: 2024,
    duration: '3m 40s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'SKINNY music video',
    description: "Official music video for 'SKINNY', from HIT ME HARD AND SOFT (2024).",
    formats: ['4K'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'snl-bad-guy-2019',
    title: 'bad guy (Live From Saturday Night Live)',
    type: 'Live Session',
    year: 2019,
    duration: '3m 37s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'bad guy live on Saturday Night Live',
    badge: 'SATURDAY NIGHT LIVE',
    description:
      "Billie Eilish performs 'bad guy' live on Saturday Night Live, in the season 45 premiere hosted by Woody Harrelson on September 28, 2019.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions', 'awards-performances'],
  },
  {
    slug: 'snl-what-was-i-made-for-2023',
    title: 'What Was I Made For? (from Saturday Night Live, 2023)',
    type: 'Live Session',
    year: 2023,
    duration: '3m 57s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'What Was I Made For? live on Saturday Night Live',
    badge: 'SATURDAY NIGHT LIVE',
    description:
      "Billie Eilish and FINNEAS perform 'What Was I Made For?' live on Saturday Night Live on December 16, 2023, in the episode hosted by Kate McKinnon.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Piano', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions', 'awards-performances'],
  },
  {
    slug: 'what-was-i-made-for-oscars-2024',
    title: 'What Was I Made For? (Live From The Oscars 2024)',
    type: 'Awards Performance',
    year: 2024,
    duration: '3m 10s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'What Was I Made For? at the Oscars 2024',
    badge: 'OSCARS 2024',
    description:
      "Billie Eilish and FINNEAS perform 'What Was I Made For?' at the 96th Academy Awards, where the song won Best Original Song.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Piano', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['awards-performances', 'live-sessions'],
  },
  {
    slug: 'vanity-fair-same-interview-tenth-year',
    title: 'A Look Back at 10 Years of Billie Eilish',
    type: 'Interview',
    year: 2026,
    duration: '10m 55s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'A Look Back at 10 Years of Billie Eilish',
    badge: 'VANITY FAIR',
    description:
      "Vanity Fair's tenth annual Time Capsule interview, filmed on October 18, 2026 and released on December 8, 2026, looking back at a decade of the series with Joe Sabia.",
    formats: ['HD'],
    directors: 'Joe Sabia',
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    topRank: 9,
    categorySlugs: ['interviews'],
  },
  {
    slug: 'bellyache',
    title: 'Bellyache',
    type: 'Music Video',
    year: 2017,
    duration: '3m 31s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2017.jpg',
    imageAlt: 'Bellyache music video',
    description: "Official music video for 'Bellyache', from the EP don't smile at me (2017).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'idontwannabeyouanymore',
    title: 'idontwannabeyouanymore',
    type: 'Music Video',
    year: 2017,
    duration: '3m 25s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2017.jpg',
    imageAlt: 'idontwannabeyouanymore music video',
    description:
      "Official vertical video for 'idontwannabeyouanymore', from the EP don't smile at me (2017).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'bored',
    title: 'Bored',
    type: 'Music Video',
    year: 2017,
    duration: '3m 15s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2017.jpg',
    imageAlt: 'Bored music video',
    description: "Official music video for 'Bored', from the 13 Reasons Why soundtrack (2017).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'lovely',
    title: 'lovely (with Khalid)',
    type: 'Music Video',
    year: 2018,
    duration: '3m 21s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: 'lovely music video',
    description: "Official music video for 'lovely', with Khalid (2018).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'come-out-and-play',
    title: 'come out and play',
    type: 'Music Video',
    year: 2018,
    duration: '2m 45s',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: 'come out and play music video',
    description:
      "Official visual for 'come out and play', from Apple's 'Share Your Gifts' campaign (2018).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'when-the-partys-over',
    title: "when the party's over",
    type: 'Music Video',
    year: 2018,
    duration: '3m 13s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: "when the party's over music video",
    description:
      "Official music video for 'when the party's over', from WHEN WE ALL FALL ASLEEP, WHERE DO WE GO? (2018).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'you-should-see-me-in-a-crown',
    title: 'you should see me in a crown',
    type: 'Music Video',
    year: 2018,
    duration: '3m 12s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'you should see me in a crown music video',
    description:
      "Official music video for 'you should see me in a crown', directed by Takashi Murakami (2018).",
    formats: ['HD'],
    directors: 'Takashi Murakami',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'all-the-good-girls-go-to-hell',
    title: 'all the good girls go to hell',
    type: 'Music Video',
    year: 2019,
    duration: '3m 41s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'all the good girls go to hell music video',
    description:
      "Official music video for 'all the good girls go to hell', from WHEN WE ALL FALL ASLEEP, WHERE DO WE GO? (2019).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'lost-cause',
    title: 'Lost Cause',
    type: 'Music Video',
    year: 2021,
    duration: '3m 49s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Lost Cause music video',
    description: "Official music video for 'Lost Cause', from Happier Than Ever (2021).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'male-fantasy',
    title: 'Male Fantasy',
    type: 'Music Video',
    year: 2021,
    duration: '3m 39s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Male Fantasy music video',
    description: "Official music video for 'Male Fantasy', from Happier Than Ever (2021).",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  {
    slug: 'guess',
    title: 'Guess (Charli xcx feat. Billie Eilish)',
    type: 'Music Video',
    year: 2024,
    duration: '2m 41s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Guess music video',
    description:
      "Official music video for 'Guess' by Charli xcx featuring Billie Eilish (2024).",
    formats: ['4K'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['music-videos'],
  },
  // ── Amazon Music · Songline (2024) ────────────────────────────────────────
  {
    slug: 'wildflower-amazon-songline',
    title: "WILDFLOWER (Live Performance from Amazon Music's Songline)",
    type: 'Live Session',
    year: 2024,
    duration: '4m 48s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: "Billie Eilish performing WILDFLOWER for Amazon Music's Songline",
    badge: 'AMAZON MUSIC · SONGLINE',
    description:
      "Performance intimista de 'WILDFLOWER' para a série Songline, do Amazon Music, com Billie Eilish e FINNEAS. Lançada no canal oficial de Billie Eilish em 29 de julho de 2024.",
    formats: ['4K', 'HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer & Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'birds-of-a-feather-amazon-songline',
    title: "BIRDS OF A FEATHER (Live Performance from Amazon Music's Songline)",
    type: 'Live Session',
    year: 2024,
    duration: '4m 03s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: "Billie Eilish performing BIRDS OF A FEATHER for Amazon Music's Songline",
    badge: 'AMAZON MUSIC · SONGLINE',
    description:
      "Performance intimista de 'BIRDS OF A FEATHER' para a série Songline, do Amazon Music, com Billie Eilish e FINNEAS. Lançada no canal oficial de Billie Eilish em 4 de outubro de 2024.",
    formats: ['4K', 'HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer & Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'lamour-de-ma-vie-amazon-songline',
    title: "L'AMOUR DE MA VIE (Live Performance from Amazon Music's Songline)",
    type: 'Live Session',
    year: 2024,
    duration: '3m 23s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: "Billie Eilish performing L'AMOUR DE MA VIE for Amazon Music's Songline",
    badge: 'AMAZON MUSIC · SONGLINE',
    description:
      "Performance intimista de 'L'AMOUR DE MA VIE' para a série Songline, do Amazon Music, com Billie Eilish e FINNEAS. Lançada no canal oficial de Billie Eilish em 5 de agosto de 2024.",
    formats: ['4K', 'HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer & Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'skinny-amazon-songline',
    title: "SKINNY (Live Performance from Amazon Music's Songline)",
    type: 'Live Session',
    year: 2024,
    duration: '3m 37s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: "Billie Eilish performing SKINNY for Amazon Music's Songline",
    badge: 'AMAZON MUSIC · SONGLINE',
    description:
      "Performance intimista de 'SKINNY' para a série Songline, do Amazon Music, com Billie Eilish e FINNEAS. Lançada no canal oficial de Billie Eilish em 3 de dezembro de 2024.",
    formats: ['4K', 'HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer & Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'wildflower-colors',
    title: 'WILDFLOWER (COLORS Performance)',
    type: 'Live Session',
    year: 2025,
    duration: '4m 18s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'Billie Eilish performing WILDFLOWER in the COLORS series',
    badge: 'COLORS',
    description:
      "Performance de 'WILDFLOWER' no formato minimalista da série COLORS, lançada no canal oficial de Billie Eilish em 18 de setembro de 2025.",
    formats: ['4K', 'HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions'],
  },
  // ── Apple Music (Artist of the Year 2024 / Apple Music Live 2022) ─────────
  {
    slug: 'the-greatest-apple-music-aoty-2024',
    title: "THE GREATEST (Live from Apple Music's Artist of the Year 2024)",
    type: 'Live Session',
    year: 2024,
    duration: '6m 15s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: "Billie Eilish performing THE GREATEST at Apple Music's Artist of the Year 2024",
    badge: 'APPLE MUSIC',
    description:
      "Billie Eilish, eleita Artista do Ano de 2024 pela Apple Music, apresenta 'THE GREATEST' em performance ao vivo. Publicado em 19 de dezembro de 2024.",
    formats: ['4K', 'DOLBY ATMOS'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions', 'spatial-audio-visuals'],
  },
  {
    slug: 'birds-of-a-feather-apple-music-aoty-2024',
    title: "BIRDS OF A FEATHER (Live from Apple Music's Artist of the Year 2024)",
    type: 'Live Session',
    year: 2024,
    duration: '4m 34s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: "Billie Eilish performing BIRDS OF A FEATHER at Apple Music's Artist of the Year 2024",
    badge: 'APPLE MUSIC',
    description:
      "Billie Eilish, eleita Artista do Ano de 2024 pela Apple Music, apresenta 'BIRDS OF A FEATHER' em performance ao vivo. Publicado em 17 de dezembro de 2024.",
    formats: ['4K', 'DOLBY ATMOS'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions', 'spatial-audio-visuals'],
  },
  {
    slug: 'lamour-de-ma-vie-apple-music-aoty-2024',
    title: "L'AMOUR DE MA VIE (Live Performance) | Apple Music 2024 Artist of the Year",
    type: 'Live Session',
    year: 2024,
    duration: '3m 44s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: "Billie Eilish and FINNEAS performing L'AMOUR DE MA VIE for Apple Music",
    badge: 'APPLE MUSIC',
    description:
      "Billie Eilish e FINNEAS apresentam 'L'AMOUR DE MA VIE', de HIT ME HARD AND SOFT, na performance de Artista do Ano de 2024 da Apple Music. Publicado no canal da Apple Music em 17 de dezembro de 2024.",
    formats: ['4K', 'DOLBY ATMOS'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions', 'spatial-audio-visuals'],
  },
  {
    slug: 'therefore-i-am-apple-music-live-2022',
    title: 'Therefore I Am (Apple Music Live 2022)',
    type: 'Live Session',
    year: 2022,
    duration: '3m 05s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Billie Eilish performing Therefore I Am for Apple Music Live 2022',
    badge: 'APPLE MUSIC',
    description:
      "Billie Eilish apresenta 'Therefore I Am' na série Apple Music Live. Publicado no canal da Apple Music em 30 de setembro de 2022.",
    formats: ['4K', 'DOLBY ATMOS'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions', 'spatial-audio-visuals'],
  },
  // ── Amazon Prime Video ────────────────────────────────────────────────────
  {
    slug: 'prime-day-show',
    title: 'Prime Day Show x Billie Eilish',
    type: 'Concert Film',
    year: 2021,
    duration: '27m',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Prime Day Show x Billie Eilish, especial musical da Amazon Prime Video',
    badge: 'AMAZON PRIME VIDEO',
    description:
      "Especial musical da Amazon Music para o Prime Day, em três partes com Billie Eilish, H.E.R. e Kid Cudi. No episódio de Billie Eilish, performances de faixas de Happier Than Ever ganham vida em um bairro parisiense cinematográfico, sob a direção de Billie Eilish e Sam Wrench. Estreou na Amazon Prime Video em 17 de junho de 2021.",
    formats: ['HD'],
    directors: 'Billie Eilish, Sam Wrench',
    cast: [{ name: 'Billie Eilish', role: 'Performer & Co-Director', image: '/images/real-billie.jpg' }],
    categorySlugs: ['concert-films', 'live-sessions'],
  },
  {
    slug: 'my-future-prime-day-show',
    title: 'my future (Prime Day Show x Billie Eilish)',
    type: 'Live Session',
    year: 2021,
    duration: '3m 16s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'Billie Eilish performing my future on the Prime Day Show',
    badge: 'PRIME DAY SHOW',
    description:
      "Performance de 'my future' no Prime Day Show x Billie Eilish, publicada no canal oficial de Billie Eilish em 17 de junho de 2021, mesmo dia da estreia na Amazon Prime Video.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions'],
  },
  // ── Trailers oficiais ────────────────────────────────────────────────────
  {
    slug: 'the-worlds-a-little-blurry-official-trailer',
    title: "Billie Eilish: The World's a Little Blurry — Official Trailer",
    type: 'Trailer',
    year: 2020,
    duration: '1m 55s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: "Official trailer for Billie Eilish: The World's a Little Blurry",
    badge: 'TRAILER OFICIAL',
    description:
      "Trailer oficial do documentário Billie Eilish: The World's a Little Blurry, publicado no canal oficial de Billie Eilish em 15 de dezembro de 2020. O filme estreou nos cinemas e na Apple TV+ em 26 de fevereiro de 2021.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['trailers', 'documentaries'],
  },
  {
    slug: 'live-at-the-o2-official-trailer',
    title: 'Billie Eilish: Live at the O2 (Extended Cut) — Trailer',
    type: 'Trailer',
    year: 2022,
    duration: '1m 02s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Official trailer for Billie Eilish: Live at the O2 (Extended Cut)',
    badge: 'TRAILER OFICIAL',
    description:
      "Trailer oficial de Billie Eilish: Live at the O2 (Extended Cut), dirigido por Sam Wrench e filmado no The O2, em Londres. Publicado no canal oficial de Billie Eilish em 16 de dezembro de 2022, antes da exibição nos cinemas em 27 de janeiro de 2023.",
    formats: ['HD'],
    directors: 'Sam Wrench',
    venue: 'The O2, London',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['trailers', 'concert-films'],
  },
  {
    slug: 'hit-me-hard-and-soft-tour-official-trailer',
    title: 'HIT ME HARD AND SOFT: The Tour (Live in 3D) — Official Trailer',
    type: 'Trailer',
    year: 2025,
    duration: '3m 02s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'Official trailer for HIT ME HARD AND SOFT: The Tour (Live in 3D)',
    badge: 'TRAILER OFICIAL',
    description:
      "Trailer oficial do filme-concerto em 3D dirigido por James Cameron e Billie Eilish, publicado no canal oficial de Billie Eilish em 10 de dezembro de 2025, com estreia marcada nos cinemas para 8 de maio de 2026.",
    formats: ['4K', 'DOLBY VISION', 'DOLBY ATMOS', '3D'],
    directors: 'James Cameron, Billie Eilish',
    venue: 'Co-op Live, Manchester',
    cast: [
      { name: 'Billie Eilish', role: 'Performer & Co-Director', image: '/images/real-billie.jpg' },
      { name: 'James Cameron', role: 'Co-Director', image: '/images/real-james-cameron.jpg' },
    ],
    categorySlugs: ['trailers', 'concert-films'],
  },
  {
    slug: 'prime-day-show-official-trailer',
    title: 'Prime Day Show 2021 — Billie Eilish, H.E.R. e Kid Cudi (Trailer)',
    type: 'Trailer',
    year: 2021,
    duration: '1m 25s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Trailer do Prime Day Show 2021 com Billie Eilish, H.E.R. e Kid Cudi',
    badge: 'TRAILER OFICIAL',
    description:
      "Trailer oficial do Prime Day Show 2021, publicado pelo canal Prime Video Brasil em 14 de junho de 2021, apresentando os três especiais com Billie Eilish, H.E.R. e Kid Cudi.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['trailers'],
  },
  // ── Entrevistas e mídia ───────────────────────────────────────────────────
  {
    slug: 'chicken-shop-date',
    title: 'Billie Eilish | Chicken Shop Date',
    type: 'Interview',
    year: 2024,
    duration: '8m 00s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'Billie Eilish on Chicken Shop Date with Amelia Dimoldenberg',
    badge: 'CHICKEN SHOP DATE',
    description:
      'Billie Eilish é a convidada de Amelia Dimoldenberg em um episódio de Chicken Shop Date, publicado no canal oficial da série em 12 de julho de 2024.',
    formats: ['HD'],
    directors: 'Amelia Dimoldenberg',
    cast: [
      { name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' },
      { name: 'Amelia Dimoldenberg', role: 'Host' },
    ],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'cbeebies-bedtime-story',
    title: "Billie Eilish Reads 'This Moose Belongs to Me' | CBeebies Bedtime Stories",
    type: 'Interview',
    year: 2024,
    duration: '4m 39s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Billie Eilish reading This Moose Belongs to Me on CBeebies Bedtime Stories',
    badge: 'CBeebies',
    description:
      "Billie Eilish lê o livro infantil 'This Moose Belongs to Me', de Oliver Jeffers, no CBeebies Bedtime Stories, da BBC, publicado em 19 de julho de 2024.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Leitora', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'a-snippet-into-billies-mind',
    title: "A Snippet into Billie's Mind (Artist Spotlight Stories)",
    type: 'Documentary',
    year: 2019,
    duration: '6m 34s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: "Billie Eilish in A Snippet into Billie's Mind",
    badge: 'YOUTUBE MUSIC',
    description:
      "Mini-documentário produzido em colaboração com o YouTube Music que encerra a série 'A Snippet into Billie's Mind', explorando as inspirações por trás de WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?. Publicado no canal oficial de Billie Eilish em 28 de maio de 2019.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['documentaries', 'behind-the-scenes'],
  },
  {
    slug: 'a-snippet-into-billies-mind-xanny',
    title: "A Snippet into Billie's Mind — xanny",
    type: 'Behind the Scenes',
    year: 2019,
    duration: '4m 42s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: "A Snippet into Billie's Mind — xanny",
    badge: "A SNIPPET INTO BILLIE'S MIND",
    description:
      "Episódio da série 'A Snippet into Billie's Mind', do YouTube Music, sobre a inspiração e o processo criativo de 'xanny', de WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?. Publicado em 11 de abril de 2019.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['behind-the-scenes', 'interviews'],
  },
  {
    slug: 'a-snippet-into-billies-mind-bury-a-friend',
    title: "A Snippet into Billie's Mind — bury a friend",
    type: 'Behind the Scenes',
    year: 2019,
    duration: '3m 30s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: "A Snippet into Billie's Mind — bury a friend",
    badge: "A SNIPPET INTO BILLIE'S MIND",
    description:
      "Episódio da série 'A Snippet into Billie's Mind', do YouTube Music, sobre a inspiração e o processo criativo de 'bury a friend', de WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?. Publicado em 22 de fevereiro de 2019.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['behind-the-scenes', 'interviews'],
  },
  {
    slug: 'a-snippet-into-billies-mind-wish-you-were-gay',
    title: "A Snippet into Billie's Mind — wish you were gay",
    type: 'Behind the Scenes',
    year: 2019,
    duration: '3m 26s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: "A Snippet into Billie's Mind — wish you were gay",
    badge: "A SNIPPET INTO BILLIE'S MIND",
    description:
      "Episódio da série 'A Snippet into Billie's Mind', do YouTube Music, sobre a inspiração e o processo criativo de 'wish you were gay', de WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?. Publicado em 4 de março de 2019.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['behind-the-scenes', 'interviews'],
  },
  {
    slug: 'vogue-beauty-secrets',
    title: "Billie Eilish's Post-Show Beauty Routine | Beauty Secrets | Vogue",
    type: 'Interview',
    year: 2022,
    duration: '11m 38s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: "Billie Eilish's Post-Show Beauty Routine for Vogue",
    badge: 'VOGUE',
    description:
      'Em meio à Happier Than Ever, The World Tour, Billie Eilish mostra à Vogue sua rotina de beleza pós-show. Publicado em 14 de julho de 2022.',
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' }],
    categorySlugs: ['interviews'],
  },
  {
    slug: 'vogue-off-the-cuff',
    title: 'Billie Eilish & Alex Wolff Ask Rapid-Fire Questions | Off the Cuff | Vogue',
    type: 'Interview',
    year: 2024,
    duration: '13m 25s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Billie Eilish and Alex Wolff on Off the Cuff for Vogue',
    badge: 'VOGUE',
    description:
      'Billie Eilish e Alex Wolff respondem a perguntas rápidas e revisitam fotos antigas no quadro Off the Cuff, da Vogue, publicado em 14 de junho de 2024.',
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Interviewee', image: '/images/real-billie.jpg' },
      { name: 'Alex Wolff', role: 'Interviewee' },
    ],
    categorySlugs: ['interviews'],
  },
  // ── Performances, premiações e TV ────────────────────────────────────────
  {
    slug: 'no-time-to-die-oscars-2022',
    title: 'No Time To Die (Live From The Oscars 2022)',
    type: 'Awards Performance',
    year: 2022,
    duration: '4m 16s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'Billie Eilish and FINNEAS performing No Time To Die at the Oscars 2022',
    badge: 'OSCARS 2022',
    description:
      "Billie Eilish e FINNEAS apresentam 'No Time To Die' na 94ª cerimônia do Oscar, onde a música venceu a categoria de Melhor Canção Original. Publicado no canal BillieEilishVEVO em 28 de março de 2022.",
    formats: ['HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Piano', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['awards-performances', 'live-sessions'],
  },
  {
    slug: 'happier-than-ever-grammys-2022',
    title: 'Happier Than Ever (64th GRAMMY Awards Performance)',
    type: 'Awards Performance',
    year: 2022,
    duration: '5m 12s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Billie Eilish performing Happier Than Ever at the 64th GRAMMY Awards',
    badge: 'GRAMMYs 2022',
    description:
      "Billie Eilish performa 'Happier Than Ever' na 64ª cerimônia do GRAMMY Awards, em Las Vegas. Publicado no canal BillieEilishVEVO em 18 de abril de 2022.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['awards-performances', 'live-sessions'],
  },
  {
    slug: 'birds-of-a-feather-grammys-2025',
    title: 'BIRDS OF A FEATHER (Live From The GRAMMYs 2025)',
    type: 'Awards Performance',
    year: 2025,
    duration: '3m 40s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'Billie Eilish performing BIRDS OF A FEATHER at the 67th GRAMMY Awards',
    badge: 'GRAMMYs 2025',
    description:
      "Billie Eilish performa 'BIRDS OF A FEATHER' na 67ª cerimônia do GRAMMY Awards. Publicado no canal BillieEilishVEVO em 17 de fevereiro de 2025.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['awards-performances', 'live-sessions'],
  },
  {
    slug: 'wildflower-ihartradio-2025',
    title: 'WILDFLOWER (Live From The iHeartRadio Music Awards, 2025)',
    type: 'Awards Performance',
    year: 2025,
    duration: '4m 27s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Billie Eilish performing WILDFLOWER at the 2025 iHeartRadio Music Awards',
    badge: 'iHEARTRADIO 2025',
    description:
      "Billie Eilish performa 'WILDFLOWER' no iHeartRadio Music Awards 2025. Publicado no canal BillieEilishVEVO em 19 de março de 2025.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['awards-performances', 'live-sessions'],
  },
  {
    slug: 'no-time-to-die-brits-2020',
    title: 'No Time To Die (Live From The BRIT Awards, London)',
    type: 'Awards Performance',
    year: 2020,
    duration: '4m 15s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-brits-2020.jpg',
    imageAlt: 'Billie Eilish performing No Time To Die at the BRIT Awards 2020',
    badge: 'BRIT AWARDS 2020',
    description:
      "Billie Eilish apresenta 'No Time To Die' no BRIT Awards 2020, em Londres. Publicado no canal BillieEilishVEVO em 18 de fevereiro de 2020.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['awards-performances', 'live-sessions'],
  },
  {
    slug: 'nda-coachella-2022',
    title: 'NDA (Live at Coachella 2022)',
    type: 'Live Session',
    year: 2022,
    duration: '3m 09s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-c.jpg',
    imageAlt: 'Billie Eilish performing NDA at Coachella 2022',
    badge: 'COACHELLA 2022',
    description:
      "Billie Eilish performa 'NDA' em sua apresentação como headliner no Coachella 2022. Publicado no canal oficial de Billie Eilish em 29 de abril de 2022.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'happier-than-ever-glastonbury-2022',
    title: 'Happier Than Ever (Glastonbury 2022)',
    type: 'Live Session',
    year: 2022,
    duration: '5m 02s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Billie Eilish performing Happier Than Ever at Glastonbury 2022',
    badge: 'GLASTONBURY 2022',
    description:
      "Performance de 'Happier Than Ever' no show headline de Billie Eilish no Pyramid Stage do Glastonbury 2022, publicada pelo canal BBC Music.",
    formats: ['HD'],
    venue: 'Worthy Farm, Pilton',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'bury-a-friend-glastonbury-2019',
    title: 'bury a friend (Glastonbury 2019)',
    type: 'Live Session',
    year: 2019,
    duration: '3m 20s',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'Billie Eilish performing bury a friend at Glastonbury 2019',
    badge: 'GLASTONBURY 2019',
    description:
      "Performance de 'bury a friend' no Glastonbury 2019, publicada pelo canal BBC Music em 30 de junho de 2019.",
    formats: ['HD'],
    venue: 'Worthy Farm, Pilton',
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions'],
  },
  {
    slug: 'getting-older-live-lounge',
    title: 'Getting Older (BBC Radio 1 Live Lounge)',
    type: 'Live Session',
    year: 2021,
    duration: '4m 53s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Billie Eilish performing Getting Older in the BBC Radio 1 Live Lounge',
    badge: 'BBC RADIO 1',
    description:
      "Billie Eilish performa 'Getting Older' no Live Lounge da BBC Radio 1. Publicado no canal BBCRadio1VEVO em 5 de agosto de 2021.",
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['live-sessions'],
  },
  // ── Bastidores e séries do canal oficial ─────────────────────────────────
  {
    slug: 'road-to-opening-night',
    title: 'Happier Than Ever, The World Tour (Road to Opening Night)',
    type: 'Behind the Scenes',
    year: 2022,
    duration: '12m 32s',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Happier Than Ever, The World Tour — Road to Opening Night',
    badge: 'ROAD TO OPENING NIGHT',
    description:
      'Mini-documentário dos bastidores dos ensaios e da preparação para a abertura da Happier Than Ever, The World Tour, publicado no canal oficial de Billie Eilish em 3 de março de 2022.',
    formats: ['HD'],
    cast: [{ name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' }],
    categorySlugs: ['documentaries', 'behind-the-scenes'],
  },
  {
    slug: 'wildflower-billie-by-finneas',
    title: 'WILDFLOWER (BILLIE BY FINNEAS)',
    type: 'Live Session',
    year: 2024,
    duration: '4m 21s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-detroit.jpg',
    imageAlt: 'Billie Eilish and FINNEAS performing WILDFLOWER — Billie by Finneas',
    badge: 'BILLIE BY FINNEAS',
    description:
      "Versão ao vivo de 'WILDFLOWER', de HIT ME HARD AND SOFT, na série BILLIE BY FINNEAS, com FINNEAS. Lançada em 22 de maio de 2024.",
    formats: ['4K', 'HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer & Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions', 'behind-the-scenes'],
  },
  {
    slug: 'birds-of-a-feather-billie-by-finneas',
    title: 'BIRDS OF A FEATHER (BILLIE BY FINNEAS)',
    type: 'Live Session',
    year: 2024,
    duration: '3m 30s',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-oslo.jpg',
    imageAlt: 'Billie Eilish and FINNEAS performing BIRDS OF A FEATHER — Billie by Finneas',
    badge: 'BILLIE BY FINNEAS',
    description:
      "Versão ao vivo de 'BIRDS OF A FEATHER', de HIT ME HARD AND SOFT, na série BILLIE BY FINNEAS, com FINNEAS. Lançada em 22 de maio de 2024.",
    formats: ['4K', 'HD'],
    cast: [
      { name: 'Billie Eilish', role: 'Performer', image: '/images/real-billie.jpg' },
      { name: 'FINNEAS', role: 'Performer & Producer', image: '/images/real-finneas.jpg' },
    ],
    categorySlugs: ['live-sessions', 'behind-the-scenes'],
  },
];

export const browseCategories: BrowseCategory[] = [
  {
    slug: 'concert-films',
    title: 'Concert Films',
    subtitle: 'Concert Films & Especiais',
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
    subtitle: 'Songline, COLORS, Apple Music & mais',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Live Sessions',
  },
  {
    slug: 'trailers',
    title: 'Trailers & Especiais',
    subtitle: 'Primeiros olhares oficiais',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'Trailers & Especiais',
  },
  {
    slug: 'behind-the-scenes',
    title: 'Behind the Scenes',
    subtitle: 'Bastidores, making of & séries',
    image: '/images/real-wwafas-coachella-2019.jpg',
    imageAlt: 'Behind the Scenes',
  },
  {
    slug: 'spatial-audio-visuals',
    title: 'Spatial Audio',
    subtitle: 'Dolby Atmos Mixes',
    image: '/images/real-happier-o2-2022-b.jpg',
    imageAlt: 'Spatial Audio Visuals',
  },
];

export interface OtherPlatformLink {
  platform: string;
  label: string;
  url: string;
}

export interface WatchTarget {
  kind: 'youtube' | 'external' | 'search';
  platform: string;
  label: string;
  url: string;
  youtubeId?: string;
  trailerYoutubeId?: string;
  otherPlatforms?: OtherPlatformLink[];
  verified: boolean;
}

interface WatchSource {
  youtubeId?: string;
  trailerYoutubeId?: string;
  externalUrl?: string;
  platform?: string;
  externalLabel?: string;
  otherPlatforms?: OtherPlatformLink[];
}

/** IDs e URLs só entram aqui quando confirmados em fonte oficial (canal oficial, site da plataforma ou página do artista). */
const watchSources: Record<string, WatchSource> = {
  'hit-me-hard-and-soft-the-tour': {
    platform: 'Paramount+',
    externalUrl: 'https://www.paramountplus.com',
    trailerYoutubeId: 'WY1zGdMyWZQ',
  },
  'birds-of-a-feather': { youtubeId: 'V9PVRfjEBTI' },
  'live-at-the-o2': { trailerYoutubeId: 'LPY4jB2F9Go' },
  chihiro: { youtubeId: 'BY_XwvKogC8' },
  'ocean-eyes': { youtubeId: 'viimfQi_pUw' },
  'bury-a-friend': { youtubeId: 'HUHC9tYz8ik' },
  'everything-i-wanted': { youtubeId: 'EgBJmlPo8Xw' },
  'no-time-to-die': { youtubeId: 'BboMpayJomw' },
  'therefore-i-am': { youtubeId: 'RUQl6YcMalg' },
  'your-power': { youtubeId: 'fzeWc3zh01g' },
  nda: { youtubeId: 'OORBa32WFcM' },
  'happier-than-ever': { youtubeId: '5GJWxDKyk3A' },
  lunch: { youtubeId: 'MB3VkzPdgLA' },
  skinny: { youtubeId: 'odWXjxtfbcM' },
  'snl-bad-guy-2019': { youtubeId: 'Jn1Uwsg3eRQ' },
  'snl-what-was-i-made-for-2023': { youtubeId: '9zvnKOf3gf4' },
  'what-was-i-made-for-oscars-2024': { youtubeId: '1rL1EHELPAk' },
  'vanity-fair-same-interview-tenth-year': { youtubeId: 'KYTr1BAa9bU' },
  bellyache: { youtubeId: 'gBRi6aZJGj4' },
  idontwannabeyouanymore: { youtubeId: '-tn2S3kJlyU' },
  bored: { youtubeId: 'cnGW8NR-toE' },
  lovely: { youtubeId: 'V1Pl8CzNzCw' },
  'come-out-and-play': { youtubeId: 'ym7_oefUhmM' },
  'when-the-partys-over': { youtubeId: 'pbMwTqkKSps' },
  'you-should-see-me-in-a-crown': { youtubeId: 'coLerbRvgsQ' },
  'all-the-good-girls-go-to-hell': { youtubeId: '-PZsSWwc9xA' },
  'lost-cause': { youtubeId: 'S2dRcipMCpw' },
  'male-fantasy': { youtubeId: 'G_BhUxx-cwk' },
  guess: { youtubeId: 'huGd4efgdPA' },
  'the-worlds-a-little-blurry': {
    platform: 'Apple TV+',
    externalUrl:
      'https://tv.apple.com/us/movie/billie-eilish-the-worlds-a-little-blurry/umc.cmc.5waz3hfo9r1133t8arap8b6nq',
    trailerYoutubeId: 'n7VHYBkCbF4',
    otherPlatforms: [
      {
        platform: 'Amazon Prime Video',
        label: 'Alugar/comprar no Prime Video',
        url: 'https://www.primevideo.com/detail/Billie-Eilish-The-World%E2%80%99s-A-Little-Blurry/0NMAQ14ALHYI35Y9SHEC5R0355',
      },
    ],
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
  'zane-lowe-hmhas-interview': { youtubeId: 'R-ZIRAmO60c' },
  // Amazon Music · Songline (2024)
  'wildflower-amazon-songline': { youtubeId: 'xAWDqdpOlu8' },
  'birds-of-a-feather-amazon-songline': { youtubeId: 'YH6HJb_F-LE' },
  'lamour-de-ma-vie-amazon-songline': { youtubeId: 'GLpdY-57Dro' },
  'skinny-amazon-songline': { youtubeId: 'WnSrPwTi_7A' },
  // COLORS & Apple Music
  'wildflower-colors': { youtubeId: '210Uq0WmBDI' },
  'the-greatest-apple-music-aoty-2024': { youtubeId: 'rATtPCVsDtk' },
  'birds-of-a-feather-apple-music-aoty-2024': { youtubeId: '4te_d5JtvE8' },
  'lamour-de-ma-vie-apple-music-aoty-2024': { youtubeId: 'UPeEeGHydWs' },
  'therefore-i-am-apple-music-live-2022': { youtubeId: 'Vr-jfqR27VI' },
  // Amazon Prime Video
  'prime-day-show': {
    platform: 'Amazon Prime Video',
    externalUrl:
      'https://press.aboutamazon.com/2021/6/amazon-announces-the-prime-day-show-featuring-groundbreaking-artists-billie-eilish-h-e-r-and-kid-cudi-in-a-three-part-musical-event-for-fans-around-the-world',
    externalLabel: 'Ver anúncio oficial no Amazon',
    trailerYoutubeId: 'kirGB5sGLlA',
  },
  'my-future-prime-day-show': { youtubeId: 'b-5Ugpc22mE' },
  // Trailers oficiais
  'the-worlds-a-little-blurry-official-trailer': { youtubeId: 'n7VHYBkCbF4' },
  'live-at-the-o2-official-trailer': { youtubeId: 'LPY4jB2F9Go' },
  'hit-me-hard-and-soft-tour-official-trailer': { youtubeId: 'WY1zGdMyWZQ' },
  'prime-day-show-official-trailer': { youtubeId: 'kirGB5sGLlA' },
  // Entrevistas e mídia
  'chicken-shop-date': { youtubeId: 'Zt_snmlE8Dg' },
  'cbeebies-bedtime-story': { youtubeId: '6HCPywSATtg' },
  'a-snippet-into-billies-mind': { youtubeId: 'kOIVaJgv5zE' },
  'a-snippet-into-billies-mind-xanny': { youtubeId: 'Ms5yMta2p9A' },
  'a-snippet-into-billies-mind-bury-a-friend': { youtubeId: 'kvo_R9eKpVc' },
  'a-snippet-into-billies-mind-wish-you-were-gay': { youtubeId: 'Zm_s6_QTJG0' },
  'vogue-beauty-secrets': { youtubeId: 'yis52iAkYlQ' },
  'vogue-off-the-cuff': { youtubeId: 'UB1ykIbMU0E' },
  // Performances, premiações e TV
  'no-time-to-die-oscars-2022': { youtubeId: '77UFV6FaDPo' },
  'happier-than-ever-grammys-2022': { youtubeId: 'H_hgw-V-wBI' },
  'birds-of-a-feather-grammys-2025': { youtubeId: 'ceOjTNrMHj4' },
  'wildflower-ihartradio-2025': { youtubeId: 'hJeNfNtbUeY' },
  'no-time-to-die-brits-2020': { youtubeId: '2I1ZU5g1QNo' },
  'nda-coachella-2022': { youtubeId: '1TfDbTGTvcg' },
  'happier-than-ever-glastonbury-2022': { youtubeId: 'MK6Pj6bZ5X0' },
  'bury-a-friend-glastonbury-2019': { youtubeId: 'mWgUNsjy8-Q' },
  'getting-older-live-lounge': { youtubeId: 'sQUNW7qI9zY' },
  // Bastidores e séries do canal oficial
  'road-to-opening-night': { youtubeId: '-1U6jv6SzWY' },
  'wildflower-billie-by-finneas': { youtubeId: 'IWKyykQBRKo' },
  'birds-of-a-feather-billie-by-finneas': { youtubeId: '1IUCyniCWzg' },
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
      otherPlatforms: source.otherPlatforms,
      verified: true,
    };
  }
  if (source.externalUrl) {
    const platform = source.platform ?? 'Plataforma oficial';
    return {
      kind: 'external',
      platform,
      label: source.externalLabel ?? `Assistir no ${platform}`,
      url: source.externalUrl,
      trailerYoutubeId: source.trailerYoutubeId,
      otherPlatforms: source.otherPlatforms,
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
    otherPlatforms: source.otherPlatforms,
    verified: false,
  };
}

export interface FilmArtwork {
  src: string;
  fallbackSrc?: string;
}

/**
 * Arte real relacionada ao vídeo: usa a thumbnail oficial do YouTube quando existe
 * ID verificado (vídeo principal ou trailer); senão cai na foto do catálogo.
 */
export function getFilmArtwork(film: Film, target: WatchTarget = getWatchTarget(film)): FilmArtwork {
  const videoId = target.youtubeId ?? target.trailerYoutubeId;
  if (videoId) {
    return {
      src: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      fallbackSrc: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
  }
  return { src: film.image };
}

export interface Tour {
  slug: string;
  title: string;
  years: string;
  eraId: string;
  image: string;
  imageAlt: string;
  description: string;
  startDate?: string;
  endDate?: string;
  shows?: number;
  highlights?: string[];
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
      "Primeira turnê headline de Billie Eilish, em apoio ao EP don't smile at me (2017): 17 shows, 12 na América do Norte e 5 na Europa.",
    shows: 17,
  },
  {
    slug: 'wheres-my-mind-tour',
    title: "Where's My Mind Tour",
    years: '2018',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: "Where's My Mind Tour",
    description: "Segunda turnê headline, em apoio ao EP don't smile at me, com shows na América do Norte e na Europa.",
  },
  {
    slug: '1-by-1-tour',
    title: '1 by 1 Tour',
    years: '2018 — 2019',
    eraId: 'dont-smile-at-me',
    image: '/images/real-dontsmile-2018.jpg',
    imageAlt: '1 by 1 Tour',
    description: 'Terceira turnê, iniciada em Oakland em 20 de outubro de 2018 e encerrada em Barcelona em março de 2019.',
    startDate: '2018-10-20',
  },
  {
    slug: 'when-we-all-fall-asleep-tour',
    title: 'When We All Fall Asleep Tour',
    years: '2019',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-2019.jpg',
    imageAlt: 'When We All Fall Asleep Tour',
    description:
      'Quarta turnê, em apoio ao álbum de estreia, com 66 shows entre abril e novembro de 2019. Começou no Coachella, em Indio, e terminou no Corona Capital, na Cidade do México.',
    startDate: '2019-04-13',
    endDate: '2019-11-17',
    shows: 66,
    highlights: [
      'Empire Polo Club, Indio (Coachella, abertura)',
      'Olympiapark, Berlim (Lollapalooza Berlin)',
      'Autódromo Hermanos Rodríguez, Cidade do México (Corona Capital, encerramento)',
    ],
  },
  {
    slug: 'where-do-we-go-world-tour',
    title: 'Where Do We Go? World Tour',
    years: '2020',
    eraId: 'when-we-all-fall-asleep',
    image: '/images/real-wwafas-brits-2020.jpg',
    imageAlt: 'Where Do We Go? World Tour',
    description:
      'Primeira turnê em arenas, em apoio a WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?, iniciada em Miami em 9 de março de 2020 e interrompida dias depois pela pandemia de COVID-19.',
    startDate: '2020-03-09',
  },
  {
    slug: 'happier-than-ever-world-tour',
    title: 'Happier Than Ever, The World Tour',
    years: '2022 — 2023',
    eraId: 'happier-than-ever',
    image: '/images/real-happier-o2-2022.jpg',
    imageAlt: 'Happier Than Ever, The World Tour',
    description:
      'Sexta turnê headline e primeira turnê completa em arenas, com 88 shows entre fevereiro de 2022 e abril de 2023. Passou por Madison Square Garden, The O2 em Londres e o Kia Forum.',
    startDate: '2022-02-03',
    endDate: '2023-04-02',
    shows: 88,
    highlights: [
      'Smoothie King Center, Nova Orleans (abertura)',
      'Madison Square Garden, Nova York',
      'The O2, Londres (gravada para Live at the O2)',
      'Kia Forum, Inglewood (Hometown Encore)',
    ],
  },
  {
    slug: 'hit-me-hard-and-soft-tour',
    title: 'HIT ME HARD AND SOFT: The Tour',
    years: '2024 — 2025',
    eraId: 'hit-me-hard-and-soft',
    image: '/images/real-hmhas-tour-o2.jpg',
    imageAlt: 'HIT ME HARD AND SOFT: The Tour',
    description:
      'Sétima turnê headline, anunciada em 29 de abril de 2024, com 106 shows entre 29 de setembro de 2024 e 23 de novembro de 2025. Gravada em Manchester (Co-op Live) para o filme 3D de 2026, com bilheteria de US$ 276,6 milhões.',
    startDate: '2024-09-29',
    endDate: '2025-11-23',
    shows: 106,
    highlights: [
      'Videotron Centre, Quebec City (abertura)',
      'Madison Square Garden, Nova York',
      'Kia Forum, Inglewood',
      'The O2, Londres (seis noites em julho de 2025)',
      'Co-op Live, Manchester (gravada para o filme 3D)',
      'Chase Center, São Francisco (encerramento)',
    ],
  },
];

export interface NotableShow {
  date: string;
  title: string;
  venue: string;
  description: string;
  eraId?: string;
  announced?: boolean;
}

/** Shows avulsos e festivais conferidos em fontes públicas. */
export const notableShows: NotableShow[] = [
  {
    date: '2019-04-13',
    title: 'Coachella 2019',
    venue: 'Empire Polo Club, Indio',
    description: 'Show de abertura da When We All Fall Asleep Tour.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2019-09-07',
    title: 'Lollapalooza Berlin 2019',
    venue: 'Olympiapark, Berlim',
    description: 'Festival alemão, durante a turnê de estreia.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2019-10-19',
    title: 'We Can Survive 2019',
    venue: 'Hollywood Bowl, Los Angeles',
    description: 'Festival beneficente no Hollywood Bowl.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2019-11-17',
    title: 'Corona Capital 2019',
    venue: 'Autódromo Hermanos Rodríguez, Cidade do México',
    description: 'Último show da When We All Fall Asleep Tour.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2021',
    title: 'Happier Than Ever: A Love Letter to Los Angeles',
    venue: 'Hollywood Bowl, Los Angeles',
    description: 'Concerto filmado no Hollywood Bowl sem público, lançado no Disney+.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-04-16',
    title: 'Coachella 2022 (headliner)',
    venue: 'Empire Polo Club, Indio',
    description: 'Billie Eilish é headliner do festival, com shows em 16 e 23 de abril.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-06-10',
    title: 'The O2 Arena, Londres',
    venue: 'The O2, Londres',
    description: 'Sequência de shows entre 10 e 16 de junho, gravada para Billie Eilish: Live at the O2.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-06-24',
    title: 'Glastonbury 2022 (headliner)',
    venue: 'Worthy Farm, Pilton',
    description: 'Billie Eilish se torna a headliner mais jovem do festival até então.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-12-13',
    title: 'Happier Than Ever, The Hometown Encore',
    venue: 'Kia Forum, Inglewood',
    description: 'Três shows em casa, de 13 a 16 de dezembro.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2024-08-11',
    title: 'Cerimônia de encerramento das Olimpíadas de 2024',
    venue: 'Belmont Shore, Long Beach',
    description: 'Apresentação na transição para Los Angeles 2028.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2025-07-19',
    title: 'Co-op Live, Manchester',
    venue: 'Co-op Live, Manchester',
    description: 'Shows de 19 a 23 de julho, gravados para o filme 3D de 2026.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2027-06-23',
    title: 'Glastonbury Festival 2027 (headliner)',
    venue: 'Worthy Farm, Pilton',
    description: 'Headliner anunciada em 18 de novembro de 2026.',
    eraId: 'hit-me-hard-and-soft',
    announced: true,
  },
  {
    date: '2027-06-30',
    title: 'Roskilde Festival 2027 (headliner)',
    venue: 'Roskilde, Dinamarca',
    description: 'Headliner anunciada em novembro de 2026.',
    eraId: 'hit-me-hard-and-soft',
    announced: true,
  },
  {
    date: '2027-07-03',
    title: 'BST Hyde Park 2027 (headliner)',
    venue: 'Hyde Park, Londres',
    description: 'Headliner anunciada em novembro de 2026.',
    eraId: 'hit-me-hard-and-soft',
    announced: true,
  },
];

export interface NewsItem {
  date: string;
  title: string;
  outlet: string;
  url: string;
}

/** Notícias recentes conferidas em fontes públicas (2024–2026). */
export const news: NewsItem[] = [
  {
    date: '2026-12-16',
    title: "Billie Eilish Debuts Shortest Haircut Yet, Copper Blonde Bob",
    outlet: 'E! Online',
    url: 'https://www.eonline.com/news/1438891/billie-eilish-debuts-shortest-haircut-yet-copper-blonde-bob-pics',
  },
  {
    date: '2026-12-09',
    title: "Billie Eilish reflects on fame and a decade in music in 10th annual 'Time Capsule' interview",
    outlet: 'NME',
    url: 'https://www.nme.com/news/music/billie-eilish-fame-decade-in-music-time-capsule-interview-started-literally-child-3978324',
  },
  {
    date: '2026-12-08',
    title: 'Billie Eilish Is All Grown Up in Tenth Time Capsule Video',
    outlet: 'Vanity Fair',
    url: 'https://www.vanityfair.com/story/billie-eilish-time-capsule-video-year-ten',
  },
  {
    date: '2026-11-23',
    title: 'Festival news: Billie Eilish unveils more summer headline slots (Roskilde and BST Hyde Park)',
    outlet: 'IQ Magazine',
    url: 'https://www.iqmagazine.com/2026/11/festival-news-billie-eilish-unveils-more-summer-headline-slots',
  },
  {
    date: '2026-11-18',
    title: 'Sam Fender, Harry Styles and Billie Eilish to be youngest Glastonbury headliners of 21st century',
    outlet: 'The Guardian',
    url: 'https://www.theguardian.com/music/billie-eilish',
  },
  {
    date: '2026-04-29',
    title: 'Billie Eilish puts Manchester at centre of new 3D concert film',
    outlet: 'BBC News',
    url: 'https://www.bbc.com/news/topics/c9l124j857kt',
  },
  {
    date: '2026-02-02',
    title: "Billie Eilish Wins Song of the Year for 'Wildflower' at 2026 Grammys",
    outlet: 'Pitchfork',
    url: 'https://pitchfork.com/news/billie-eilish-wins-song-of-the-year-for-wildflower-at-2026-grammys/',
  },
  {
    date: '2026-02-01',
    title: 'Billie Eilish Wins Her Third Song of the Year Grammy',
    outlet: 'The New York Times',
    url: 'https://www.nytimes.com/2026/02/01/arts/music/billie-eilish-song-of-the-year-grammy.html',
  },
  {
    date: '2025-02-05',
    title: 'Meghan Markle Scored Some Billie Eilish Merch to Help a Teen Girl Affected by the LA Wildfires',
    outlet: 'Vanity Fair',
    url: 'https://www.vanityfair.com/topic/billie-eilish',
  },
  {
    date: '2024-12-19',
    title: "Billie Eilish Vanity Fair interview: 'Fruitvale Station,' Charli XCX",
    outlet: 'USA Today',
    url: 'https://www.usatoday.com/story/entertainment/music/2024/12/19/billie-eilish-vanity-fair-interview-year-8/77084945007/',
  },
  {
    date: '2024-10-20',
    title: 'Watch SNL cold open with host Michael Keaton, Billie Eilish performs',
    outlet: 'The Boston Globe',
    url: 'https://www.bostonglobe.com/2024/10/20/arts/billie-eilish-snl-michael-keaton',
  },
  {
    date: '2024-09-27',
    title: "Billie Eilish 'Birds of a Feather' Music Video Gets Paranormal",
    outlet: 'Billboard',
    url: 'https://www.billboard.com/music/music-news/billie-eilish-birds-of-a-feather-music-video-1235786878/',
  },
  {
    date: '2024-05-21',
    title: 'Billie Eilish & FINNEAS: HIT ME HARD AND SOFT Interview (Zane Lowe, Apple Music)',
    outlet: 'Apple Music',
    url: 'https://www.youtube.com/watch?v=R-ZIRAmO60c',
  },
  {
    date: '2024-05-17',
    title: 'Hit Me Hard and Soft released (third studio album)',
    outlet: 'Wikipedia (citing Billboard, CNN)',
    url: 'https://en.wikipedia.org/wiki/Billie_Eilish',
  },
];
export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  eraId?: string;
  filmSlug?: string;
  tourSlug?: string;
}

/** Eventos conferidos em fontes públicas (Wikipedia, Apple Music, Vanity Fair, NPR, Grammy, Pitchfork). */
export const timeline: TimelineEvent[] = [
  {
    date: '2001-12-18',
    title: 'Nascimento em Los Angeles',
    description: "Billie Eilish Pirate Baird O'Connell nasce em Los Angeles, Califórnia, filha de Maggie Baird e Patrick O'Connell.",
  },
  {
    date: '2016-03-24',
    title: 'ocean eyes (videoclipe)',
    description: "Videoclipe oficial de 'ocean eyes', dirigido por Megan Thompson.",
    eraId: 'dont-smile-at-me',
    filmSlug: 'ocean-eyes',
  },
  {
    date: '2017-02-24',
    title: 'Bellyache',
    description: 'Single lançado antes do EP de estreia.',
    eraId: 'dont-smile-at-me',
  },
  {
    date: '2017-08-11',
    title: "don't smile at me",
    description: 'Lançamento do EP de estreia, produzido por FINNEAS.',
    eraId: 'dont-smile-at-me',
  },
  {
    date: '2017-10-18',
    title: 'Primeira sessão do Same Interview',
    description: 'A Vanity Fair grava com Billie, então com 15 anos, a primeira rodada das mesmas perguntas que repetiria a cada ano.',
  },
  {
    date: '2018-04-19',
    title: 'Lovely (com Khalid)',
    description: 'Single em parceria com Khalid.',
    eraId: 'dont-smile-at-me',
  },
  {
    date: '2018-10-20',
    title: '1 by 1 Tour',
    description: 'Terceira turnê headline começa em Oakland.',
    eraId: 'dont-smile-at-me',
    tourSlug: '1-by-1-tour',
  },
  {
    date: '2018-11-06',
    title: 'Same Interview, One Year Apart',
    description: 'Segundo ano da série da Vanity Fair, dirigida e entrevistada por Joe Sabia.',
    eraId: 'dont-smile-at-me',
    filmSlug: 'vanity-fair-same-interview-second-year',
  },
  {
    date: '2019-01-30',
    title: 'bury a friend',
    description: 'Single e videoclipe dirigido por Michael Chaves, do álbum de estreia.',
    eraId: 'when-we-all-fall-asleep',
    filmSlug: 'bury-a-friend',
  },
  {
    date: '2019-03-29',
    title: 'WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?',
    description: 'Álbum de estreia, com bad guy, bury a friend e when the party’s over.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2019-03-29',
    title: 'bad guy (videoclipe)',
    description: 'Videoclipe dirigido por Dave Meyers, lançado no mesmo dia do álbum.',
    eraId: 'when-we-all-fall-asleep',
    filmSlug: 'bad-guy',
  },
  {
    date: '2019-04-13',
    title: 'When We All Fall Asleep Tour',
    description: 'Turnê de estreia começa no Coachella, em Indio, Califórnia.',
    eraId: 'when-we-all-fall-asleep',
    tourSlug: 'when-we-all-fall-asleep-tour',
  },
  {
    date: '2019-08',
    title: 'bad guy chega ao nº 1 da Billboard Hot 100',
    description: 'Primeiro single de Billie Eilish a liderar o Hot 100.',
  },
  {
    date: '2019-09-07',
    title: 'Lollapalooza Berlin',
    description: 'Festival no Olympiapark, em Berlim, durante a turnê de estreia.',
    eraId: 'when-we-all-fall-asleep',
  },
  {
    date: '2019-09-28',
    title: 'Estreia no Saturday Night Live',
    description: "Billie Eilish canta 'bad guy' no SNL, apresentado por Woody Harrelson.",
    filmSlug: 'snl-bad-guy-2019',
  },
  {
    date: '2019-11-13',
    title: 'everything i wanted',
    description: 'Single e videoclipe dirigido por Billie Eilish.',
    filmSlug: 'everything-i-wanted',
  },
  {
    date: '2019-11-17',
    title: 'Corona Capital encerra a turnê de estreia',
    description: 'Último show da When We All Fall Asleep Tour, na Cidade do México, após 66 apresentações.',
    eraId: 'when-we-all-fall-asleep',
    tourSlug: 'when-we-all-fall-asleep-tour',
  },
  {
    date: '2019-11-25',
    title: 'Same Interview, The Third Year',
    description: 'Terceiro ano da série da Vanity Fair, após o álbum de estreia.',
    eraId: 'when-we-all-fall-asleep',
    filmSlug: 'vanity-fair-same-interview-third-year',
  },
  {
    date: '2020',
    title: 'Cinco vitórias no Grammy',
    description: 'Billie Eilish leva cinco prêmios no 62º Grammy Awards, incluindo Álbum, Gravação, Canção e Artista Revelação.',
  },
  {
    date: '2020-03-09',
    title: 'Where Do We Go? World Tour',
    description: 'Turnê em arenas começa em Miami e é interrompida dias depois pela pandemia de COVID-19.',
    eraId: 'when-we-all-fall-asleep',
    tourSlug: 'where-do-we-go-world-tour',
  },
  {
    date: '2020-10-01',
    title: 'No Time To Die',
    description: 'Videoclipe do tema de James Bond, dirigido por Daniel Kleinman.',
    filmSlug: 'no-time-to-die',
  },
  {
    date: '2020-11-12',
    title: 'Therefore I Am',
    description: 'Single e videoclipe dirigido por Billie Eilish.',
    filmSlug: 'therefore-i-am',
  },
  {
    date: '2020-11-30',
    title: 'Same Interview, The Fourth Year',
    description: 'Quarto ano da série, depois de cinco Grammys e da adoção do cachorro Shark.',
    eraId: 'when-we-all-fall-asleep',
    filmSlug: 'vanity-fair-same-interview-fourth-year',
  },
  {
    date: '2021',
    title: 'Dois Grammys no 63º Grammy Awards',
    description: 'Billie Eilish vence em duas categorias, incluindo Gravação do Ano.',
  },
  {
    date: '2021-02-26',
    title: "Billie Eilish: The World's a Little Blurry",
    description: 'Documentário dirigido por R.J. Cutler, lançado no Apple TV+ e em cinemas selecionados.',
    filmSlug: 'the-worlds-a-little-blurry',
  },
  {
    date: '2021-04-29',
    title: 'Your Power',
    description: 'Single e videoclipe dirigido por Billie Eilish.',
    eraId: 'happier-than-ever',
    filmSlug: 'your-power',
  },
  {
    date: '2021-07-08',
    title: 'NDA',
    description: 'Single e videoclipe dirigido por Billie Eilish em uma única tomada.',
    eraId: 'happier-than-ever',
    filmSlug: 'nda',
  },
  {
    date: '2021-07-30',
    title: 'Happier Than Ever',
    description: 'Segundo álbum de estúdio e videoclipe oficial dirigido por Billie Eilish, lançados no mesmo dia.',
    eraId: 'happier-than-ever',
    filmSlug: 'happier-than-ever',
  },
  {
    date: '2021-09-03',
    title: 'Happier Than Ever: A Love Letter to Los Angeles',
    description: 'Concerto no Hollywood Bowl com as 16 faixas do álbum, lançado no Disney+.',
    eraId: 'happier-than-ever',
    filmSlug: 'happier-than-ever-a-love-letter-to-los-angeles',
  },
  {
    date: '2021-09',
    title: 'Estreia no Met Gala como co-presidente',
    description: "Billie Eilish participa pela primeira vez do Met Gala, como co-presidente da edição 'In America: A Lexicon of Fashion'.",
  },
  {
    date: '2021-11-30',
    title: 'Same Interview, The Fifth Year',
    description: 'Quinto ano da série da Vanity Fair.',
    eraId: 'happier-than-ever',
    filmSlug: 'vanity-fair-same-interview-fifth-year',
  },
  {
    date: '2022-02-03',
    title: 'Happier Than Ever, The World Tour',
    description: 'Turnê começa em Nova Orleans e passa por arenas na América do Norte, Europa e Oceania.',
    eraId: 'happier-than-ever',
    tourSlug: 'happier-than-ever-world-tour',
  },
  {
    date: '2022-03-27',
    title: "Oscar de Melhor Canção Original por 'No Time to Die'",
    description: 'Billie Eilish e FINNEAS vencem o Oscar de Melhor Canção Original.',
  },
  {
    date: '2022-04-16',
    title: 'Headliner do Coachella',
    description: 'Billie Eilish é headliner do Coachella Valley Music and Arts Festival.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-06-24',
    title: 'Headliner do Glastonbury',
    description: 'Billie Eilish se torna a headliner mais jovem do festival até então.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-07-21',
    title: 'Guitar Songs',
    description: "EP surpresa com 'TV' e 'The 30th'.",
    eraId: 'happier-than-ever',
  },
  {
    date: '2022-11-28',
    title: 'Same Interview, The Sixth Year',
    description: 'Sexto ano da série da Vanity Fair.',
    eraId: 'happier-than-ever',
    filmSlug: 'vanity-fair-same-interview-sixth-year',
  },
  {
    date: '2022-12-13',
    title: 'Hometown Encore no Kia Forum',
    description: 'Três shows em Inglewood, de 13 a 16 de dezembro.',
    eraId: 'happier-than-ever',
  },
  {
    date: '2023-01-27',
    title: 'Billie Eilish: Live at the O2 (Extended Cut)',
    description: 'Versão estendida do show no The O2, lançada em cinemas em uma única noite.',
    filmSlug: 'live-at-the-o2',
  },
  {
    date: '2023-04-02',
    title: 'Fim da Happier Than Ever, The World Tour',
    description: 'A turnê termina após 88 shows.',
    eraId: 'happier-than-ever',
    tourSlug: 'happier-than-ever-world-tour',
  },
  {
    date: '2023-07-13',
    title: 'What Was I Made For?',
    description: 'Videoclipe oficial, dirigido por Billie Eilish, da trilha do filme Barbie.',
    eraId: 'happier-than-ever',
    filmSlug: 'what-was-i-made-for',
  },
  {
    date: '2023-12-16',
    title: "SNL: 'What Was I Made For?'",
    description: 'Billie Eilish e FINNEAS apresentam a canção no Saturday Night Live.',
    eraId: 'happier-than-ever',
    filmSlug: 'snl-what-was-i-made-for-2023',
  },
  {
    date: '2024',
    title: "Oscar de Melhor Canção Original por 'What Was I Made For?'",
    description: 'Billie Eilish e FINNEAS vencem o Oscar pela segunda vez, com a canção de Barbie.',
  },
  {
    date: '2024-05-17',
    title: 'HIT ME HARD AND SOFT',
    description: 'Terceiro álbum de estúdio.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2024-05-21',
    title: 'Entrevista com Zane Lowe',
    description: 'Billie Eilish e FINNEAS conversam com Zane Lowe sobre HIT ME HARD AND SOFT.',
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'zane-lowe-hmhas-interview',
  },
  {
    date: '2024-06-06',
    title: 'CHIHIRO',
    description: 'Videoclipe oficial, dirigido por Billie Eilish.',
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'chihiro',
  },
  {
    date: '2024-08-11',
    title: 'Olimpíadas de 2024: cerimônia de encerramento',
    description: 'Billie Eilish se apresenta na transição para Los Angeles 2028, em Long Beach.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2024-09-27',
    title: 'BIRDS OF A FEATHER',
    description: 'Videoclipe oficial, dirigido por Aidan Zamiri.',
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'birds-of-a-feather',
  },
  {
    date: '2024-09-29',
    title: 'HIT ME HARD AND SOFT: The Tour',
    description: 'Sétima turnê headline começa em Quebec City.',
    eraId: 'hit-me-hard-and-soft',
    tourSlug: 'hit-me-hard-and-soft-tour',
  },
  {
    date: '2024-10-03',
    title: 'Vanity Fair: a carreira em 22 minutos',
    description: "Billie Eilish passa pela própria carreira, de 'ocean eyes' a 'Barbie'.",
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'vanity-fair-career-timeline',
  },
  {
    date: '2024-12-18',
    title: 'Same Interview, The Eighth Year',
    description: 'Oitavo ano da série, com trechos da sessão de 2023, que não foi lançada.',
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'vanity-fair-same-interview-eighth-year',
  },
  {
    date: '2025-07-19',
    title: 'Shows em Manchester gravados para o filme 3D',
    description: 'As apresentações no Co-op Live, entre 19 e 23 de julho, são gravadas para o filme codirigido por James Cameron.',
    eraId: 'hit-me-hard-and-soft',
    tourSlug: 'hit-me-hard-and-soft-tour',
  },
  {
    date: '2025-11-23',
    title: 'Fim da HIT ME HARD AND SOFT: The Tour',
    description: 'A turnê termina no Chase Center, em São Francisco, após 106 shows.',
    eraId: 'hit-me-hard-and-soft',
    tourSlug: 'hit-me-hard-and-soft-tour',
  },
  {
    date: '2026-02-01',
    title: "Grammy de Canção do Ano por 'Wildflower'",
    description: 'Billie Eilish conquista o terceiro Grammy de Canção do Ano.',
  },
  {
    date: '2026-05-01',
    title: 'HIT ME HARD AND SOFT: The Tour (Live)',
    description: 'Álbum ao vivo da turnê é lançado.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2026-05-08',
    title: 'HIT ME HARD AND SOFT: The Tour (Live in 3D)',
    description: 'Estreia nos cinemas do filme 3D, codirigido com James Cameron.',
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'hit-me-hard-and-soft-the-tour',
  },
  {
    date: '2026-10-18',
    title: 'Décima sessão do Same Interview',
    description: 'Billie Eilish grava com Joe Sabia o décimo ano da série da Vanity Fair.',
  },
  {
    date: '2026-11-18',
    title: 'Headliner do Glastonbury 2027',
    description: 'Billie Eilish é anunciada como uma das headliners do festival.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2026-11-23',
    title: 'Festivais de 2027: Roskilde e BST Hyde Park',
    description: 'Billie Eilish é anunciada como headliner do Roskilde Festival e do BST Hyde Park.',
    eraId: 'hit-me-hard-and-soft',
  },
  {
    date: '2026-12-08',
    title: 'A Look Back at 10 Years of Billie Eilish',
    description: 'Décimo ano da série Time Capsule, da Vanity Fair, lançado com Joe Sabia.',
    eraId: 'hit-me-hard-and-soft',
    filmSlug: 'vanity-fair-same-interview-tenth-year',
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
