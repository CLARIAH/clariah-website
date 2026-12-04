// Cached CLARIAH Facility Profiles (src/data/profiles/<facility-id>.json), harvested by
// scripts/harvest_profiles.py. The profile is the authoritative description of a facility;
// the website adds only portfolio context. Spec: docs/facility-profile/README.md
type Term = { '@id': string; name?: string };
type Part = { '@id'?: string; additionalType: string; name: string; description?: string; url?: string; keywords?: Term[]; 'clariah:serviceStatus'?: string };
type Collection = { '@id'?: string; name: string; description?: string; url?: string; 'dcterms:accessRights'?: string; license?: string; sameAs?: string[] };
type Workflow = { '@id'?: string; name: string; description?: string; url?: string; 'clariah:workflowStatus'?: string };
type Mcp = { name: string; transport: string; endpoint?: string; codeRepository?: string; tools?: string[] };

export type Profile = {
  '@context': unknown;
  '@id': string;
  '@type': string;
  additionalType: string;
  name: string;
  description: string;
  url: string;
  provider: { name: string; url: string; identifier?: string };
  keywords: Term[];
  'clariah:accessLevel': 'open' | 'login' | 'restricted';
  conditionsOfAccess?: string;
  dateModified: string;
  sdDatePublished?: string;
  audience?: { audienceType?: string };
  featureList?: string[];
  softwareHelp?: { url: string };
  contactPoint?: { email?: string; url?: string };
  'clariah:serviceStatus'?: string;
  isBasedOn?: string[];
  'clariah:providesAccessTo'?: Collection[];
  hasPart?: Part[];
  'clariah:workflows'?: Workflow[];
  'clariah:mcpServer'?: Mcp[];
  potentialAction?: { name?: string; target: string }[];
  _harvest?: { source: string; valid: boolean; differences: string[] };
};

const files = import.meta.glob<Profile>('../data/profiles/*.json', { eager: true, import: 'default' });
const profiles = new Map<string, Profile>(
  Object.entries(files).map(([path, p]) => [path.split('/').pop()!.replace(/\.json$/, ''), p])
);

export const getProfile = (facilityId: string) => profiles.get(facilityId);
export const allProfiles = () => profiles;

/** The profile without harvest bookkeeping, as published by the facility. */
export function publishedProfile(p: Profile) {
  const { _harvest, ...rest } = p;
  return rest;
}

export const accessRightLabel = (uri?: string) =>
  !uri ? undefined : uri.endsWith('/PUBLIC') ? 'Open' : uri.endsWith('/RESTRICTED') ? 'Restricted' : uri.endsWith('/NON_PUBLIC') ? 'Not public' : undefined;
