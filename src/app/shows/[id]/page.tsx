import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, ExternalLink, MapPin, Music2 } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import ShowMedia from './ShowMedia';
import { formatDatePt } from '@/lib/format';
import { getShowById, type ShowSource } from '@/lib/server/shows';

export const dynamic = 'force-dynamic';

const SOURCE_LABEL: Record<ShowSource, string> = {
  setlistfm: 'Setlist.fm',
  ticketmaster: 'Ticketmaster',
  local: 'Arquivo local',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const show = await getShowById(id);
  return {
    title: show ? `${show.city} ${show.year} — Turnês & Shows — Eilish TV+` : 'Eilish TV+',
  };
}

export default async function ShowPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const show = await getShowById(id);
  if (!show) notFound();

  const setlistSearchUrl = `https://www.setlist.fm/search?query=${encodeURIComponent(
    `Billie Eilish ${show.city} ${show.year}`,
  )}`;
  const externalLabel =
    show.source === 'ticketmaster' ? 'Ver ingressos / evento' : 'Ver no Setlist.fm';

  return (
    <AppShell active="shows">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-sm">
          <Link
            href="/shows"
            className="inline-flex w-fit items-center gap-gutter-xs rounded-sm font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Voltar para Turnês &amp; Shows
          </Link>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant/25 bg-surface-container px-gutter-sm py-1 font-label text-label-md text-on-surface-variant tabular-nums">
              <CalendarDays className="size-4" aria-hidden="true" />
              {formatDatePt(show.date, 'long')}
            </span>
            <span className="rounded-full bg-surface-container-highest px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">
              {show.upcoming ? 'Em breve' : SOURCE_LABEL[show.source]}
            </span>
            {show.upcoming ? (
              <span className="rounded-full bg-accent/15 px-gutter-sm py-1 font-label text-label-sm text-accent">
                {show.tour}
              </span>
            ) : null}
          </div>

          <h1 className="font-display text-display-md text-balance text-on-surface">
            {show.city}
            {show.country ? `, ${show.country}` : ''}
          </h1>

          <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-lg text-on-surface-variant">
            {show.venue ? (
              <span className="inline-flex items-center gap-gutter-xs">
                <MapPin className="size-4" aria-hidden="true" />
                {show.venue}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-gutter-xs">
              <Music2 className="size-4" aria-hidden="true" />
              {show.tour}
            </span>
          </div>

          {show.note ? (
            <p className="max-w-prose font-body text-body-lg text-on-surface-variant">{show.note}</p>
          ) : null}

          {show.url ? (
            <a
              href={show.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-fit items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {externalLabel}
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </section>

        <div className="grid gap-gutter-xl lg:grid-cols-[minmax(0,1fr)_340px]">
          <ShowMedia city={show.city} year={show.year} setlist={show.setlist} upcoming={show.upcoming} />

          <aside
            aria-label="Setlist do show"
            className="flex h-fit flex-col gap-gutter-md rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md lg:sticky lg:top-24"
          >
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">Setlist</h2>
              <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                {show.setlist.length > 0 ? `${show.setlist.length} músicas` : 'sem dados'}
              </span>
            </div>

            {show.setlist.length > 0 ? (
              <ol className="flex flex-col gap-1">
                {show.setlist.map((song, index) => (
                  <li
                    key={`${song}-${index}`}
                    className="flex items-baseline gap-gutter-sm rounded-md px-2 py-1.5 font-body text-body-md text-on-surface odd:bg-surface-container-high/60"
                  >
                    <span className="w-6 shrink-0 text-right font-label text-label-sm text-on-surface-variant tabular-nums">
                      {index + 1}
                    </span>
                    <span>{song}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-on-surface-variant">
                  O setlist deste show ainda não foi carregado. Isso acontece quando o Setlist.fm não está
                  conectado ou o show não tem setlist cadastrado.
                </p>
                <a
                  href={setlistSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-fit items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Procurar setlist no Setlist.fm
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              </div>
            )}

            {show.source === 'local' ? (
              <p className="font-label text-label-sm text-on-surface-variant">
                Show do arquivo local (dados conferidos). Configure SETLISTFM_API_KEY para puxar o setlist
                real automaticamente.
              </p>
            ) : null}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
