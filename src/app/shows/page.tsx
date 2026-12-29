import type { Metadata } from 'next';
import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import Reveal from '@/shared/ui/Reveal';
import ShowsArchive from './ShowsArchive';
import { tours } from '@/lib/catalog';
import { getShows } from '@/lib/server/shows';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Turnês & Shows — Eilish TV+',
  description: 'Arquivo cronológico de todas as turnês e shows de Billie Eilish, por ano e por cidade.',
};

export default async function ShowsPage() {
  const data = await getShows();
  const years = new Set(data.shows.map((show) => show.year));

  return (
    <AppShell active="shows">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-sm">
          <h1 className="font-display text-display-md text-on-surface">Turnês &amp; Shows</h1>
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Arquivo cronológico de {data.shows.length} shows e turnês, agrupados por ano e por cidade.
            Clique em uma cidade para ver o setlist e assistir a vídeos do show.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="rounded-full border border-outline-variant/25 bg-surface-container px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant tabular-nums">
              {years.size} anos cobertos
            </span>
            <span className="rounded-full border border-outline-variant/25 bg-surface-container px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">
              {data.source === 'setlistfm' ? 'Setlist.fm conectado' : 'Fonte: arquivo local'}
            </span>
            {data.ticketmasterConfigured ? (
              <span className="rounded-full border border-outline-variant/25 bg-surface-container px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">
                Ticketmaster conectado
              </span>
            ) : null}
            {data.source === 'setlistfm' ? (
              <span className="font-label text-label-sm text-on-surface-variant">
                Atualizado em {new Date(data.fetchedAt).toLocaleString('pt-BR')}
                {data.stale ? ' (cache)' : ''}
              </span>
            ) : null}
          </div>

          {data.message ? (
            <div className="flex flex-col gap-1 rounded-lg border border-outline-variant/25 bg-surface-container px-gutter-md py-gutter-sm">
              <p className="font-label text-label-md text-on-surface">{data.message}</p>
              {data.source !== 'setlistfm' ? (
                <p className="font-label text-label-sm text-on-surface-variant">
                  Preencha{' '}
                  <code className="rounded bg-surface-container-highest px-1">SETLISTFM_API_KEY</code> (e
                  opcionalmente{' '}
                  <code className="rounded bg-surface-container-highest px-1">TICKETMASTER_API_KEY</code>)
                  no <code className="rounded bg-surface-container-highest px-1">.env</code> para carregar
                  todos os shows com setlists reais. A rota{' '}
                  <Link href="/api/shows" className="underline">
                    /api/shows
                  </Link>{' '}
                  expõe o arquivo em JSON.
                </p>
              ) : null}
            </div>
          ) : null}
        </section>

        <Reveal>
          <section aria-label="Guias de turnê" className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">Guias das turnês</h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {tours.map((tour) => (
                <Link
                  key={tour.slug}
                  href={`/tours/${tour.slug}`}
                  className="inline-flex min-h-11 items-center gap-gutter-xs rounded-full border border-outline-variant/25 bg-surface-container px-gutter-md font-label text-label-lg text-on-surface transition-[color,background-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-container-high active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {tour.title}
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">{tour.years}</span>
                </Link>
              ))}
            </div>
          </section>
        </Reveal>

        <section aria-label="Arquivo cronológico de shows" className="flex flex-col gap-gutter-md">
          <Reveal>
            <h2 className="font-headline text-headline-md text-on-surface">Arquivo cronológico</h2>
          </Reveal>
          <ShowsArchive shows={data.shows} />
        </section>
      </div>
    </AppShell>
  );
}
