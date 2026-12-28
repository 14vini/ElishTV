import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import { getEraAccent, getFilm, timeline } from '@/lib/catalog';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!month) return String(year);
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

const linkClass =
  'inline-flex min-h-11 items-center gap-1 rounded-sm font-label text-label-lg text-on-surface transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export default function TimelinePage() {
  const events = [...timeline].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <AppShell active="timeline">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-md text-on-surface">Linha do tempo</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Da estreia no EP aos filmes e turnês, com fontes conferidas.
          </p>
        </section>

        <ol aria-label="Eventos" className="relative flex max-w-3xl flex-col gap-gutter-xl pl-8">
          <span
            className="absolute top-2 bottom-2 left-[10px] w-0.5 bg-outline-variant/40"
            aria-hidden="true"
          />
          {events.map((event) => {
            const accent = getEraAccent(event.eraId ?? getFilm(event.filmSlug ?? '')?.eraId);
            return (
              <li key={`${event.date}-${event.title}`} className="relative flex flex-col gap-gutter-xs">
                <span
                  className="absolute top-1.5 -left-[27px] size-3 rounded-full ring-4 ring-background"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                <time dateTime={event.date} className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {formatDate(event.date)}
                </time>
                <h2 className="font-title text-title-md text-on-surface">{event.title}</h2>
                <p className="font-body text-body-md text-on-surface-variant">{event.description}</p>
                {event.filmSlug || event.eraId || event.tourSlug ? (
                  <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                    {event.filmSlug ? (
                      <Link href={`/watch/${event.filmSlug}`} className={linkClass}>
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
