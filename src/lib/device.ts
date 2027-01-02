/**
 * Detecta aparelhos de toque (iPhone/iPad/Safari mobile eAndroid/Chrome mobile).
 * Nesses ambientes o Safari/WebKit só inicia mídia do YouTube a partir de um
 * toque direto no iframe, então os players usam os controles nativos.
 */
export function isTouchLikeDevice(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return true;
  } catch {
    // matchMedia indisponível
  }
  const ua = navigator.userAgent || '';
  if (/iP(hone|ad|od)/.test(ua)) return true;
  // iPadOS 13+ em modo desktop informa MacIntel, mas mantém touch.
  if (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints ?? 0) > 1) return true;
  return false;
}
