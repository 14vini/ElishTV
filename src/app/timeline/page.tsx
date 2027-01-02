import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import { getEraAccent, getFilm, timeline } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!month) return String(year);
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

const linkClass =
  'inline-flex min-h-9 items-center gap-1 rounded-full border border-outline-variant/25 bg-surface-container px-3 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export default function TimelinePage() {
  const events = [...timeline].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <AppShell active="timeline">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md py-gutter-lg sm:px-page-margin">
        <section className="flex flex-col gap-1">
          <h1 className="font-display text-display-md text-on-surface">Linha do tempo</h1>
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Da estreia no EP aos filmes e turnês, com fontes conferidas.
          </p>
        </section>

        <ol aria-label="Eventos" className="relative flex max-w-3xl flex-col gap-gutter-lg pl-7">
          <span
            className="absolute top-2 bottom-2 left-[9px] w-0.5 bg-outline-variant/40"
            aria-hidden="true"
          />
          {events.map((event) => {
            const accent = getEraAccent(event.eraId ?? getFilm(event.filmSlug ?? '')?.eraId);
            return (
              <li key={`${event.date}-${event.title}`} className="relative flex flex-col gap-1">
                <span
                  className="absolute top-1 -left-[25px] size-3 rounded-full ring-4 ring-background"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                <time dateTime={event.date} className="font-label text-label-sm text-on-surface-variant tabular-nums">
                  {formatDate(event.date)}
                </time>
                <h2 className="font-title text-title-lg text-on-surface">{event.title}</h2>
                <p className="font-body text-body-md text-on-surface-variant">{event.description}</p>
                {event.filmSlug || event.eraId || event.tourSlug ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {event.filmSlug ? (
                      <Link href={`/films/${event.filmSlug}#player`} className={linkClass}>
                        Assistir
                      </Link>
                    ) : null}
                    {event.tourSlug ? (
                      <Link href={`/tours/${event.tourSlug}`} className={linkClass}>
                        Ver turnê
                      </Link>
                    ) : null}
                    {event.eraId ? (
                      <Link href={`/eras?era=${event.eraId}`} className={linkClass}>
                        Ver era
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </AppShell>
  );
}
