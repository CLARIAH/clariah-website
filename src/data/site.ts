// Central site settings: navigation, social links and contact details.
// Internal paths are written without the base path; components add it.

export const site = {
  name: 'CLARIAH-NL',
  fullName: 'Common Lab Research Infrastructure for the Arts and Humanities',
  tagline: 'The Digital Infrastructure for Arts and Humanities in the Netherlands',
  description:
    'CLARIAH-NL is the national digital infrastructure for the Arts and Humanities in the Netherlands, providing access to datasets, tools and secure environments for research.',
  linkedin: 'https://nl.linkedin.com/company/clariah',
  zenodo: 'https://zenodo.org/communities/clariah/records?q=&l=list&p=1&s=10&sort=newest',
  github: 'https://github.com/CLARIAH',
  contactEmail: 'info@clariah.nl',
  // Public, read-only CLARIAH MCP server (mcp/ in this repo). Test host: Cloudflare Workers; production
  // will move to SURF (then only this address changes). Undefined hides the connector instructions on /ai/.
  mcpUrl: 'https://clariah-mcp.clariah-mcp.workers.dev/mcp' as string | undefined,
  // Visitor statistics (GoatCounter: no cookies, no personal data), only on clariah.nl, not on the preview.
  // The script is served from this site (public/scripts/goatcounter.v5.js, ISC licence); only the count goes to
  // GoatCounter. Undefined switches it off. Dashboard: https://clariah.goatcounter.com
  goatcounter: 'https://clariah.goatcounter.com/count' as string | undefined,
};

export type NavItem = { label: string; href: string; description?: string };
export type NavGroup = { label: string; href?: string; items?: NavItem[]; align?: 'right' };

export const nav: NavGroup[] = [
  {
    label: 'Data & Tools',
    items: [
      { label: 'Overview', href: 'resources/', description: 'What CLARIAH offers and where to find it' },
      { label: 'Core facilities', href: 'facilities/', description: 'Media Suite, SANE, Delpher and more' },
      { label: 'Labs near you', href: 'labs/', description: 'Digital humanities labs and centres for local support' },
      { label: 'Documents', href: 'resources/#documents', description: 'Reports on Zenodo and key documents' },
      { label: 'In your AI assistant', href: 'ai/', description: 'Ask Claude, ChatGPT, Lumo… about CLARIAH' },
    ],
  },
  {
    label: 'Learn',
    items: [
      { label: 'Education & training', href: 'learn/', description: 'Teaching and training with CLARIAH' },
      { label: 'Summer School', href: 'learn/summer-school/', description: 'A yearly hands-on programme in Amsterdam' },
      { label: 'Teaching materials', href: 'learn/#materials', description: 'Tutorials and resources on Zenodo' },
      { label: 'Workshops', href: 'learn/#workshops', description: 'Off-the-shelf workshops for your course' },
    ],
  },
  {
    label: 'Projects',
    items: [
      { label: 'Overview', href: 'projects/', description: 'Programmes, projects and work areas' },
      { label: 'CLARIAH in SSHOC-NL', href: 'projects/sshoc-nl/' },
      { label: 'CLARIAH in the Macroscope', href: 'projects/macroscope/' },
      { label: 'PDI-SSH projects', href: 'projects/pdi-ssh/' },
    ],
  },
  { label: 'Publications', href: 'publications/' },
  {
    label: 'News & Events',
    items: [
      { label: 'News', href: 'news/' },
      { label: 'Stories', href: 'stories/', description: 'Interviews from the CLARIAH community' },
      { label: 'Events', href: 'events/' },
      { label: 'Newsletter', href: 'newsletter/' },
    ],
  },
  {
    label: 'Fellowships & Funding',
    items: [
      { label: 'Fellowships', href: 'fellows/', description: 'Time and funding to work with CLARIAH' },
      { label: 'Funding opportunities', href: 'funding/', description: 'Open and upcoming calls' },
      { label: 'Support for proposals', href: 'funding/#support', description: 'How CLARIAH can help' },
    ],
  },
  {
    label: 'About',
    align: 'right',
    items: [
      { label: 'About CLARIAH', href: 'about/' },
      { label: 'Organisation', href: 'about/organisation/' },
      { label: 'Strategic agenda', href: 'about/strategy/' },
      { label: 'Key documents', href: 'about/documents/' },
      { label: 'Partners', href: 'about/partners/' },
    ],
  },
];
