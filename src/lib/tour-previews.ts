export interface TourPreviewSource {
  youtubeId: string;
  label: string;
  official: boolean;
  channel: string;
}

/**
 * Vídeo de introdução/prévia de cada turnê (autoplay mudo, em loop, nos cards e no hero).
 * IDs conferidos pelo título/canal no YouTube e oEmbed 200 (incorporável).
 */
export const tourPreviewBySlug: Record<string, TourPreviewSource> = {
  'dont-smile-at-me-tour': {
    youtubeId: 'p8J-SX_5gcs',
    label: "don't smile at me",
    official: true,
    channel: 'Billie Eilish',
  },
  'wheres-my-mind-tour': {
    youtubeId: '6EZWBhA-Zgo',
    label: "Where's My Mind Tour",
    official: true,
    channel: 'Billie Eilish',
  },
  '1-by-1-tour': {
    youtubeId: 'w5THNKAV5tc',
    label: '1 by 1 Tour',
    official: true,
    channel: 'Billie Eilish',
  },
  'when-we-all-fall-asleep-tour': {
    youtubeId: 'EbeR40g9mrY',
    label: 'Intro — When We All Fall Asleep World Tour',
    official: false,
    channel: 'DARK_BELYASH',
  },
  'where-do-we-go-world-tour': {
    youtubeId: '4Kv_Gkz4wPc',
    label: 'WHERE DO WE GO? WORLD TOUR',
    official: true,
    channel: 'Billie Eilish',
  },
  'happier-than-ever-world-tour': {
    youtubeId: 'OTcrNv5ePMw',
    label: 'Tour Intro — Happier Than Ever Tour Version',
    official: false,
    channel: 'divinectrl',
  },
  'hit-me-hard-and-soft-tour': {
    youtubeId: 'MUmBAa6tODo',
    label: 'INTRO (HIT ME HARD AND SOFT TOUR)',
    official: true,
    channel: 'Billie Eilish',
  },
};

export function getTourPreview(slug: string): TourPreviewSource | undefined {
  return tourPreviewBySlug[slug];
}

export function tourPreviewThumbnail(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}
