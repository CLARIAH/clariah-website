// llms-full.txt: all structured content as plain Markdown, for a chatbot or retrieval index.
import type { APIRoute } from 'astro';
import { data, resolve, orgLabel, themeProjects, personName } from '../lib/data';
import { abs } from '../lib/jsonld';
import { storyPerspective } from '../lib/jsonld';
import { site } from '../data/site';
import { formatDate, formatRange, isUpcoming } from '../lib/base';
import { getProfile } from '../lib/profiles';

const strip = (md = '') => md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\n{3,}/g, '\n\n').trim();

export const GET: APIRoute = async () => {
  const d = await data();
  const L: string[] = [];
  const org = (refs: { id: string }[] | { id: string } | undefined) =>
    resolve(d.maps.organisations, refs).map((o) => o.data.name).join(', ');

  L.push(`# ${site.name}: ${site.fullName}`, '', site.description, '', `Website: ${abs('')} · Contact: ${site.contactEmail}`, '');

  L.push('## Organisation', '');
  for (const g of ['supervisory-board', 'management-board', 'european-coordination', 'coordination-team'] as const) {
    L.push(`### ${g.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())}`, '');
    d.people.filter((p) => p.data.group === g).forEach((p) => {
      const o = resolve(d.maps.organisations, p.data.organisation)[0];
      L.push(`- **${personName(p.data)}**: ${p.data.role}${o ? ` (${orgLabel(o)})` : ''}. ${strip(p.body)}`);
    });
    L.push('');
  }

  L.push('## Partners', '', d.organisations.filter((o) => o.data.partner).map((o) => o.data.name).join('; '), '');

  L.push('## Projects', '');
  for (const p of d.projects) {
    const x = p.data;
    L.push(`### ${x.title}`, '', `URL: ${abs(`projects/${p.id}/`)}`);
    const facts = [
      x.lead && `Consortium lead: ${org(x.lead)}`,
      x.clariah_lead && `Co-PI on behalf of CLARIAH: ${resolve(d.maps.people, x.clariah_lead).map((p) => personName(p.data)).join('')}`,
      x.funder && `Funder: ${org(x.funder)}${x.scheme ? ` (${x.scheme})` : ''}`,
      x.start && `Period: ${x.start}–${x.end ?? ''}`,
      x.with.length && `Together with: ${org(x.with)}`,
      x.partners.length && `Partners: ${org(x.partners)}`,
      x.parent && `Part of: ${x.parent.id}`,
      x.website && `Website: ${x.website}`,
    ].filter(Boolean);
    L.push(...facts.map((f) => `- ${f}`), '', x.summary, '', strip(p.body), '');
  }

  L.push('## Work areas', '');
  for (const t of d.themes) {
    const ps = await themeProjects(t.id);
    L.push(`### ${t.data.title}`, '', strip(t.body), '', `Projects: ${ps.map((p) => p.data.acronym ?? p.data.title).join(', ') || '—'}`, '');
  }

  L.push('## Core facilities', '');
  for (const f of d.facilities) {
    const acc = { open: 'open access', login: 'free, with login', restricted: 'access on request' }[f.data.access ?? ''] ;
    L.push(`### ${f.data.name}`, '', `Host: ${f.data.host_note ?? org(f.data.hosts)} · URL: ${f.data.url}${acc ? ` · Access: ${acc}` : ''}${f.data.activities.length ? ` · Activities (TaDiRaH): ${f.data.activities.join(', ')}` : ''}`, '', f.data.summary, '', 'What researchers can do:', ...(getProfile(f.id)?.featureList ?? f.data.can_do).map((c) => `- ${c}`), '');
    const prof = getProfile(f.id);
    if (prof) {
      L.push(`Details (from the facility's own CLARIAH Facility Profile, reviewed ${prof.dateModified}): ${abs(`facilities/${f.id}/`)}`);
      if (prof.conditionsOfAccess) L.push(`Access: ${prof.conditionsOfAccess}`);
      if (prof['clariah:providesAccessTo']?.length) L.push(`Collections: ${prof['clariah:providesAccessTo'].map((c) => c.name).join('; ')}`);
      if (prof.hasPart?.length) L.push(`Components: ${prof.hasPart.map((p) => p.name).join('; ')}`);
      if (prof['clariah:workflows']?.length) L.push(`Research workflows: ${prof['clariah:workflows'].map((w) => w.name).join('; ')}`);
      if (prof['clariah:mcpServer']?.length) L.push(`MCP servers: ${prof['clariah:mcpServer'].map((m) => `${m.name} (${m.transport})`).join('; ')}`);
      L.push('');
    }
  }

  if (d.labs.length) {
    L.push('## Labs and local support', '');
    for (const l of d.labs) {
      const facs = resolve(d.maps.facilities, l.data.facilities).map((f) => f.data.name).join(', ');
      L.push(`### ${l.data.name}${l.data.short ? ` (${l.data.short})` : ''}`, '', `City: ${l.data.city} · Host: ${org(l.data.hosts)} · URL: ${l.data.url}${facs ? ` · Facilities: ${facs}` : ''}`, '', l.data.summary, '');
    }
  }

  if (d.stories.length) {
    L.push('## Stories', '');
    for (const s of d.stories) {
      L.push(`### ${s.data.title}`, '', `${storyPerspective[s.data.perspective]} · ${s.data.person}${s.data.person_role ? ` (${s.data.person_role})` : ''} · ${abs(`stories/${s.id}/`)}`, '', s.data.description, '', strip(s.body), '');
    }
  }

  L.push('## Upcoming events', '');
  d.events.filter((e) => isUpcoming(e.data.date, e.data.end_date)).reverse().forEach((e) =>
    L.push(`- ${formatRange(e.data.date, e.data.end_date)}: **${e.data.title}**${e.data.location ? `, ${e.data.location}` : ''}. ${abs(`events/${e.id}/`)}`)
  );
  L.push('', '## Open funding calls', '');
  d.funding.filter((c) => !c.data.deadline || isUpcoming(c.data.deadline)).forEach((c) =>
    L.push(`- **${c.data.title}** (${c.data.funder})${c.data.deadline ? `, deadline ${formatDate(c.data.deadline)}` : c.data.expected ? `, ${c.data.expected}` : ''}. ${c.data.relevance}`)
  );
  L.push('', `How CLARIAH can help with proposals: ${abs('funding/#support')}`, '');

  L.push('## Key documents', '');
  d.documents.forEach((x) =>
    L.push(`- **${x.data.title}** (${x.data.status === 'coming' ? 'coming' : x.data.status === 'superseded' ? 'earlier document' : 'current'}${x.data.audience ? `; for ${x.data.audience.toLowerCase()}` : ''}${x.data.version ? `; version ${x.data.version}` : ''}). ${x.data.summary}${x.data.note ? ` ${x.data.note}` : ''} ${abs(x.data.url ?? `about/documents/#${x.id}`)}`)
  );
  L.push('');

  L.push('## News', '');
  d.news.forEach((n) => L.push(`- ${formatDate(n.data.date)}: **${n.data.title}**. ${n.data.description ?? ''} ${abs(`news/${n.id}/`)}`));

  return new Response(L.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
