"""Harvest CLARIAH-related publications from OpenAlex.

Usage (from the repo root):
    python3 scripts/harvest_publications.py

Writes:
  src/data/publications.json   entries shown on the Publications page (tiers T1 and T2)
  scripts/candidates.json      fulltext-only mentions (T3), for manual review; not shown

Tiers
  T1  "CLARIAH" in the title or abstract, with a Dutch affiliation or the Netherlands named
      (other national CLARIAHs such as CLARIAH-AT/-CM/-DE go to candidates)
  T2  acknowledges a CLARIAH grant in the full text: CLARIAH-PLUS (NWO 184.034.023),
      SSHOC-NL (NWO 184.036.020) or the Macroscope (NWO 184.037.001)
  T3  mentions CLARIAH somewhere in the full text only (review before promoting)

Curation
  scripts/publications_exclude.txt  one DOI or OpenAlex ID per line: never show
  scripts/publications_include.txt  one DOI or OpenAlex ID per line: promote from T3 to shown
"""
import json, os, re, subprocess, sys, time, urllib.parse
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = 'https://api.openalex.org/works'
KEEP_TYPES = {'article', 'book-chapter', 'book', 'preprint', 'dissertation', 'report', 'review', 'other'}


def get(params):
    url = API + '?' + urllib.parse.urlencode(params)
    for attempt in range(5):
        r = subprocess.run(['curl', '-sf', '--retry', '3', '-A', 'clariah-website-harvester', url], capture_output=True)
        if r.returncode == 0:
            return json.loads(r.stdout)
        time.sleep(2 * (attempt + 1))
    raise RuntimeError(f'OpenAlex request failed: {url}')


def harvest(filter_str):
    # Page-based paging (cursor paging requires an API key). OpenAlex allows
    # basic paging up to 10,000 results, which is plenty here.
    page, items = 1, []
    while True:
        data = get({'filter': filter_str, 'per_page': 200, 'page': page,
                    'select': 'id,doi,title,publication_year,type,authorships,primary_location,language,abstract_inverted_index'})
        items += data['results']
        if len(data['results']) < 200 or len(items) >= data['meta']['count']:
            break
        page += 1
        time.sleep(0.2)
    return items


def read_list(name):
    p = os.path.join(ROOT, 'scripts', name)
    if not os.path.exists(p):
        return set()
    return {l.strip().lower() for l in open(p) if l.strip() and not l.startswith('#')}


FOREIGN = re.compile(r'CLARIAH[- ](DE|AT|CM|ES|CZ|IT|VL|HiTZ|PT|FR)\b', re.I)
NL_TEXT = re.compile(r'CLARIAH[- ]?NL|CLARIAH[- ]?(CORE|PLUS|SEED)|Netherlands|Dutch|Nederland|Nederlands', re.I)


def abstract(w):
    inv = w.get('abstract_inverted_index') or {}
    pos = sorted((i, word) for word, idx in inv.items() for i in idx)
    return ' '.join(word for _, word in pos)


def is_dutch(w):
    """CLARIAH-NL relevance: a Dutch affiliation, or the Netherlands named in title/abstract."""
    for a in w.get('authorships') or []:
        if 'NL' in (a.get('countries') or []):
            return True
        if any((i or {}).get('country_code') == 'NL' for i in a.get('institutions') or []):
            return True
    return bool(NL_TEXT.search((w.get('title') or '') + ' ' + abstract(w)))


def norm(w, tier):
    doi = (w.get('doi') or '').replace('https://doi.org/', '')
    loc = w.get('primary_location') or {}
    src = (loc.get('source') or {}).get('display_name') or ''
    authors = [a['author']['display_name'] for a in (w.get('authorships') or []) if a.get('author')]
    return {
        'title': (w.get('title') or '').strip(),
        'authors': ', '.join(authors[:6]) + (' et al.' if len(authors) > 6 else ''),
        'year': w.get('publication_year'),
        'doi': doi,
        'url': loc.get('landing_page_url') or (f'https://doi.org/{doi}' if doi else w['id']),
        'venue': src,
        'type': w.get('type'),
        'openalex': w['id'],
        'source': 'OpenAlex',
        'tier': tier,
    }


def main():
    exclude, include = read_list('publications_exclude.txt'), read_list('publications_include.txt')
    seen, seen_titles, shown, candidates = set(), set(), [], []

    def key(e):
        return (e['doi'] or e['openalex']).lower()

    batches = [
        ('T1', 'title_and_abstract.search:CLARIAH'),
        ('T2', 'fulltext.search:"184.034.023"'),   # CLARIAH-PLUS
        ('T2', 'fulltext.search:"184.036.020"'),   # SSHOC-NL
        ('T2', 'fulltext.search:"184.037.001"'),   # The Macroscope
        ('T3', 'fulltext.search:CLARIAH'),
    ]
    for tier, flt in batches:
        works = harvest(flt)
        print(f'{tier}: {len(works)} works', file=sys.stderr)
        for w in works:
            e = norm(w, tier)
            k = key(e)
            if not e['title'] or k in seen or e['type'] not in KEEP_TYPES:
                continue
            if k in exclude or e['openalex'].lower() in exclude:
                continue
            t = re.sub(r'[^a-z0-9]', '', e['title'].lower())
            if t in seen_titles:
                continue
            seen.add(k)
            seen_titles.add(t)
            if FOREIGN.search(e['title']):
                candidates.append(e)
                continue
            promoted = k in include or e['openalex'].lower() in include
            if promoted or (tier != 'T3' and (tier == 'T2' or is_dutch(w))):
                shown.append(e)
            else:
                candidates.append(e)

    shown.sort(key=lambda e: (-(e['year'] or 0), e['title'].lower()))
    candidates.sort(key=lambda e: (-(e['year'] or 0), e['title'].lower()))
    stamp = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    with open(os.path.join(ROOT, 'src', 'data', 'publications.json'), 'w') as f:
        json.dump({'harvested': stamp, 'items': shown}, f, ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, 'scripts', 'candidates.json'), 'w') as f:
        json.dump(candidates, f, ensure_ascii=False, indent=1)
    print(f'shown: {len(shown)}, candidates: {len(candidates)}', file=sys.stderr)


if __name__ == '__main__':
    main()
