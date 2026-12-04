import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNews } from '../lib/collections';
import { site as siteInfo } from '../data/site';

export async function GET(context: APIContext) {
  const news = await getNews();
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return rss({
    title: 'CLARIAH-NL news',
    description: siteInfo.description,
    site: new URL(base, context.site ?? 'https://clariah.nl').href,
    items: news.map((n) => ({
      title: n.data.title,
      pubDate: n.data.date,
      description: n.data.description,
      link: `${base}news/${n.id}/`,
    })),
  });
}
