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
  _harvest?: { source: string; status?: 'ok' | 'unreachable' | 'invalid'; harvested?: string; failing_since?: string; differences: string[] };
};

// Staleness policy (spec: docs/facility-profile/README.md). Evaluated at build time; the site rebuilds nightly.
export const REVIEW_MAX_DAYS = 183; // not reviewed by the facility for ~6 months -> visible notice
export const FAILING_MAX_DAYS = 90; // no successful harvest for 3 months -> use the website's own entry

const files = import.meta.glob<Profile>('../data/profiles/*.json', { eager: true, import: 'default' });
const cached = new Map<string, Profile>(
  Object.entries(files).map(([path, p]) => [path.split('/').pop()!.replace(/\.json$/, ''), p])
);

const daysSince = (iso?: string) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000) : 0);

export type ProfileHealth = {
  /** The cached profile is used for this facility. */
  usable: boolean;
  /** The facility has not reviewed its profile for more than REVIEW_MAX_DAYS. */
  reviewOverdue: boolean;
  /** The source could not be harvested at the last attempt. */
  failing: boolean;
  /** Days since the last successful harvest. */
  harvestAge: number;
  status?: string;
  failingSince?: string;
};

export function profileHealth(facilityId: string): ProfileHealth | undefined {
  const p = cached.get(facilityId);
  if (!p) return undefined;
  const h = p._harvest;
  const failing = !!h?.status && h.status !== 'ok';
  const harvestAge = daysSince(h?.harvested);
  return {
    usable: !(failing && harvestAge > FAILING_MAX_DAYS),
    reviewOverdue: daysSince(p.dateModified) > REVIEW_MAX_DAYS,
    failing,
    harvestAge,
    status: h?.status,
    failingSince: h?.failing_since,
  };
}

const profiles = new Map([...cached].filter(([id]) => profileHealth(id)!.usable));

/** The facility's profile, if there is one that is still usable under the staleness policy. */
export const getProfile = (facilityId: string) => profiles.get(facilityId);
export const allProfiles = () => profiles;

/** The profile without harvest bookkeeping, as published by the facility. */
export function publishedProfile(p: Profile) {
  const { _harvest, ...rest } = p;
  return rest;
}

export const accessRightLabel = (uri?: string) =>
  !uri ? undefined : uri.endsWith('/PUBLIC') ? 'Open' : uri.endsWith('/RESTRICTED') ? 'Restricted' : uri.endsWith('/NON_PUBLIC') ? 'Not public' : undefined;
