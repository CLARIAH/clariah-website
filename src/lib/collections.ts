import { getCollection, type CollectionEntry } from 'astro:content';
import { isUpcoming } from './base';

export type NewsEntry = CollectionEntry<'news'>;
export type EventEntry = CollectionEntry<'events'>;

export async function getNews(): Promise<NewsEntry[]> {
  const all = await getCollection('news');
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getEvents() {
  const all = await getCollection('events');
  const upcoming = all
    .filter((e) => isUpcoming(e.data.date, e.data.end_date))
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  const past = all
    .filter((e) => !isUpcoming(e.data.date, e.data.end_date))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return { all, upcoming, past };
}
