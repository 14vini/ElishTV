import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import SectionHeader from '@/shared/ui/SectionHeader';
import { news } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Notícias — Eilish TV+',
  description: 'Notícias recentes de Billie Eilish conferidas em fontes públicas (2024–2026).',
};

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!month) return String(year);
  if (!day) return `${MONTHS[month - 1]} ${year}`;
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

export default function NewsPage() {
  const items = [...news].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <AppShell active="news">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-md text-on-surface">Notícias</h1>
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Notícias recentes de Billie Eilish, conferidas em fontes públicas e atualizadas até dezembro de 2026.
          </p>
        </section>

        <section aria-label="Notícias" className="flex flex-col gap-gutter-md">
          <SectionHeader title="Últimas notícias" aside={`${items.length} matérias`} />
          <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <a
                key={`${item.date}-${item.title}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {formatDate(item.date)}
                  </span>
                  <ArrowUpRight className="size-4 text-on-surface-variant transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <h2 className="font-title text-title-md text-balance text-on-surface">{item.title}</h2>
                <p className="mt-auto font-label text-label-md text-on-surface-variant">{item.outlet}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
