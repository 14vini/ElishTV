export interface EraCover {
  src: string;
  alt: string;
}

/**
 * Capas oficiais originais de cada era (quadradas, exibidas por inteiro com object-contain).
 * Os arquivos ficam em /public/images/covers/.
 */
export const eraCoverById: Record<string, EraCover> = {
  'hit-me-hard-and-soft': {
    src: '/images/covers/era-hit-me-hard-and-soft.jpg',
    alt: 'Capa oficial de HIT ME HARD AND SOFT',
  },
  'happier-than-ever': {
    src: '/images/covers/era-happier-than-ever.jpg',
    alt: 'Capa oficial de Happier Than Ever',
  },
  'when-we-all-fall-asleep': {
    src: '/images/covers/era-when-we-all-fall-asleep.jpg',
    alt: 'Capa oficial de WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?',
  },
  'dont-smile-at-me': {
    src: '/images/covers/era-dont-smile-at-me.jpg',
    alt: "Capa oficial de don't smile at me",
  },
};
