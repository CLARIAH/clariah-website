"""Harvest CLARIAH Facility Profiles for the core facilities.

For every facility in src/content/facilities/*.md with a `profile:` URL, fetch the profile,
validate it against docs/facility-profile/facility-profile.schema.json, and store the last valid
copy in src/data/profiles/<facility-id>.json. The site build reads only these cached copies.

Differences between the website's own facility entry and the profile are REPORTED, never
"fixed": the facility is the authoritative source (spec: docs/facility-profile/README.md).

Usage (from the repo root):
    python3 scripts/harvest_profiles.py
    python3 scripts/harvest_profiles.py --local media-suite=../../mediasuite-knowledge-base/profile/clariah-facility.json

--local reads a profile from a file instead of its URL (for pilots before the profile is published).
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FAC_DIR = ROOT / 'src' / 'content' / 'facilities'
OUT_DIR = ROOT / 'src' / 'data' / 'profiles'
SCHEMA = ROOT / 'docs' / 'facility-profile' / 'facility-profile.schema.json'
TADIRAH = 'https://vocabs.dariah.eu/tadirah/'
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
    args = ap.parse_args()
    local = dict(x.split('=', 1) for x in args.local)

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
        try:
            prof = json.loads(Path(source).read_text()) if fid in local else fetch(source)
        except Exception as e:  # keep the last valid copy
            print(f'  ERROR {e}; keeping cached copy' if (OUT_DIR / f'{fid}.json').exists() else f'  ERROR {e}')
            report[fid] = {'status': 'unreachable'}
            continue
        errors = list(validator.iter_errors(prof))
        if errors:
            for e in errors[:10]:
                print(f'  INVALID {"/".join(map(str, e.path))}: {e.message}')
            report[fid] = {'status': 'invalid', 'errors': len(errors)}
            continue
        diffs = compare(fid, site, prof)
        prof['_harvest'] = {'source': site['profile'] or source, 'valid': True, 'differences': diffs}
        (OUT_DIR / f'{fid}.json').write_text(json.dumps(prof, ensure_ascii=False, indent=1) + '\n')
        report[fid] = {'status': 'ok', 'differences': len(diffs)}
        print(f'  ok ({len(prof.get("hasPart", []))} components, {len(prof.get("clariah:providesAccessTo", []))} collections)')
    print(json.dumps(report))
    sys.exit(1 if any(r['status'] == 'invalid' for r in report.values()) else 0)


if __name__ == '__main__':
    main()
