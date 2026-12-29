import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import Reveal from '@/shared/ui/Reveal';
import SectionHeader from '@/shared/ui/SectionHeader';
import { formatDatePt, formatIsoDateTime } from '@/lib/format';
import { getNews, newsLanguages, type NewsLanguage } from '@/lib/server/news';
import { socialAccounts, socialNote } from '@/lib/server/social';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Notícias — Eilish TV+',
  description: 'Feed de notícias de Billie Eilish em tempo real (Google News RSS) com filtro de idioma.',
};

const chipClass =
  'rounded-full px-gutter-md py-gutter-sm font-label text-label-lg whitespace-nowrap transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

function normalizeLang(value: string | undefined): NewsLanguage {
  return value === 'en' || value === 'es' ? value : 'pt';
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang: rawLang } = await searchParams;
  const language = normalizeLang(rawLang);
  const data = await getNews(language);
  const currentLabel = newsLanguages.find((item) => item.code === language)?.label ?? 'Português';

  return (
    <AppShell active="news">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex flex-col gap-gutter-sm">
          <h1 className="font-display text-display-md text-on-surface">Notícias</h1>
          <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
            Feed de notícias de Billie Eilish em tempo real, com filtro de idioma. Fonte:{' '}
            {data.source === 'newsapi'
              ? 'NewsAPI'
              : data.source === 'google-news'
                ? 'Google News RSS'
                : 'arquivo local'}
            .
          </p>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <nav
              aria-label="Filtrar notícias por idioma"
              className="flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-outline-variant/25 p-1"
            >
              {newsLanguages.map((item) => {
                const active = item.code === language;
                return (
                  <Link
                    key={item.code}
                    href={`/news?lang=${item.code}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      chipClass,
                      active
                        ? 'bg-inverse-surface text-inverse-on-surface'
                        : 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            {data.source !== 'fallback' ? (
              <span className="font-label text-label-sm text-on-surface-variant">
                {currentLabel} · atualizado em {formatIsoDateTime(data.fetchedAt)}
                {data.stale ? ' (cache)' : ''}
              </span>
            ) : null}
          </div>

          {data.message ? (
            <p className="rounded-lg border border-outline-variant/25 bg-surface-container px-gutter-md py-gutter-sm font-label text-label-md text-on-surface">
              {data.message}
            </p>
          ) : null}
        </section>

        <section aria-label="Notícias" className="flex flex-col gap-gutter-md">
          <Reveal>
            <SectionHeader title="Últimas notícias" aside={`${data.articles.length} matérias`} />
          </Reveal>
          {data.articles.length > 0 ? (
            <div key={language} className="atv-soft-enter grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
              {data.articles.map((item, index) => (
                <Reveal key={item.id} delay={(index % 3) * 60}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="atv-lift group flex h-full flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                        {formatDatePt(item.date)}
                      </span>
                      <ArrowUpRight
                        className="size-4 text-on-surface-variant transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                    <h2 className="font-title text-title-md text-balance text-on-surface">{item.title}</h2>
                    <p className="mt-auto font-label text-label-md text-on-surface-variant">{item.outlet}</p>
                  </a>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-lg font-body text-body-md text-on-surface-variant">
              Nenhuma notícia encontrada neste idioma agora.
            </p>
          )}
        </section>

        <section id="redes" aria-label="Redes e postagens oficiais" className="flex flex-col gap-gutter-md scroll-mt-24">
          <Reveal>
            <SectionHeader title="Redes e postagens oficiais" aside={`${socialAccounts.length} perfis`} />
          </Reveal>
          <p className="max-w-prose font-body text-body-md text-on-surface-variant">{socialNote}</p>
          <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
            {socialAccounts.map((account, index) => (
              <Reveal key={account.network} delay={(index % 3) * 60}>
                <a
                  href={account.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="atv-lift group flex h-full items-start justify-between gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-on-surface">{account.network}</span>
                    <span className="font-label text-label-md text-on-surface-variant">{account.handle}</span>
                    <span className="font-body text-body-md text-on-surface-variant">{account.description}</span>
                  </span>
                  <ExternalLink
                    className="size-4 shrink-0 text-on-surface-variant transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
