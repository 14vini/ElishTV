import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import AppShell from '@/shared/ui/AppShell';
import ContentRow from '@/shared/ui/ContentRow';
import ContinueWatchingThumb from '@/shared/ui/ContinueWatchingThumb';
import HeroCarousel from '@/shared/ui/HeroCarousel';
import MediaCard from '@/shared/ui/MediaCard';
import Reveal from '@/shared/ui/Reveal';
import SectionHeader from '@/shared/ui/SectionHeader';
import TourPreviewCard from '@/shared/ui/TourPreviewCard';
import VideoTile from '@/shared/ui/VideoTile';
import {
  eras,
  films,
  getContinueWatching,
  getEraAccent,
  getFilm,
  getMusicVideos,
  getTopFilms,
  tours as tourList,
  type Film,
} from '@/lib/catalog';
import { eraCoverById } from '@/lib/era-covers';
import { getEraTitleClass } from '@/lib/era-brand';
import { formatDatePt } from '@/lib/format';
import { getNews } from '@/lib/server/news';
import { buildSocialFeed } from '@/lib/server/social';
import { getOfficialVideos } from '@/lib/server/youtube';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [officialVideosData, newsData] = await Promise.all([getOfficialVideos(), getNews('pt')]);
  const officialVideos = officialVideosData.videos;
  const newsArticles = newsData.articles.slice(0, 4);
  const social = buildSocialFeed(officialVideos, newsData.articles);
  const socialPosts = [
    ...social.posts.filter((post) => post.network === 'youtube').slice(0, 2),
    ...social.posts.filter((post) => post.network === 'news').slice(0, 2),
  ];

  const heroSlides: Film[] = [];
  for (const film of [getFilm('hit-me-hard-and-soft-the-tour'), ...getTopFilms()]) {
    if (!film || heroSlides.some((slide) => slide.slug === film.slug)) {
      continue;
    }
    heroSlides.push(film);
    if (heroSlides.length === 5) {
      break;
    }
  }

  const continuing = getContinueWatching();
  const top = getTopFilms().slice(0, 10);
  const videos = getMusicVideos();
  const interviews = films.filter((film) => film.type === 'Interview');
  const liveAndSpecials = films
    .filter((film) =>
      ['Live Session', 'Awards Performance', 'Behind the Scenes', 'Trailer'].includes(film.type),
    )
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));

  return (
    <AppShell active="home" overHero accent={getEraAccent(heroSlides[0]?.eraId)}>
      <HeroCarousel slides={heroSlides} />

      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-section px-gutter-md pb-section sm:px-page-margin">
        <ContentRow title="Continuar assistindo">
          {continuing.map((film) => (
            <ContinueWatchingThumb key={film.slug} film={film} />
          ))}
        </ContentRow>

        <ContentRow title="Turnês em vídeo" href="/tours">
          {tourList.map((tour) => (
            <TourPreviewCard key={tour.slug} tour={tour} autoPreviewOnTouch className="w-full" />
          ))}
        </ContentRow>

        <ContentRow title="Videoclipes" href="/videos?tab=clipes">
          {videos.map((film) => (
            <MediaCard key={film.slug} film={film} />
          ))}
        </ContentRow>

        <ContentRow title="Ao vivo & especiais" href="/search">
          {liveAndSpecials.map((film) => (
            <MediaCard key={film.slug} film={film} />
          ))}
        </ContentRow>

        <ContentRow title="Últimos vídeos oficiais" href="/videos?tab=canal">
          {officialVideos.slice(0, 8).map((video) => (
            <VideoTile key={video.id} video={video} />
          ))}
        </ContentRow>

        <ContentRow title="Top 10 no Eilish TV+">
          {top.map((film, index) => (
            <MediaCard key={film.slug} film={film} rank={index + 1} />
          ))}
        </ContentRow>

        <ContentRow title="Entrevistas" href="/search?category=interviews">
          {interviews.map((film) => (
            <MediaCard key={film.slug} film={film} />
          ))}
        </ContentRow>

        <ContentRow title="Explorar por era" href="/eras">
          {eras.map((era) => {
            const cover = eraCoverById[era.id];
            return (
              <Link
                key={era.id}
                href={`/eras?era=${era.id}`}
                className="group flex flex-col gap-gutter-sm rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div
                  className="atv-card-frame relative aspect-video w-full overflow-hidden rounded-md border border-outline-variant/25"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${era.color} 22%, var(--surface-container))`,
                    backgroundImage: `linear-gradient(160deg, color-mix(in srgb, ${era.color} 26%, transparent) 0%, transparent 68%)`,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-2.5 sm:p-3">
                    {/* Capa oficial sempre por inteiro (quadrada, object-contain), sem corte. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cover?.src ?? era.image}
                      alt={cover?.alt ?? era.imageAlt}
                      loading="lazy"
                      draggable={false}
                      className="block h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.38)]"
                    />
                  </div>
                  <div className="atv-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-gutter-xs px-gutter-xs">
                  <h3
                    className={`line-clamp-2 text-title-md ${getEraTitleClass(era.id)}`}
                    style={{ '--era-accent': era.color } as React.CSSProperties}
                  >
                    {era.title}
                  </h3>
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {era.numeral} · {era.years}
                  </p>
                </div>
              </Link>
            );
          })}
        </ContentRow>

        <section aria-label="Feed de notícias e postagens" className="flex flex-col gap-gutter-md">
          <Reveal>
            <SectionHeader title="Do feed" href="/news" />
          </Reveal>

          <div className="grid gap-gutter-lg lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-gutter-sm">
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <h3 className="font-title text-title-lg text-on-surface">Últimas notícias</h3>
                <Link
                  href="/news"
                  className="group/link inline-flex items-center gap-0.5 rounded-sm font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Ver todas
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              <div className="grid gap-gutter-sm sm:grid-cols-2">
                {newsArticles.map((article, index) => (
                  <Reveal key={article.id} delay={(index % 2) * 70}>
                    <Link
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="atv-lift group flex h-full flex-col gap-1.5 rounded-lg border border-outline-variant/25 bg-surface-container p-gutter-md hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span className="flex items-center justify-between gap-gutter-sm font-label text-label-sm text-on-surface-variant tabular-nums">
                        {formatDatePt(article.date)}
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="line-clamp-2 font-title text-title-md text-balance text-on-surface">
                        {article.title}
                      </span>
                      <span className="mt-auto font-label text-label-sm text-on-surface-variant">
                        {article.outlet}
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>

            <Reveal delay={120} className="flex min-w-0 flex-col gap-gutter-sm">
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <h3 className="font-title text-title-lg text-on-surface">Postagens e atualizações</h3>
                <Link
                  href="/news#redes"
                  className="group/link inline-flex items-center gap-0.5 rounded-sm font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Redes oficiais
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              <ul className="flex flex-col gap-1">
                {socialPosts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={post.url}
                      target={post.kind === 'article' ? '_blank' : undefined}
                      rel={post.kind === 'article' ? 'noopener noreferrer' : undefined}
                      className="flex items-start gap-gutter-sm rounded-md p-2 transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-container-high active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span className="mt-0.5 shrink-0 rounded-sm bg-surface-container-highest px-1.5 py-0.5 font-label text-label-sm text-on-surface-variant">
                        {post.network === 'youtube' ? 'YouTube' : 'Notícia'}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="line-clamp-2 font-label text-label-lg text-on-surface">
                          {post.text}
                        </span>
                        <span className="line-clamp-1 font-label text-label-sm text-on-surface-variant">
                          {post.author}
                          {post.publishedAt
                            ? ` · ${formatDatePt(post.publishedAt.slice(0, 10))}`
                            : ''}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
