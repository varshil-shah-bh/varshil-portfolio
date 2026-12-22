/**
 * Medium posts, loaded through rss2json (Medium's raw RSS endpoint is frequently
 * rate-limited / connection-reset for server-side requests, while rss2json is stable).
 */
import { z } from 'astro/zod';
import { DATA_SOURCES } from '~/config/site';
import { decodeHtmlEntities, truncate } from './format';
import { fetchJson, once, withFallback } from './http';

const RSS2JSON_ENDPOINT = 'https://api.rss2json.com/v1/api.json';
const WORDS_PER_MINUTE = 230;

const ItemSchema = z.object({
  title: z.string().min(1),
  /** rss2json reports UTC timestamps as "YYYY-MM-DD HH:mm:ss". */
  pubDate: z.string(),
  link: z.url(),
  guid: z.string().nullish(),
  content: z.string().nullish(),
  description: z.string().nullish(),
  categories: z.array(z.string()).nullish(),
});

const ResponseSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('ok'), items: z.array(z.unknown()) }),
  z.object({ status: z.literal('error'), message: z.string().optional() }),
]);

export interface BlogPost {
  id: string;
  title: string;
  url: string;
  publishedAt: Date;
  excerpt: string;
  tags: string[];
  readingMinutes: number;
}

export const mediumProfileUrl = (username = DATA_SOURCES.mediumUsername) =>
  `https://medium.com/@${username}`;

const mediumFeedUrl = (username = DATA_SOURCES.mediumUsername) => `https://medium.com/feed/@${username}`;

function stripHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<(figure|figcaption|pre|code|script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function parseUtcDate(value: string): Date | null {
  const date = new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value.replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Removes Medium's RSS tracking query string from post URLs. */
function cleanUrl(url: string): string {
  const parsed = new URL(url);
  parsed.search = '';
  return parsed.toString();
}

function toBlogPost(item: z.infer<typeof ItemSchema>): BlogPost | null {
  const publishedAt = parseUtcDate(item.pubDate);
  if (!publishedAt) return null;

  const text = stripHtml(item.content ?? item.description ?? '');

  return {
    id: item.guid ?? item.link,
    title: decodeHtmlEntities(item.title.trim()),
    url: cleanUrl(item.link),
    publishedAt,
    excerpt: truncate(text, 200),
    tags: item.categories ?? [],
    readingMinutes: Math.max(1, Math.round(text.split(' ').length / WORDS_PER_MINUTE)),
  };
}

async function fetchPosts(): Promise<BlogPost[]> {
  const url = new URL(RSS2JSON_ENDPOINT);
  url.searchParams.set('rss_url', mediumFeedUrl());
  // Optional: an API key lifts rate limits and allows more than the default 10 items.
  if (process.env.RSS2JSON_API_KEY) {
    url.searchParams.set('api_key', process.env.RSS2JSON_API_KEY);
    url.searchParams.set('count', '50');
  }

  const body = ResponseSchema.parse(await fetchJson(url.toString()));
  if (body.status === 'error') {
    throw new Error(`rss2json error: ${body.message ?? 'unknown error'}`);
  }

  return body.items
    .flatMap((item, index) => {
      const parsed = ItemSchema.safeParse(item);
      if (!parsed.success) {
        console.warn(`[data] Skipping invalid blog post at index ${index}: ${parsed.error.message}`);
        return [];
      }
      const post = toBlogPost(parsed.data);
      return post ? [post] : [];
    })
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

/** Latest Medium posts, fetched once per build. Returns `[]` if unavailable. */
export const getBlogPosts = once(() => withFallback('Medium feed', fetchPosts, []));
