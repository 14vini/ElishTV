/**
 * Progresso real de reprodução salvo no navegador (localStorage).
 * O player grava a fração assistida por filme; a home lê para montar o
 * "Continuar assistindo" com tempo restante e retomada de onde parou.
 */
export const WATCH_PROGRESS_KEY = 'eilish-tv:watch-progress';
export const WATCH_PROGRESS_EVENT = 'eilish:watch-progress';

const MAX_ENTRIES = 24;
const MAX_ACTIVE = 10;
const MIN_PROGRESS = 0.01;
const COMPLETED_PROGRESS = 0.97;

export interface ContinueEntry {
  slug: string;
  title: string;
  type: string;
  year: number;
  duration: string;
  eraId?: string;
  imageAlt: string;
  artworkSrc: string;
  artworkFallbackSrc?: string;
  artworkFinalSrc?: string;
  progress: number;
  remaining?: string;
  updatedAt?: number;
}

export type WatchProgressMeta = Omit<ContinueEntry, 'progress' | 'remaining' | 'updatedAt'>;

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function sanitize(raw: unknown): ContinueEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<ContinueEntry>;
  if (typeof item.slug !== 'string' || !item.slug) return null;
  if (typeof item.title !== 'string' || !item.title) return null;
  const progress = clamp(typeof item.progress === 'number' ? item.progress : 0);
  if (progress < MIN_PROGRESS) return null;
  return {
    slug: item.slug,
    title: item.title,
    type: typeof item.type === 'string' ? item.type : '',
    year: typeof item.year === 'number' ? item.year : 0,
    duration: typeof item.duration === 'string' ? item.duration : '',
    eraId: typeof item.eraId === 'string' ? item.eraId : undefined,
    imageAlt: typeof item.imageAlt === 'string' ? item.imageAlt : item.title,
    artworkSrc: typeof item.artworkSrc === 'string' ? item.artworkSrc : '/images/real-billie.jpg',
    artworkFallbackSrc:
      typeof item.artworkFallbackSrc === 'string' ? item.artworkFallbackSrc : undefined,
    artworkFinalSrc:
      typeof item.artworkFinalSrc === 'string' ? item.artworkFinalSrc : undefined,
    progress,
    remaining: typeof item.remaining === 'string' ? item.remaining : undefined,
    updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : 0,
  };
}

/** Lê o histórico salvo (inclui concluídos com progresso 1 para não reaparecerem). */
export function readWatchProgress(): ContinueEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(WATCH_PROGRESS_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitize)
      .filter((entry): entry is ContinueEntry => entry !== null)
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      .slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

/** Itens realmente em andamento (progresso entre 1% e 97%). */
export function readActiveWatchProgress(): ContinueEntry[] {
  return readWatchProgress()
    .filter((entry) => entry.progress < COMPLETED_PROGRESS)
    .slice(0, MAX_ACTIVE);
}

export function findWatchProgress(slug: string): ContinueEntry | null {
  return readWatchProgress().find((entry) => entry.slug === slug) ?? null;
}

function writeWatchProgress(entries: ContinueEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WATCH_PROGRESS_KEY,
      JSON.stringify(entries.slice(0, MAX_ENTRIES)),
    );
  } catch {
    // localStorage indisponível (modo privado/cheio): ignora silenciosamente.
  }
  window.dispatchEvent(new Event(WATCH_PROGRESS_EVENT));
}

/** Salva a fração assistida de um filme. Ao passar de 97% marca como concluído. */
export function saveWatchProgress(meta: WatchProgressMeta, fraction: number) {
  if (typeof window === 'undefined') return;
  const progress = clamp(fraction);
  if (progress < MIN_PROGRESS) return;

  const current = readWatchProgress();
  const rest = current.filter((entry) => entry.slug !== meta.slug);
  const entry: ContinueEntry = {
    ...meta,
    progress: progress >= COMPLETED_PROGRESS ? 1 : Math.round(progress * 1000) / 1000,
    updatedAt: Date.now(),
  };
  writeWatchProgress([entry, ...rest].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)));
}

export function clearWatchProgress(slug?: string) {
  if (typeof window === 'undefined') return;
  if (!slug) {
    writeWatchProgress([]);
    return;
  }
  writeWatchProgress(readWatchProgress().filter((entry) => entry.slug !== slug));
}

/** Converte a duração ("1h 45m", "5m 24s") em minutos totais. */
function parseDurationMinutes(duration: string): number {
  const hours = /(\d+)\s*h/i.exec(duration)?.[1];
  const minutes = /(\d+)\s*m/i.exec(duration)?.[1];
  const seconds = /(\d+)\s*s/i.exec(duration)?.[1];
  const total =
    (hours ? Number(hours) * 60 : 0) +
    (minutes ? Number(minutes) : 0) +
    (seconds ? Number(seconds) / 60 : 0);
  return Number.isFinite(total) ? total : 0;
}

/**
 * Texto de tempo restante em português: "Faltam 21 min".
 * Calcula a partir da duração real e do progresso; usa o texto do catálogo como fallback.
 */
export function formatRemainingLabel(
  duration: string,
  progress: number,
  fallback?: string,
): string {
  const totalMinutes = parseDurationMinutes(duration);
  if (totalMinutes > 0) {
    const remaining = Math.max(1, Math.round(totalMinutes * (1 - clamp(progress))));
    if (remaining >= 60) {
      const hours = Math.floor(remaining / 60);
      const mins = remaining % 60;
      return mins > 0 ? `Faltam ${hours} h ${mins} min` : `Faltam ${hours} h`;
    }
    return `Faltam ${remaining} min`;
  }
  const fromFallback = fallback ? /(\d+)\s*m/i.exec(fallback)?.[1] : undefined;
  if (fromFallback) return `Faltam ${fromFallback} min`;
  return 'Continuar';
}
