"""Harvest CLARIAH Facility Profiles for the core facilities.

For every facility in registry/data/facilities/*.md with a `profile:` URL, fetch the profile,
validate it against docs/facility-profile/facility-profile.schema.json, and store the last valid
copy in src/data/profiles/<facility-id>.json. The site build reads only these cached copies.

Differences between the website's own facility entry and the profile are REPORTED, never
"fixed": the facility is the authoritative source (spec: docs/facility-profile/README.md).

Usage (from the repo root):
    python3 scripts/harvest_profiles.py
    python3 scripts/harvest_profiles.py --local media-suite=../../mediasuite-knowledge-base/profile/clariah-facility.json

--local reads a profile from a file instead of its URL (for pilots before the profile is published).

Staleness (spec: docs/facility-profile/README.md, "Staleness policy"):
- every harvest records `_harvest.harvested` (last successful fetch) and `_harvest.status`;
- when a source is unreachable or invalid, the cached copy keeps its old `harvested` date and gets
  `status` and `failing_since`; the site falls back to its own entry after 90 days without a
  successful harvest, and flags profiles whose `dateModified` is older than 6 months;
- harvest state survives between CI runs in --state (restored by actions/cache), so `failing_since`
  is accurate even though the nightly build does not commit the refreshed cache.
- in GitHub Actions, problems are reported as ::warning:: annotations and in the job summary.
"""
import argparse
import os
from datetime import datetime, timezone
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FAC_DIR = ROOT / 'registry' / 'data' / 'facilities'  # CLARIAH registry (symlink or CI checkout)
OUT_DIR = ROOT / 'src' / 'data' / 'profiles'
SCHEMA = ROOT / 'docs' / 'facility-profile' / 'facility-profile.schema.json'
TADIRAH = 'https://vocabs.dariah.eu/tadirah/'
REVIEW_MAX_DAYS = 183      # profile not reviewed by the facility for ~6 months -> warning
FAILING_MAX_DAYS = 90      # no successful harvest for 3 months -> site falls back to its own entry
GHA = os.environ.get('GITHUB_ACTIONS') == 'true'


def now():
    return datetime.now(timezone.utc).replace(microsecond=0)


def days_since(iso):
    d = datetime.fromisoformat(iso)
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return (now() - d).days


def warn(msg, notes):
    notes.append(msg)
    print(f'::warning title=Facility profile::{msg}' if GHA else f'  WARNING {msg}')
KIND = {
    'clariah:ResearchEnvironment': 'research-environment',
    'clariah:InfrastructureService': 'infrastructure-service',
    'clariah:Repository': 'repository',
    'clariah:Catalogue': 'catalogue',
    'clariah:Dataset': 'dataset',
}


def frontmatter(path):
    text = path.read_text()
    fm = text.split('\n---', 1)[0]
    def get(key):
        m = re.search(rf'^{key}:\s*(.+)$', fm, re.M)
        return m.group(1).strip().strip('"') if m else None
    def get_list(key):
        v = get(key)
        return [x.strip().strip('"') for x in v.strip('[]').split(',') if x.strip()] if v else []
    return {'profile': get('profile'), 'url': get('url'), 'kind': get('kind'),
            'access': get('access'), 'activities': get_list('activities')}


def fetch(url):
    r = subprocess.run(['curl', '-sfL', '-m', '30', '-H', 'Accept: application/ld+json, application/json', url],
                       capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f'could not fetch {url} (curl exit {r.returncode})')
    return json.loads(r.stdout)


def compare(fid, site, prof):
    """Report differences between the website entry and the profile."""
    diffs = []
    if site['url'] and prof.get('url') and site['url'].rstrip('/') != prof['url'].rstrip('/'):
        diffs.append(f"url: site={site['url']} profile={prof['url']}")
    if site['kind'] and KIND.get(prof.get('additionalType')) != site['kind']:
        diffs.append(f"kind: site={site['kind']} profile={prof.get('additionalType')}")
    if site['access'] and prof.get('clariah:accessLevel') != site['access']:
        diffs.append(f"access: site={site['access']} profile={prof.get('clariah:accessLevel')}")
    top = {k['@id'].replace(TADIRAH, '') for k in prof.get('keywords', [])}
    missing = [a for a in site['activities'] if a not in top]
    if missing:
        diffs.append(f"activities on site but not in profile: {missing}")
    for d in diffs:
        print(f'  DIFF {fid}: {d}')
    return diffs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--local', action='append', default=[], help='id=path: read profile from a file')
    ap.add_argument('--state', help='JSON file with harvest state kept between runs (CI cache)')
    args = ap.parse_args()
    local = dict(x.split('=', 1) for x in args.local)
    state = json.loads(Path(args.state).read_text()) if args.state and Path(args.state).exists() else {}
    notes = []

    import jsonschema
    validator = jsonschema.Draft202012Validator(json.loads(SCHEMA.read_text()))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    report = {}
    for md in sorted(FAC_DIR.glob('[!_]*.md')):
        fid = md.stem
        site = frontmatter(md)
        if not site['profile'] and fid not in local:
            continue
        source = local.get(fid) or site['profile']
        print(f'{fid}: {source}')
        st = state.setdefault(fid, {})
        st['last_checked'] = now().isoformat()
        try:
            prof = json.loads(Path(source).read_text()) if fid in local else fetch(source)
            errors = list(validator.iter_errors(prof))
            if errors:
                for e in errors[:10]:
                    print(f'  INVALID {"/".join(map(str, e.path))}: {e.message}')
                raise ValueError(f'profile does not validate ({len(errors)} errors)')
        except Exception as e:  # keep the last valid copy, but record that the source is failing
            status = 'invalid' if isinstance(e, ValueError) else 'unreachable'
            failing(fid, site, status, str(e), st, notes)
            report[fid] = {'status': status}
            continue
        diffs = compare(fid, site, prof)
        ts = now().isoformat()
        st.update({'last_success': ts, 'status': 'ok'})
        st.pop('failing_since', None)
        prof['_harvest'] = {'source': site['profile'] or source, 'status': 'ok', 'harvested': ts, 'differences': diffs}
        write(fid, prof)
        age = days_since(prof['dateModified'])
        if age > REVIEW_MAX_DAYS:
            warn(f'{fid}: profile last reviewed {prof["dateModified"]} ({age} days ago); ask the facility to review it', notes)
        report[fid] = {'status': 'ok', 'differences': len(diffs)}
        print(f'  ok ({len(prof.get("hasPart", []))} components, {len(prof.get("clariah:providesAccessTo", []))} collections)')

    if args.state:
        Path(args.state).parent.mkdir(parents=True, exist_ok=True)
        Path(args.state).write_text(json.dumps(state, indent=1) + '\n')
    summary(report, notes)
    print(json.dumps(report))
    # Problems at a facility must not break the site build; the site handles them (see spec).
    sys.exit(0)


def write(fid, prof):
    (OUT_DIR / f'{fid}.json').write_text(json.dumps(prof, ensure_ascii=False, indent=1) + '\n')


def failing(fid, site, status, error, st, notes):
    """Source unreachable or invalid: annotate the cached copy (if any) without touching its content."""
    cached = OUT_DIR / f'{fid}.json'
    if not cached.exists():
        warn(f'{fid}: {status} ({error}); no cached copy, the site uses its own entry', notes)
        return
    prof = json.loads(cached.read_text())
    h = prof.setdefault('_harvest', {})
    # last successful harvest: from the persistent state if we have it, else from the cached copy
    last = st.get('last_success') or h.get('harvested') or h.get('failing_since') or now().isoformat()
    since = st.get('failing_since') or h.get('failing_since') or now().isoformat()
    h.update({'status': status, 'harvested': last, 'failing_since': since, 'error': error[:200]})
    st.update({'status': status, 'last_success': last, 'failing_since': since})
    write(fid, prof)
    left = FAILING_MAX_DAYS - days_since(last)
    warn(f'{fid}: profile {status} since {since[:10]} ({error[:120]}); '
         + (f'showing cached copy for {left} more days' if left > 0 else 'site now uses its own entry'), notes)


def summary(report, notes):
    path = os.environ.get('GITHUB_STEP_SUMMARY')
    if not path:
        return
    lines = ['## Facility profiles', '', '| Facility | Status |', '|---|---|']
    lines += [f'| {k} | {v["status"]} |' for k, v in report.items()]
    if notes:
        lines += ['', '### Needs attention', ''] + [f'- {n}' for n in notes]
    with open(path, 'a') as f:
        f.write('\n'.join(lines) + '\n')


if __name__ == '__main__':
    main()
