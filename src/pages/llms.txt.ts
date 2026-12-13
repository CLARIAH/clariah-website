// llms.txt (https://llmstxt.org): a short Markdown overview for language models.
import type { APIRoute } from 'astro';
import { data } from '../lib/data';
import { abs } from '../lib/jsonld';
import { site } from '../data/site';
import { collections } from '../lib/api';

export const GET: APIRoute = async () => {
  const d = await data();
  const L: string[] = [];
  L.push(`# ${site.name}`, '');
  L.push(`> ${site.description} ${site.name} (${site.fullName}) is a membership organisation of universities, research institutes and heritage institutions, and the Dutch counterpart of the European research infrastructures CLARIN and DARIAH.`, '');
  L.push('Full content as plain text: ' + abs('llms-full.txt'), '');
  L.push('## Main pages', '');
  [
    ['About CLARIAH', 'about/', 'what CLARIAH-NL is and does, history and European context'],
    ['Organisation', 'about/organisation/', 'boards, European coordination, coordination team, contact'],
    ['Strategic agenda', 'about/strategy/', 'values, principles and themes of the Roadmap 2027–2032'],
    ['Partners', 'about/partners/', 'partner organisations and networks'],
    ['About this website', 'about/website/', 'how the website is made, use of AI (Claude, Gemini) and who is responsible for the content'],
    ['Core facilities', 'facilities/', 'services such as the Media Suite, SANE and Delpher, and what researchers can do with them'],
    ['Labs and local support', 'labs/', 'digital humanities labs and centres at universities and institutes where researchers find support close by'],
    ['Projects', 'projects/', 'CLARIAH in SSHOC-NL, in the Macroscope and in PDI-SSH projects; work areas'],
    ['Publications', 'publications/', 'publications about the infrastructure and research enabled by it, with provenance'],
    ['Stories', 'stories/', 'interviews and portraits from the CLARIAH community'],
    ['Events', 'events/', 'CLARIAH and partner events'],
    ['News', 'news/', 'news items'],
    ['Fellowships', 'fellows/', 'CLARIAH Fellowships for research and teaching'],
    ['Funding', 'funding/', 'open calls and support for proposals'],
    ['Key documents', 'about/documents/', 'roadmaps and the requirements for CLARIAH software, services and infrastructure'],
    ['Education', 'learn/', 'teaching materials and the Summer School'],
  ].forEach(([t, p, desc]) => L.push(`- [${t}](${abs(p)}): ${desc}`));
  L.push('', '## Projects', '');
  d.projects.forEach((p) => L.push(`- [${p.data.acronym ?? p.data.title}](${abs(`projects/${p.id}/`)}): ${p.data.summary}`));
  L.push('', '## Core facilities', '');
  d.facilities.forEach((f) => L.push(`- [${f.data.name}](${f.data.url}): ${f.data.summary}`));
  if (d.labs.length) {
    L.push('', '## Labs and local support', '');
    d.labs.forEach((l) => L.push(`- [${l.data.name}${l.data.short ? ` (${l.data.short})` : ''}](${l.data.url}), ${l.data.city}: ${l.data.summary}`));
  }
  L.push('', '## Structured data (schema.org JSON-LD)', '');
  collections.forEach((c) => L.push(`- [${c}](${abs(`api/${c}.json`)})`));
  if (site.mcpUrl) L.push('', '## MCP server', '', `- [CLARIAH MCP (read-only, Streamable HTTP)](${site.mcpUrl}): tools to search facilities, projects, events, news, funding calls, people and publications. How to connect: ${abs('ai/')}`);
  L.push('', '## Contact', '', `- E-mail: ${site.contactEmail}`, `- LinkedIn: ${site.linkedin}`);
  return new Response(L.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
