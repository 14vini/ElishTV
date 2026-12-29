export type EraBrandId =
  | 'dont-smile-at-me'
  | 'when-we-all-fall-asleep'
  | 'happier-than-ever'
  | 'hit-me-hard-and-soft';

/**
 * Tipografia de título inspirada na identidade de cada era/álbum.
 * As classes CSS `.era-font-*` e `.era-title` ficam em globals.css e usam as
 * variáveis de fonte carregadas em layout.tsx:
 *   --font-era-dsm, --font-era-wwafa, --font-era-hte, --font-era-hmhas
 */
export const eraFontClass: Record<EraBrandId, string> = {
  'dont-smile-at-me': 'era-font-dont-smile-at-me',
  'when-we-all-fall-asleep': 'era-font-when-we-all-fall-asleep',
  'happier-than-ever': 'era-font-happier-than-ever',
  'hit-me-hard-and-soft': 'era-font-hit-me-hard-and-soft',
};

export function getEraFontClass(eraId?: string): string {
  return eraId && eraId in eraFontClass ? eraFontClass[eraId as EraBrandId] : '';
}

/** Classe pronta para títulos de era/álbum: fonte característica + cor derivada do acento da era. */
export function getEraTitleClass(eraId?: string): string {
  const font = getEraFontClass(eraId);
  return font ? `era-title ${font}` : 'era-title';
}
