const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/** Formats YYYY, YYYY-MM or YYYY-MM-DD without timezone drift. */
export function formatDatePt(iso: string | undefined, style: 'short' | 'long' = 'short'): string {
  if (!iso) return '';
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  if (!year) return iso;
  if (!month) return String(year);
  if (!day) return `${MONTHS_SHORT[month - 1] ?? ''} ${year}`.trim();
  if (style === 'long') {
    return `${day} de ${MONTHS_LONG[month - 1] ?? ''} de ${year}`;
  }
  return `${String(day).padStart(2, '0')} ${MONTHS_SHORT[month - 1] ?? ''} ${year}`;
}

export function formatIsoDateTime(iso: string | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '';
  return formatDatePt(date.toISOString().slice(0, 10));
}
