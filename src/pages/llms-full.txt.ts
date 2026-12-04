// llms-full.txt: all structured content as plain Markdown, for a chatbot or retrieval index.
import type { APIRoute } from 'astro';
import { data, resolve, orgLabel, themeProjects } from '../lib/data';
import { abs } from '../lib/jsonld';
import { site } from '../data/site';
import { formatDate, formatRange, isUpcoming } from '../lib/base';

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
      L.push(`- **${p.data.name}**: ${p.data.role}${o ? ` (${orgLabel(o)})` : ''}. ${strip(p.body)}${p.data.email ? ` E-mail: ${p.data.email}.` : ''}`);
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
      x.clariah_lead && `Co-PI on behalf of CLARIAH: ${resolve(d.maps.people, x.clariah_lead).map((p) => p.data.name).join('')}`,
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
    L.push(`### ${f.data.name}`, '', `Host: ${f.data.host_note ?? org(f.data.hosts)} · URL: ${f.data.url}${acc ? ` · Access: ${acc}` : ''}${f.data.activities.length ? ` · Activities (TaDiRaH): ${f.data.activities.join(', ')}` : ''}`, '', f.data.summary, '', 'What researchers can do:', ...f.data.can_do.map((c) => `- ${c}`), '');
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

  L.push('## News', '');
  d.news.forEach((n) => L.push(`- ${formatDate(n.data.date)}: **${n.data.title}**. ${n.data.description ?? ''} ${abs(`news/${n.id}/`)}`));

  return new Response(L.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
