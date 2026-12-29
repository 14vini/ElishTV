// Server-only: official social accounts + aggregated "posts" (YouTube uploads + news).
// Ready to be replaced by direct Instagram/TikTok/X integrations later.
import { getNews, type NewsArticle } from './news';
import { getOfficialVideos, type HubVideo } from './youtube';

export interface SocialAccount {
  network: string;
  handle: string;
  url: string;
  description: string;
}

export interface SocialPost {
  id: string;
  network: 'youtube' | 'news';
  kind: 'video' | 'article';
  author: string;
  text: string;
  url: string;
  publishedAt?: string;
  thumbnail?: string;
}

export interface SocialFeedResult {
  accounts: SocialAccount[];
  posts: SocialPost[];
  generatedAt: string;
  note: string;
}

export const socialAccounts: SocialAccount[] = [
  {
    network: 'YouTube',
    handle: '@BillieEilish',
    url: 'https://www.youtube.com/@BillieEilish',
    description: 'Canal oficial: clipes, performances, entrevistas e Shorts.',
  },
  {
    network: 'Instagram',
    handle: '@billieeilish',
    url: 'https://www.instagram.com/billieeilish/',
    description: 'Fotos, bastidores e anúncios.',
  },
  {
    network: 'TikTok',
    handle: '@billieeilish',
    url: 'https://www.tiktok.com/@billieeilish',
    description: 'Vídeos curtos e trendes.',
  },
  {
    network: 'X',
    handle: '@billieeilish',
    url: 'https://x.com/billieeilish',
    description: 'Atualizações rápidas e conversas.',
  },
  {
    network: 'Facebook',
    handle: 'billieeilish',
    url: 'https://www.facebook.com/billieeilish',
    description: 'Página oficial.',
  },
  {
    network: 'Spotify',
    handle: 'Billie Eilish',
    url: 'https://open.spotify.com/artist/6qqNVTkY8uBg9cP3Jd7DAH',
    description: 'Discografia completa para ouvir.',
  },
];

export const socialNote =
  'Publicações nativas de Instagram, TikTok e X ainda não têm integração direta; esta seção já está preparada para recebê-las e agrega uploads oficiais do YouTube e notícias.';

export function buildSocialFeed(videos: HubVideo[], articles: NewsArticle[]): SocialFeedResult {
  const youtubePosts: SocialPost[] = videos.slice(0, 6).map((video) => ({
    id: `yt-${video.id}`,
    network: 'youtube',
    kind: 'video',
    author: video.channelTitle ?? 'Billie Eilish',
    text: video.title,
    url: `/videos?v=${video.id}`,
    publishedAt: video.publishedAt,
    thumbnail: video.thumbnail,
  }));

  const newsPosts: SocialPost[] = articles.slice(0, 5).map((article) => ({
    id: `news-${article.id}`,
    network: 'news',
    kind: 'article',
    author: article.outlet,
    text: article.title,
    url: article.url,
    publishedAt: article.publishedAt,
  }));

  const posts = [...youtubePosts, ...newsPosts]
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
    .slice(0, 8);

  return {
    accounts: socialAccounts,
    posts,
    generatedAt: new Date().toISOString(),
    note: socialNote,
  };
}

export async function getSocialFeed(): Promise<SocialFeedResult> {
  const [videos, news] = await Promise.all([
    getOfficialVideos().catch(() => null),
    getNews('pt').catch(() => null),
  ]);
  return buildSocialFeed(videos?.videos ?? [], news?.articles ?? []);
}
