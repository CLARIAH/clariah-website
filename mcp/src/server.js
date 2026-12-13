// CLARIAH-NL MCP server (read-only). No dependencies: runs on Node 18+ (stdio or HTTP) and on
// Cloudflare Workers / Deno / any runtime with fetch.
//
// Data source: the public CLARIAH website API (schema.org JSON-LD at <site>/api/*.json and <site>/llms.txt).
// This server holds no data of its own; it is a view on what the website publishes, so it is always as current
// as the last website build. Editing happens elsewhere (registry / Pages CMS), never through this server.
//
// Protocol: MCP over JSON-RPC 2.0 (https://modelcontextprotocol.io). Stateless: every request stands alone.

export const SERVER_NAME = 'clariah-nl';
export const SERVER_VERSION = '0.1.0';
const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const DEFAULT_SITE = 'https://clariah.github.io/clariah-website';
const CACHE_MS = 15 * 60 * 1000;

const COLLECTIONS = ['organisations', 'people', 'projects', 'themes', 'facilities', 'labs', 'events', 'news', 'stories', 'funding', 'documents', 'publications'];
const TADIRAH = ['capturing', 'creating', 'enriching', 'analyzing', 'interpreting', 'storing', 'disseminating'];
const ACCESS_LABEL = { open: 'Open to everyone', login: 'Free, after logging in', restricted: 'Access on request' };

const INSTRUCTIONS = `This server answers questions about CLARIAH-NL, the Dutch national digital research infrastructure for the
arts and humanities: what it offers (core facilities such as the Media Suite, and local digital humanities labs), its
projects (SSHOC-NL, the Macroscope, PDI-SSH projects), events, news, community stories, funding calls, key documents
(roadmaps, requirements), publications, partners and organisation.
Start with about_clariah for an overview, use search for anything specific, and get_details for the full record.
The content is in English; translate search keywords to English and answer in the user's language.
Always give the user the url of the page you used. All data is public and comes from the CLARIAH website.
Contact for questions: info@clariah.nl. Do not invent personal contact details.`;

// ───────────────────────────── data ─────────────────────────────

export function createDataSource(site = DEFAULT_SITE, fetchImpl = globalThis.fetch) {
  site = (site || DEFAULT_SITE).replace(/\/$/, '');
  if (typeof fetchImpl !== 'function') throw new Error('This runtime has no fetch(); use Node.js 18 or newer.');
  let cache = null;
  let loading = null;

  async function getJson(path) {
    const r = await fetchImpl(`${site}/${path}`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`CLARIAH website returned ${r.status} for ${path}`);
    return r.json();
  }

  async function load() {
    if (cache && Date.now() - cache.at < CACHE_MS) return cache;
    if (loading) return loading;
    loading = (async () => {
      try {
        const [graphs, llms] = await Promise.all([
          Promise.all(COLLECTIONS.map((c) => getJson(`api/${c}.json`).then((d) => d['@graph'] ?? d))),
          fetchImpl(`${site}/llms.txt`).then((r) => (r.ok ? r.text() : '')),
        ]);
        const records = [];
        COLLECTIONS.forEach((c, i) => graphs[i].forEach((raw) => records.push(normalise(c, raw))));
        cache = { at: Date.now(), records, llms, byId: new Map(records.map((r) => [r.id, r])) };
        return cache;
      } finally {
        loading = null;
      }
    })();
    return loading;
  }

  return { site, load };
}

const fold = (s = '') => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const names = (x) => (Array.isArray(x) ? x : x ? [x] : []).map((k) => (typeof k === 'string' ? k : k.name ?? k.roleName)).filter(Boolean);
const refs = (x) => (Array.isArray(x) ? x : x ? [x] : []).map((k) => (typeof k === 'string' ? k : k['@id'])).filter(Boolean);

function normalise(collection, raw) {
  const text = raw.articleBody ?? raw.subjectOf?.text ?? '';
  const r = {
    collection,
    id: raw['@id'] ?? raw.url ?? `${collection}:${raw.name ?? raw.headline ?? ''}`, // every record needs an id
    type: raw['@type'],
    title: raw.name ?? raw.headline ?? '',
    alt: raw.alternateName ?? '',
    description: raw.description ?? '',
    url: raw.url ?? raw.subjectOf?.url ?? raw.mainEntityOfPage ?? raw['@id'],
    date: raw.startDate ?? raw.datePublished ?? raw.applicationDeadline ?? '',
    raw,
  };
  r.haystack = {
    title: fold([r.title, r.alt].join(' ')),
    tags: fold([
      ...names(raw.keywords), raw.jobTitle, raw.audience?.audienceType, raw.category, raw.genre,
      raw.additionalType, raw.location?.address?.addressLocality, ...names(raw.memberOf), ...names(raw.about),
      ...names(raw.makesOffer),
    ].join(' ')),
    body: fold([
      r.description, text, ...(raw.featureList ?? []), ...(raw.knowsAbout ?? []),
      raw.conditionsOfAccess, raw.abstract, ...names(raw.author), ...names(raw.affiliation),
    ].join(' ')),
  };
  r.text = text;
  return r;
}

const STOP = new Set([
  'the', 'and', 'for', 'with', 'what', 'which', 'who', 'whom', 'where', 'when', 'how', 'why', 'can', 'could', 'are', 'is',
  'was', 'do', 'does', 'did', 'about', 'there', 'any', 'some', 'clariah', 'nl', 'me', 'my', 'we', 'our', 'you', 'your',
  'een', 'het', 'de', 'van', 'en', 'voor', 'met', 'wat', 'wie', 'waar', 'wanneer', 'hoe', 'is', 'zijn', 'er', 'ik', 'mijn',
]);
// Light stemming so "archives" also finds "archive" and "archival", keeping stems at least 3 chars.
const stem = (t) => {
  if (t.length <= 5) return t;
  const s = t.replace(/(ations?|ings?|ies|es|s|al)$/, '');
  return s.length >= 3 ? s : t;
};
const tokens = (q) => [...new Set(fold(q).split(/[^a-z0-9]+/).filter((t) => t.length > 1 && !STOP.has(t)).map(stem).filter((t) => t.length > 1))];
// What CLARIAH offers ranks above announcements about it.
const WEIGHT = {
  facilities: 1.6, labs: 1.4, projects: 1.4, themes: 1.3, documents: 1.2,
  funding: 1.1, stories: 1.1, events: 1, news: 1, organisations: 1, people: 1, publications: 0.8,
};

function score(rec, toks) {
  let s = 0, matched = 0;
  const tokens = toks;
  for (const t of toks) {
    const h = rec.haystack;
    const w = (h.title.includes(t) ? 5 : 0) + (h.tags.includes(t) ? 2 : 0) + (h.body.includes(t) ? 1 : 0);
    if (w) matched++;
    s += w;
  }
  return matched ? (s + matched * 4) * (matched === tokens.length ? 1.5 : 1) * (WEIGHT[rec.collection] ?? 1) : 0;
}

const plain = (md = '') => md
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#*_>`|\\]+/g, ' ').replace(/\s+/g, ' ').trim();

function snippet(rec, toks, len = 220) {
  const src = plain(rec.text || rec.description);
  if (!src) return '';
  const f = fold(src);
  const at = Math.min(...toks.map((t) => f.indexOf(t)).filter((i) => i >= 0), Infinity);
  if (!isFinite(at) || at < len / 2) return src.slice(0, len).replace(/\s+/g, ' ') + (src.length > len ? '…' : '');
  return '…' + src.slice(at - len / 2, at + len / 2).replace(/\s+/g, ' ') + '…';
}

const today = () => new Date().toISOString().slice(0, 10);
const endOf = (r) => r.raw.endDate ?? r.raw.startDate ?? '';
const isInternal = (r) => /internal|invitation/i.test(r.raw.audience?.audienceType ?? '') || false;
const facilityAccess = (r) =>
  /RESTRICTED|NON_PUBLIC/.test(r.raw.usageInfo ?? '') ? 'restricted'
    : /log/i.test(r.raw.conditionsOfAccess ?? '') ? 'login'
      : r.raw.usageInfo ? 'open' : undefined;
const clampLimit = (v, def, max) => Math.max(1, Math.min(Math.trunc(Number(v)) || def, max));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const aboutProject = (r, project) => {
  if (!project) return true;
  if (refs(r.raw.about).some((id) => id.includes(`/projects/${project}/`))) return true;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRe(fold(project))}([^a-z0-9]|$)`);
  return re.test(fold(r.title + ' ' + r.text));
};

// ───────────────────────────── output ─────────────────────────────

function line(r, extra = '') {
  return `- **${r.title}**${extra ? ` (${extra})` : ''}: ${r.description ? r.description.replace(/\s+/g, ' ') : ''}\n  ${r.url}`;
}
function brief(r) {
  return { id: r.id, collection: r.collection, title: r.title, description: r.description || undefined, date: r.date || undefined, url: r.url };
}
function result(text, structured) {
  return { content: [{ type: 'text', text }], structuredContent: structured };
}

// ───────────────────────────── tools ─────────────────────────────

const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS = [
  {
    name: 'about_clariah',
    title: 'About CLARIAH-NL',
    description: 'Overview of CLARIAH-NL: what it is, what it offers researchers, how it is organised, its main projects and how to get in touch. Use this first for general questions.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: ro,
    async run(_, ds) {
      const { llms, byId } = await ds.load();
      const org = [...byId.values()].find((r) => r.id.endsWith('/#organization'));
      return result(llms || org?.description || 'No overview available.', { organisation: org?.raw, overview_url: `${ds.site}/llms.txt` });
    },
  },
  {
    name: 'search',
    title: 'Search CLARIAH',
    description: 'Keyword search across everything CLARIAH-NL publishes: core facilities, local labs, projects, work areas, events, news, stories, funding calls, key documents (roadmaps and requirements for software and infrastructure), publications, partner organisations and people. Returns the best matches with a link. Use get_details for the full record of a match. The content is in English: translate keywords to English.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keywords, e.g. "audiovisual archives", "speech recognition", "summer school".' },
        collections: { type: 'array', items: { type: 'string', enum: COLLECTIONS }, description: 'Optional: only search these collections.' },
        limit: { type: 'integer', minimum: 1, maximum: 25, default: 8 },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: ro,
    async run({ query, collections, limit = 8 }, ds) {
      const { records } = await ds.load();
      const toks = tokens(query);
      if (!toks.length) return result('Please give one or more keywords.', { results: [] });
      const hits = records
        .filter((r) => !collections?.length || collections.includes(r.collection))
        .map((r) => ({ r, s: score(r, toks) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || String(b.r.date).localeCompare(String(a.r.date)))
        .slice(0, clampLimit(limit, 8, 25));
      if (!hits.length) return result(`Nothing found for "${query}". Try other or fewer keywords, or about_clariah.`, { results: [] });
      const text = hits.map(({ r }) => `- [${r.collection}] **${r.title}**${r.date ? ` (${String(r.date).slice(0, 10)})` : ''}\n  ${snippet(r, toks)}\n  ${r.url}\n  id: ${r.id}`).join('\n');
      return result(`${hits.length} result(s) for "${query}":\n\n${text}`, { results: hits.map(({ r }) => ({ ...brief(r), snippet: snippet(r, toks) })) });
    },
  },
  {
    name: 'get_details',
    title: 'Get full record',
    description: 'The full record (schema.org JSON-LD, including the page text) of one item, by its id (as returned by search or a list tool), its page URL, or its short name such as "media-suite" or "sshoc-nl".',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'id, URL or short name of the item.' } },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: ro,
    async run({ id }, ds) {
      const key = typeof id === 'string' ? id.trim().replace(/\/$/, '') : '';
      if (!key) return { ...result('Please provide a valid id, URL or short name.', { found: false }), isError: true };
      const { records, byId } = await ds.load();
      const slug = key.split(/[/#]/).pop();
      const rid = (x) => String(x.id ?? '').replace(/\/$/, '');
      const r = byId.get(id) ?? records.find((x) => rid(x) === key || String(x.url).replace(/\/$/, '') === key)
        ?? (slug ? records.find((x) => rid(x).endsWith(`/${slug}`) || rid(x).endsWith(`#${slug}`)) : undefined);
      if (!r) return { ...result(`No item found for "${id}". Use search to find the right id.`, { found: false }), isError: true };
      return result(`${r.title} (${r.collection})\n${r.url}\n\n${JSON.stringify(r.raw, null, 1)}`, { found: true, item: r.raw });
    },
  },
  {
    name: 'find_facilities',
    title: 'Find core facilities',
    description: 'CLARIAH core facilities (research environments, data services, catalogues) filtered by what a researcher wants to do, using the TaDiRaH research activities, and by type of access.',
    inputSchema: {
      type: 'object',
      properties: {
        activity: { type: 'string', enum: TADIRAH, description: 'Research activity: capturing (digitising, collecting), creating, enriching (annotating, linking), analyzing, interpreting, storing (archiving), disseminating (publishing).' },
        access: { type: 'string', enum: ['open', 'login', 'restricted'], description: 'open = open to everyone; login = free with an (institutional) login; restricted = on request.' },
        query: { type: 'string', description: 'Optional keywords, e.g. "newspapers", "speech".' },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ activity, access, query }, ds) {
      const { records } = await ds.load();
      const toks = query ? tokens(query) : [];
      const list = records.filter((r) => r.collection === 'facilities')
        .filter((r) => !activity || refs(r.raw.keywords).some((k) => k.endsWith(`/tadirah/${activity}`)))
        .filter((r) => !access || facilityAccess(r) === access)
        .filter((r) => !toks.length || score(r, toks) > 0);
      if (!list.length) return result('No core facility matches these filters. Try without a filter, or use search.', { results: [] });
      const text = list.map((r) => line(r, [ACCESS_LABEL[facilityAccess(r)], names(r.raw.keywords).filter((n) => TADIRAH.includes(n.toLowerCase())).join(', ')].filter(Boolean).join('; '))).join('\n');
      return result(`${list.length} core facilit${list.length === 1 ? 'y' : 'ies'}:\n\n${text}\n\nFor what each facility offers in detail, use get_details.`,
        { results: list.map((r) => ({ ...brief(r), access: facilityAccess(r), activities: names(r.raw.keywords) })) });
    },
  },
  {
    name: 'list_events',
    title: 'List events',
    description: 'CLARIAH events and events by partners, upcoming or past, optionally for one project. Events marked internal or by invitation are not open to everyone.',
    inputSchema: {
      type: 'object',
      properties: {
        when: { type: 'string', enum: ['upcoming', 'past', 'all'], default: 'upcoming' },
        project: { type: 'string', description: 'Optional project short name, e.g. "sshoc-nl", "macroscope", "sane".' },
        include_partner_events: { type: 'boolean', default: true },
        include_internal: { type: 'boolean', default: true, description: 'Include internal / by-invitation events.' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ when = 'upcoming', project, include_partner_events = true, include_internal = true, limit = 10 }, ds) {
      const { records } = await ds.load();
      const t = today();
      let list = records.filter((r) => r.collection === 'events')
        .filter((r) => when === 'all' || (when === 'upcoming' ? endOf(r) >= t : endOf(r) < t))
        .filter((r) => include_partner_events || refs(r.raw.organizer).some((id) => id.endsWith('/#organization')))
        .filter((r) => include_internal || !isInternal(r))
        .filter((r) => aboutProject(r, project));
      list.sort((a, b) => (when === 'upcoming' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
      list = list.slice(0, clampLimit(limit, 10, 50));
      if (!list.length) return result(`No ${when === 'all' ? '' : when + ' '}events found${project ? ` for ${project}` : ''}.`, { results: [] });
      const text = list.map((r) => line(r, [r.raw.startDate, r.raw.location?.name, r.raw.audience?.audienceType].filter(Boolean).join(' · '))).join('\n');
      return result(text, { results: list.map((r) => ({ ...brief(r), location: r.raw.location?.name, audience: r.raw.audience?.audienceType, registration: r.raw.offers?.url })) });
    },
  },
  {
    name: 'list_news',
    title: 'Latest news',
    description: 'Latest CLARIAH news, optionally for one project.',
    inputSchema: {
      type: 'object',
      properties: {
        project: { type: 'string', description: 'Optional project short name, e.g. "sshoc-nl".' },
        limit: { type: 'integer', minimum: 1, maximum: 30, default: 5 },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ project, limit = 5 }, ds) {
      const { records } = await ds.load();
      const list = records.filter((r) => r.collection === 'news' && aboutProject(r, project))
        .sort((a, b) => b.date.localeCompare(a.date)).slice(0, clampLimit(limit, 5, 30));
      if (!list.length) return result('No news found.', { results: [] });
      return result(list.map((r) => line(r, r.date)).join('\n'), { results: list.map(brief) });
    },
  },
  {
    name: 'list_projects',
    title: 'Projects and programmes',
    description: 'Projects CLARIAH takes part in: the programmes SSHOC-NL, the Macroscope and PDI-SSH, and the projects within them, with what CLARIAH contributes. Also the work areas (themes) that cut across projects.',
    inputSchema: {
      type: 'object',
      properties: {
        programme: { type: 'string', description: 'Optional: only projects within this programme, e.g. "pdi-ssh".' },
        include_work_areas: { type: 'boolean', default: false },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ programme, include_work_areas = false }, ds) {
      const { records } = await ds.load();
      const list = records.filter((r) => r.collection === 'projects')
        .filter((r) => !programme || refs(r.raw.parentOrganization).some((id) => id.includes(`/projects/${programme}/`)) || r.id.includes(`/projects/${programme}/`));
      const themes = include_work_areas ? records.filter((r) => r.collection === 'themes') : [];
      const text = [
        ...list.map((r) => line(r, [r.raw.parentOrganization ? 'project' : 'programme', [r.raw.foundingDate, r.raw.dissolutionDate].filter(Boolean).join('–')].filter(Boolean).join(', '))),
        ...(themes.length ? ['', 'Work areas:', ...themes.map((r) => line(r))] : []),
      ].join('\n');
      return result(text || 'No projects found.', { projects: list.map(brief), work_areas: themes.map(brief) });
    },
  },
  {
    name: 'list_funding_calls',
    title: 'Funding calls',
    description: 'Open and upcoming funding calls relevant to CLARIAH (infrastructure, research, education, networks), with deadlines and why they matter. CLARIAH can help with consortium building and strategic alignment: info@clariah.nl.',
    inputSchema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['infrastructure', 'research', 'education', 'network'] },
        include_closed: { type: 'boolean', default: false },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ kind, include_closed = false }, ds) {
      const { records } = await ds.load();
      const t = today();
      const list = records.filter((r) => r.collection === 'funding')
        .filter((r) => !kind || r.raw.category === kind)
        .filter((r) => include_closed || !r.raw.applicationDeadline || r.raw.applicationDeadline >= t)
        .sort((a, b) => String(a.raw.applicationDeadline ?? '9999').localeCompare(String(b.raw.applicationDeadline ?? '9999')));
      if (!list.length) return result('No funding calls found.', { results: [] });
      const text = list.map((r) => line(r, [r.raw.funder?.name, r.raw.applicationDeadline ? `deadline ${r.raw.applicationDeadline}` : r.raw.disambiguatingDescription].filter(Boolean).join(', '))).join('\n');
      return result(`${text}\n\nOverview and support: ${ds.site}/funding/`, { results: list.map((r) => ({ ...brief(r), funder: r.raw.funder?.name, deadline: r.raw.applicationDeadline, kind: r.raw.category })) });
    },
  },
  {
    name: 'list_people',
    title: 'Organisation and people',
    description: 'Who is who in CLARIAH-NL: Supervisory Board, Management Board, European coordination (CLARIN, DARIAH) and Coordination Team, with roles. No personal contact details: the contact address is info@clariah.nl.',
    inputSchema: {
      type: 'object',
      properties: {
        group: { type: 'string', enum: ['Supervisory Board', 'Management Board', 'European Coordination', 'Coordination Team'] },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ group }, ds) {
      const { records } = await ds.load();
      const list = records.filter((r) => r.collection === 'people')
        .filter((r) => !group || names(r.raw.memberOf).includes(group));
      const text = list.map((r) => `- **${r.title}**, ${r.raw.jobTitle}${names(r.raw.affiliation).length ? ` (${names(r.raw.affiliation).join(', ')})` : ''}`).join('\n');
      return result(`${text}\n\nContact: info@clariah.nl · ${ds.site}/about/organisation/`, { results: list.map((r) => ({ ...brief(r), role: r.raw.jobTitle, groups: names(r.raw.memberOf) })) });
    },
  },
  {
    name: 'list_publications',
    title: 'Publications',
    description: 'Publications that use or describe CLARIAH (harvested from OpenAlex), optionally filtered by keywords or year.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        year: { type: 'integer' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
      additionalProperties: false,
    },
    annotations: ro,
    async run({ query, year, limit = 10 }, ds) {
      const { records } = await ds.load();
      const toks = query ? tokens(query) : [];
      const list = records.filter((r) => r.collection === 'publications')
        .filter((r) => !year || String(r.date).startsWith(String(year)))
        .filter((r) => !toks.length || score(r, toks) > 0)
        .sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, clampLimit(limit, 10, 50));
      if (!list.length) return result('No publications found.', { results: [] });
      const text = list.map((r) => `- ${names(r.raw.author).slice(0, 3).join(', ')}${names(r.raw.author).length > 3 ? ' et al.' : ''} (${String(r.date).slice(0, 4)}). **${r.title}**. ${names(r.raw.isPartOf).join('')} ${r.url}`).join('\n');
      return result(`${text}\n\nAll publications: ${ds.site}/publications/`, { results: list.map((r) => ({ ...brief(r), authors: names(r.raw.author) })) });
    },
  },
];

// ───────────────────────────── JSON-RPC ─────────────────────────────

const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

/** Handle one JSON-RPC message. Returns a response object, or null for notifications. */
export async function handleMessage(msg, ds) {
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return msg && 'id' in msg && !('method' in msg) ? null : rpcError(msg?.id, -32600, 'Invalid Request');
  }
  const { id, method, params = {} } = msg;
  const isNotification = !('id' in msg);
  try {
    let res;
    switch (method) {
      case 'initialize': {
        const v = PROTOCOL_VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOL_VERSIONS[0];
        res = {
          protocolVersion: v,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: SERVER_NAME, title: 'CLARIAH-NL', version: SERVER_VERSION, websiteUrl: ds.site },
          instructions: INSTRUCTIONS,
        };
        break;
      }
      case 'ping':
        res = {};
        break;
      case 'tools/list':
        res = { tools: TOOLS.map(({ run, ...t }) => t) };
        break;
      case 'tools/call': {
        const tool = TOOLS.find((t) => t.name === params.name);
        if (!tool) return rpcError(id, -32602, `Unknown tool: ${params.name}`);
        try {
          res = await tool.run(params.arguments ?? {}, ds);
        } catch (e) {
          res = { content: [{ type: 'text', text: `Could not complete ${params.name}: ${e.message}` }], isError: true };
        }
        break;
      }
      default:
        if (method.startsWith('notifications/')) return null;
        return isNotification ? null : rpcError(id, -32601, `Method not found: ${method}`);
    }
    return isNotification ? null : { jsonrpc: '2.0', id, result: res };
  } catch (e) {
    return isNotification ? null : rpcError(id, -32603, e.message);
  }
}
