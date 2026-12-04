// Mirror of a facility's CLARIAH Facility Profile, as last harvested (without harvest bookkeeping).
// The authoritative copy lives at the facility; see `_harvest.source` in src/data/profiles/.
import type { APIRoute } from 'astro';
import { allProfiles, publishedProfile, type Profile } from '../../../lib/profiles';

export function getStaticPaths() {
  return [...allProfiles().entries()].map(([id, profile]) => ({ params: { id }, props: { profile } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(publishedProfile(props.profile as Profile), null, 1), {
    headers: { 'Content-Type': 'application/ld+json; charset=utf-8' },
  });
