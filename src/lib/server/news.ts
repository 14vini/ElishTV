// Server-only: live news feed via Google News RSS (keyless) or NewsAPI (optional).
import { createHash } from 'node:crypto';
import { news as localNews } from '@/lib/catalog';
import { getCached } from './cache';

export type NewsLanguage = 'pt' | 'en' | 'es';

export interface NewsArticle {
  id: string;
  title: string;
  outlet: string;
  url: string;
  publishedAt: string;
  date: string;
  language: NewsLanguage;
}

export interface NewsResult {
  articles: NewsArticle[];
  source: 'google-news' | 'newsapi' | 'fallback';
  language: NewsLanguage;
  fetchedAt: string;
  stale?: boolean;
  message?: string;
}

export const newsLanguages: { code: NewsLanguage; label: string; short: string }[] = [
  { code: 'pt', label: 'Português', short: 'PT' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'es', label: 'Español', short: 'ES' },
];

const GOOGLE_LOCALES: Record<NewsLanguage, { hl: string; gl: string; ceid: string }> = {
  pt: { hl: 'pt-BR', gl: 'BR', ceid: 'BR:pt-419' },
  en: { hl: 'en-US', gl: 'US', ceid: 'US:en' },
  es: { hl: 'es', gl: 'ES', ceid: 'ES:es' },
};

function normalizeLanguage(value: string | null | undefined): NewsLanguage {
  return value === 'en' || value === 'es' ? value : 'pt';
}

function idFor(url: string): string {
  return `news-${createHash('sha1').update(url).digest('hex').slice(0, 12)}`;
}

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function tagValue(item: string, tag: string): string {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? decodeEntities(match[1]) : '';
}

function toIsoDate(raw: string): string {
  const parsed = Date.parse(raw);
  if (Number.isFinite(parsed)) return new Date(parsed).toISOString();
  return new Date().toISOString();
}

function parseGoogleRss(xml: string, language: NewsLanguage): NewsArticle[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  const articles = items.map((item): NewsArticle | null => {
    const rawTitle = tagValue(item, 'title');
    const url = tagValue(item, 'link');
    if (!rawTitle || !url) return null;
    const outlet = tagValue(item, 'source') || 'Google News';
    const suffix = ` - ${outlet}`;
    const title = rawTitle.endsWith(suffix) ? rawTitle.slice(0, -suffix.length).trim() : rawTitle;
    const publishedAt = toIsoDate(tagValue(item, 'pubDate'));
    return {
      id: idFor(url),
      title,
      outlet,
      url,
      publishedAt,
      date: publishedAt.slice(0, 10),
      language,
    };
  });
  return articles
    .filter((article): article is NewsArticle => article !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

interface NewsApiResponse {
  status?: string;
  message?: string;
  articles?: {
    title?: string;
    url?: string;
    publishedAt?: string;
    source?: { name?: string };
  }[];
}

async function loadFromNewsApi(apiKey: string, language: NewsLanguage): Promise<NewsArticle[]> {
  const url =
    'https://newsapi.org/v2/everything?q=' +
    encodeURIComponent('"Billie Eilish"') +
    `&language=${language}&sortBy=publishedAt&pageSize=24&apiKey=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  const body = (await response.json().catch(() => null)) as NewsApiResponse | null;
  if (!response.ok || body?.status !== 'ok' || !Array.isArray(body.articles)) {
    throw new Error(body?.message || `NewsAPI ${response.status}`);
  }
  return body.articles
    .filter((item) => item.title && item.url && item.title !== '[Removed]')
    .map((item): NewsArticle => {
      const urlValue = item.url as string;
      const publishedAt = toIsoDate(item.publishedAt ?? '');
      return {
        id: idFor(urlValue),
        title: (item.title as string).replace(/\s+-\s+[^-]+$/, '').trim() || (item.title as string),
        outlet: item.source?.name ?? 'NewsAPI',
        url: urlValue,
        publishedAt,
        date: publishedAt.slice(0, 10),
        language,
      };
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function loadFromGoogleNews(language: NewsLanguage): Promise<NewsArticle[]> {
  const locale = GOOGLE_LOCALES[language];
  const url =
    'https://news.google.com/rss/search?q=' +
    encodeURIComponent('"Billie Eilish"') +
    `&hl=${locale.hl}&gl=${locale.gl}&ceid=${locale.ceid}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/rss+xml, application/xml;q=0.9, text/xml;q=0.8',
      'User-Agent': 'Mozilla/5.0 (compatible; EilishTVHub/1.0)',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Google News RSS ${response.status}`);
  const xml = await response.text();
  const articles = parseGoogleRss(xml, language);
  if (articles.length === 0) throw new Error('Google News RSS sem resultados');
  return articles.slice(0, 30);
}

function fallbackNews(language: NewsLanguage): NewsArticle[] {
  return [...localNews]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((item) => ({
      id: idFor(item.url),
      title: item.title,
      outlet: item.outlet,
      url: item.url,
      publishedAt: `${item.date}T00:00:00.000Z`,
      date: item.date,
      language,
    }));
}

export async function getNews(rawLanguage?: string | null): Promise<NewsResult> {
  const language = normalizeLanguage(rawLanguage);
  const ttlMs = Math.max(1, Number(process.env.NEWS_CACHE_MINUTES ?? 15)) * 60_000;
  const newsApiKey = process.env.NEWS_API_KEY?.trim();
  const provider = process.env.NEWS_PROVIDER?.trim().toLowerCase() || 'google';
  const useNewsApi = provider === 'newsapi' && Boolean(newsApiKey);

  try {
    const cached = await getCached(
      `news:${language}:${useNewsApi ? 'newsapi' : 'google'}`,
      ttlMs,
      async () => {
        if (useNewsApi && newsApiKey) {
          try {
            return await loadFromNewsApi(newsApiKey, language);
          } catch {
            // NewsAPI failed (e.g. plan limitations): fall back to keyless Google News RSS.
            return await loadFromGoogleNews(language);
          }
        }
        return await loadFromGoogleNews(language);
      },
      { allowStale: true },
    );
    return {
      articles: cached.value,
      source: useNewsApi ? 'newsapi' : 'google-news',
      language,
      fetchedAt: cached.cachedAt,
      stale: cached.stale,
      message: cached.stale ? 'Exibindo o último cache disponível do feed de notícias.' : undefined,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'erro desconhecido';
    return {
      articles: fallbackNews(language),
      source: 'fallback',
      language,
      fetchedAt: new Date().toISOString(),
      message: `Não foi possível carregar o feed ao vivo (${detail}). Exibindo o arquivo local de notícias.`,
    };
  }
}
