import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import MediaCard from '@/shared/ui/MediaCard';
import SearchField from '@/shared/ui/SearchField';
import SectionHeader from '@/shared/ui/SectionHeader';
import { browseCategories, searchCatalog } from '@/lib/catalog';
import { cn } from '@/lib/utils';

const chipClass =
  'shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-md whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = '', category } = await searchParams;
  const hasFilter = q.trim().length > 0 || Boolean(category);
  const results = searchCatalog(q, category);
  const activeCategory = browseCategories.find((item) => item.slug === category);
  const chipHref = (slug?: string) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (slug) params.set('category', slug);
    const qs = params.toString();
    return qs ? `/search?${qs}` : '/search';
  };

  return (
    <AppShell active="search">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg px-gutter-md py-gutter-lg sm:px-page-margin">
        <section className="flex max-w-2xl flex-col gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-display-md text-on-surface">Buscar</h1>
            <p className="max-w-prose font-body text-body-lg text-on-surface-variant">
              Encontre filmes, clipes, sessões ao vivo, entrevistas e documentários.
            </p>
          </div>
          <SearchField initialQuery={q} category={category} />
          <nav
            aria-label="Filtrar por categoria"
            className="no-scrollbar -mx-1 flex w-full flex-nowrap items-center gap-1 overflow-x-auto px-1 py-1"
          >
            <Link
              href={chipHref()}
              aria-current={!category ? 'page' : undefined}
              className={cn(
                chipClass,
                'border',
                !category
                  ? 'border-transparent bg-inverse-surface text-inverse-on-surface'
                  : 'border-outline-variant/25 text-on-surface-variant hover:text-on-surface',
              )}
            >
              Todos
            </Link>
            {browseCategories.map((item) => {
              const isActive = item.slug === category;
              return (
                <Link
                  key={item.slug}
                  href={chipHref(item.slug)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    chipClass,
                    'border',
                    isActive
                      ? 'border-transparent bg-inverse-surface text-inverse-on-surface'
                      : 'border-outline-variant/25 text-on-surface-variant hover:text-on-surface',
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </section>

        {hasFilter ? (
          <section className="flex flex-col gap-gutter-sm">
            <SectionHeader
              title={activeCategory ? activeCategory.title : 'Resultados'}
              aside={`${results.length} ${results.length === 1 ? 'título' : 'títulos'}`}
            />
            {results.length > 0 ? (
              <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 sm:gap-gutter-md lg:grid-cols-4">
                {results.map((film) => (
                  <MediaCard key={film.slug} film={film} className="h-full" />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nenhum título encontrado"
                description="Tente outro título, ano ou era — ou explore as categorias abaixo."
              />
            )}
          </section>
        ) : null}

        <section className="flex flex-col gap-gutter-sm">
          <SectionHeader title="Explorar categorias" />
          <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 sm:gap-gutter-md lg:grid-cols-4">
            {browseCategories.map((item) => (
              <Link
                key={item.slug}
                href={`/search?category=${item.slug}`}
                className="group flex flex-col gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                  />
                  <div className="atv-sheen pointer-events-none absolute inset-0" />
                </div>
                <header className="flex flex-col gap-0.5 px-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                  <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                    {item.subtitle}
                  </p>
                </header>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
