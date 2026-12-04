// Core facilities of the CLARIAH infrastructure (first version, based on the Roadmap 2027–2032, theme E).
// category:
//   "thematic"  – facilities for a research domain (media, text, language…)
//   "generic"   – shared services for all humanities research (storage, compute, secure analysis)
//   "discovery" – catalogues and registries to find data, tools and vocabularies
// Logos (optional) go in /public/images/facilities/.

export type Facility = {
  name: string;
  host: string;
  category: 'thematic' | 'generic' | 'discovery';
  domain?: string;            // e.g. "Media and audiovisual research"
  summary: string;            // one sentence: what it is
  canDo: string[];            // what researchers can do with it
  url: string;
  logo?: string;
};

export const facilityCategories = {
  thematic: { label: 'Thematic facilities', text: 'Services built around the collections and methods of a research domain.' },
  generic: { label: 'Generic facilities', text: 'Shared services for storing, computing on and securely analysing data.' },
  discovery: { label: 'Finding data and tools', text: 'Catalogues and registries to find datasets, tools and vocabularies.' },
} as const;

export const facilities: Facility[] = [
  {
    name: 'Media Suite',
    host: 'Netherlands Institute for Sound & Vision',
    category: 'thematic',
    domain: 'Media and audiovisual research',
    summary: 'A research environment for exploring and analysing audiovisual and related collections.',
    canDo: [
      'Search and explore radio, television, film and oral history collections from Sound & Vision, Eye, KB and DANS',
      'Annotate and compare programmes, and build personal collections',
      'Use automatic speech recognition transcripts to search spoken content',
      'Work with notebooks and data stories on the collections',
    ],
    url: 'https://mediasuite.clariah.nl/',
  },
  {
    name: 'Delpher',
    host: 'KB, National Library of the Netherlands',
    category: 'thematic',
    domain: 'Text and historical sources',
    summary: 'Full-text access to millions of digitised Dutch newspapers, books and magazines.',
    canDo: [
      'Search historical newspapers, books and periodicals from the 15th century onwards',
      'Download texts and data for computational analysis',
      'Trace how words, people and events appear in print over time',
    ],
    url: 'https://www.delpher.nl/',
  },
  {
    name: 'Galahad',
    host: 'Dutch Language Institute (INT)',
    category: 'thematic',
    domain: 'Language and historical Dutch',
    summary: 'A platform for linguistic enrichment of (historical) Dutch texts.',
    canDo: [
      'Add part-of-speech tags and lemmas to your own texts',
      'Compare and evaluate taggers for different periods of Dutch',
      'Prepare corpora for linguistic and textual research',
    ],
    url: 'https://portal.clarin.ivdnt.org/galahad',
  },
  {
    name: 'Nederlab',
    host: 'KNAW Humanities Cluster and partners',
    category: 'thematic',
    domain: 'Language, literature and history',
    summary: 'One search environment for digitised Dutch texts from the Middle Ages to the present.',
    canDo: [
      'Search large collections of historical Dutch texts in one place',
      'Study the use of words and expressions across centuries',
      'Combine linguistic annotations with metadata such as time and genre',
    ],
    url: 'https://www.nederlab.nl/',
  },
  {
    name: 'SANE',
    host: 'SURF, with ODISSEI and CLARIAH',
    category: 'generic',
    summary: 'A Secure ANalysis Environment for working with sensitive or protected data.',
    canDo: [
      'Analyse sensitive or copyrighted data without the data leaving the environment',
      'Let the data holder stay in control: outputs are checked before release',
      'Run your code on data you cannot see (“blind” mode) when full access is not possible',
    ],
    url: 'https://odissei-data.nl/en/using-odissei/secure-analysis-network-sane/',
  },
  {
    name: 'DANS Data Station Social Sciences and Humanities',
    host: 'DANS',
    category: 'generic',
    summary: 'A trusted repository for depositing and finding research data in the social sciences and humanities.',
    canDo: [
      'Deposit and publish your research data with a persistent identifier (DOI)',
      'Find and reuse datasets from other researchers',
      'Archive data for the long term in a CoreTrustSeal-certified repository',
    ],
    url: 'https://ssh.datastations.nl/',
  },
  {
    name: 'SURF Research Cloud',
    host: 'SURF',
    category: 'generic',
    summary: 'Ready-to-use virtual research environments with computing power and storage.',
    canDo: [
      'Start a virtual machine with tools such as Jupyter or RStudio in a few clicks',
      'Get computing power and GPUs for large-scale analysis or AI',
      'Collaborate with colleagues in a shared workspace',
    ],
    url: 'https://www.surf.nl/en/services/surf-research-cloud',
  },
  {
    name: 'AnnoRepo and TextRepo',
    host: 'KNAW Humanities Cluster',
    category: 'generic',
    summary: 'Services for storing texts and the annotations made on them, using open standards.',
    canDo: [
      'Store different versions of texts and transcriptions',
      'Store and share annotations following the W3C Web Annotation standard',
      'Build digital editions and enrichments that others can reuse',
    ],
    url: 'https://github.com/knaw-huc/annorepo',
  },
  {
    name: 'NDE Dataset Register',
    host: 'Dutch Digital Heritage Network (NDE)',
    category: 'discovery',
    summary: 'A register of datasets from Dutch heritage institutions.',
    canDo: [
      'Find datasets of archives, libraries and museums in the Netherlands',
      'See licences and how to access the data',
      'Register your own dataset so others can find it',
    ],
    url: 'https://datasetregister.netwerkdigitaalerfgoed.nl/',
  },
  {
    name: 'NDE Network of Terms',
    host: 'Dutch Digital Heritage Network (NDE)',
    category: 'discovery',
    summary: 'One place to search terms from many thesauri and reference lists used in the heritage sector.',
    canDo: [
      'Find persons, places, concepts and subjects in shared vocabularies',
      'Link your data to the same terms that heritage institutions use',
    ],
    url: 'https://termennetwerk.netwerkdigitaalerfgoed.nl/',
  },
  {
    name: 'CLARIN Virtual Language Observatory',
    host: 'CLARIN ERIC',
    category: 'discovery',
    summary: 'A European catalogue of language resources and tools.',
    canDo: [
      'Find corpora, lexicons and speech collections from across Europe',
      'Discover tools for processing language data',
    ],
    url: 'https://vlo.clarin.eu/',
  },
  {
    name: 'SSH Open Marketplace',
    host: 'EOSC / SSHOC',
    category: 'discovery',
    summary: 'A European discovery portal for tools, services, training materials and workflows in the social sciences and humanities.',
    canDo: [
      'Find tools and services for your research method',
      'Discover step-by-step workflows and training materials',
    ],
    url: 'https://marketplace.sshopencloud.eu/',
  },
];
