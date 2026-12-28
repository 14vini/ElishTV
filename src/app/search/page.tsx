import Link from 'next/link';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import MediaCard from '@/shared/ui/MediaCard';
import SearchField from '@/shared/ui/SearchField';
import SectionHeader from '@/shared/ui/SectionHeader';
import { browseCategories, searchCatalog } from '@/lib/catalog';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = '', category } = await searchParams;
  const hasFilter = q.trim().length > 0 || Boolean(category);
  const results = searchCatalog(q, category);
  const activeCategory = browseCategories.find((item) => item.slug === category);

  return (
    <AppShell active="search">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md py-gutter-xl sm:px-page-margin">
        <section className="flex max-w-2xl flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-md text-on-surface">Search</h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Find concert films, music videos, live sessions, and documentaries.
            </p>
          </div>
          <SearchField initialQuery={q} category={category} />
        </section>

        {hasFilter ? (
          <section className="flex flex-col gap-gutter-md">
            <SectionHeader
              title={activeCategory ? activeCategory.title : 'Results'}
              aside={`${results.length} ${results.length === 1 ? 'title' : 'titles'}`}
            />
            {results.length > 0 ? (
              <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
                {results.map((film) => (
                  <MediaCard key={film.slug} film={film} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No titles found"
                description="Try another title, year, or era — or browse the categories below."
              />
            )}
          </section>
        ) : null}

        <section className="flex flex-col gap-gutter-md">
          <SectionHeader title="Browse Categories" />
          <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
            {browseCategories.map((item) => (
              <Link
                key={item.slug}
                href={`/search?category=${item.slug}`}
                className="group flex flex-col gap-gutter-sm rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant/25 bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                  />
                  <div className="atv-sheen pointer-events-none absolute inset-0" />
                </div>
                <header className="flex flex-col gap-gutter-xs px-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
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
