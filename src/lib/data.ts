// Loads all collections once and resolves references, so pages, the JSON API,
// JSON-LD and llms.txt all use the same data.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Org = CollectionEntry<'organisations'>;
export type Person = CollectionEntry<'people'>;
export type Project = CollectionEntry<'projects'>;
export type Theme = CollectionEntry<'themes'>;
export type Facility = CollectionEntry<'facilities'>;
export type Lab = CollectionEntry<'labs'>;
export type Story = CollectionEntry<'stories'>;

type Ref = { id: string };
const byOrder = <T extends { data: { order?: number } }>(a: T, b: T) => (a.data.order ?? 99) - (b.data.order ?? 99);

let cache: Awaited<ReturnType<typeof load>> | undefined;

async function load() {
  let [organisations, people, projects, themes, facilities, labs, news, events, stories, funding, documents] = await Promise.all([
    getCollection('organisations'),
    getCollection('people'),
    getCollection('projects'),
    getCollection('themes'),
    getCollection('facilities'),
    getCollection('labs'),
    getCollection('news'),
    getCollection('events'),
    getCollection('stories'),
    getCollection('funding'),
    getCollection('documents'),
  ]);
  // Lifecycle: drafts and retired entries are not published.
  const live = <T extends { data: { status?: string } }>(xs: T[]) => xs.filter((x) => !['draft', 'retired'].includes(x.data.status ?? 'active'));
  projects = live(projects);
  themes = live(themes);
  facilities = live(facilities);
  labs = live(labs);
  organisations.sort(byOrder);
  people.sort(byOrder);
  projects.sort((a, b) => (a.data.kind === 'programme' ? 0 : 1) - (b.data.kind === 'programme' ? 0 : 1) || byOrder(a, b));
  themes.sort(byOrder);
  facilities.sort(byOrder);
  labs.sort(byOrder);
  documents.sort(byOrder);
  stories.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  news.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  events.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  const index = <T extends { id: string }>(xs: T[]) => new Map(xs.map((x) => [x.id, x]));
  const maps = {
    organisations: index(organisations),
    people: index(people),
    projects: index(projects),
    themes: index(themes),
    facilities: index(facilities),
    labs: index(labs),
  };
  return { organisations, people, projects, themes, facilities, labs, news, events, stories, funding, documents, maps };
}

export async function data() {
  // Cache only in production builds; in dev, content changes must show up immediately.
  if (import.meta.env.DEV) return load();
  cache ??= await load();
  return cache;
}

/** Resolve a list of references against a map, dropping unknown ids. */
export function resolve<T>(map: Map<string, T>, refs: Ref[] | Ref | undefined): T[] {
  if (!refs) return [];
  const list = Array.isArray(refs) ? refs : [refs];
  return list.map((r) => map.get(r.id)).filter((x): x is T => Boolean(x));
}

const refIds = (refs: Ref[] | Ref | undefined) => (!refs ? [] : (Array.isArray(refs) ? refs : [refs]).map((r) => r.id));

/** Everything that points at a project: news, events, people, sub-projects. */
export async function projectRelations(id: string) {
  const d = await data();
  return {
    children: d.projects.filter((p) => p.data.parent?.id === id),
    news: d.news.filter((n) => refIds(n.data.projects).includes(id)),
    events: d.events.filter((e) => refIds(e.data.projects).includes(id)),
    people: d.people.filter((p) => refIds(p.data.projects).includes(id)),
  };
}

/** Projects that build or fund a facility, and themes that list it. */
export async function facilityRelations(id: string) {
  const d = await data();
  return {
    projects: d.projects.filter((p) => refIds(p.data.facilities).includes(id)),
    themes: d.themes.filter((t) => refIds(t.data.facilities).includes(id)),
  };
}

/** Projects working in a theme. */
export async function themeProjects(id: string) {
  const d = await data();
  return d.projects.filter((p) => refIds(p.data.themes).includes(id));
}

export const orgLabel = (o: Org) => o.data.short ?? o.data.name;

type PersonName = { honorific_prefix?: string; given_name: string; family_name: string };
/** Display name with academic title, e.g. "Prof. dr. Susan Aasman". */
export const personName = (p: PersonName) => [p.honorific_prefix, p.given_name, p.family_name].filter(Boolean).join(' ');
/** Name without title, e.g. "Susan Aasman". */
export const plainName = (p: PersonName) => `${p.given_name} ${p.family_name}`;
