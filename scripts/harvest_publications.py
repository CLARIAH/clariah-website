"""Collect CLARIAH-related publications: facility lists + CLARIAH's own searches + CLARIAH's decisions.

Usage (from the repo root):
    python3 scripts/harvest_publications.py
    python3 scripts/harvest_publications.py --local media-suite=../../mediasuite-publication-search/clariah-publications.json

How the list is organised (docs/publications/README.md):
  1. Facility lists   Core facilities publish their own checked list (CLARIAH Publication List). The URL is the
                      facility's `publications` field in the registry, or `clariah:publications` in its
                      Facility Profile. --local id=path reads a list from a file (pilots).
  2. Searches         src/data/publication-searches.yml (Pages CMS): CLARIAH's own searches in OpenAlex,
                      OpenAIRE, Semantic Scholar and CORE. `show: auto` → on the site, labelled "not yet
                      checked"; `show: review` → scripts/candidates.json only.
  3. Decisions        src/data/publication-decisions.yml (Pages CMS): verified / rejected, by CLARIAH.
                      Always wins. Rejected publications stay in the register so searches don't bring them back.

Writes:
  src/data/publications.json          shown on the Publications page and in /api/publications.json,
                                      with provenance (which search or list found each publication)
  src/data/publication-lists/<id>.json  last good copy of each facility list (fallback when a source fails)
  scripts/candidates.json             found by review-only searches, not decided yet (for checking)

Optional API keys (environment): OPENALEX_API_KEY, SEMANTIC_SCHOLAR_API_KEY, CORE_API_KEY. Without a key, OpenAlex
and Semantic Scholar are used within their free daily limits (full-text searches in OpenAlex are expensive: a few
runs a day exhaust the free budget) and CORE is skipped. A search that fails reuses its results from the last run.
"""
import argparse, json, os, re, subprocess, sys, time, urllib.parse
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'src' / 'data'
REGISTRY = ROOT / 'registry' / 'data' / 'facilities'
LIST_CACHE = DATA / 'publication-lists'
KEEP_TYPES = {'article', 'book-chapter', 'book', 'preprint', 'dissertation', 'report', 'review', 'other'}
SPEC = 'clariah-publication-list/0.1'
UA = 'clariah-website-harvester'

FOREIGN = re.compile(r'\b(FIN-CLARIAH|CLARIAH[- ](DE|AT|CM|ES|CZ|IT|VL|HiTZ|PT|FR|FI))\b', re.I)
NL_TEXT = re.compile(r'CLARIAH[- ]?NL|CLARIAH[- ]?(CORE|PLUS|SEED)|Netherlands|Dutch|Nederland|Nederlands', re.I)


def log(*a):
    print(*a, file=sys.stderr)


def fetch(url, headers=(), tries=4, wait=2):
    """GET JSON via curl. Returns None on failure (the caller decides what that means)."""
    cmd = ['curl', '-s', '-L', '--max-time', '60', '-A', UA, '-w', '\n%{http_code} %header{retry-after}', url]
    for h in headers:
        cmd[1:1] = ['-H', h]
    for attempt in range(tries):
        r = subprocess.run(cmd, capture_output=True, text=True)
        body, _, tail = r.stdout.rpartition('\n')
        code, _, retry_after = tail.partition(' ')
        if code == '200':
            try:
                return json.loads(body)
            except json.JSONDecodeError:
                return None
        if code == '429' and retry_after.strip().isdigit() and int(retry_after) > 120:
            log(f'    rate limit reached; the source asks to wait {int(retry_after) // 3600} h: {url}')
            return None
        if code not in ('429', '500', '502', '503', '504', ''):
            log(f'    HTTP {code}: {url}')
            return None
        time.sleep(wait * (attempt + 1) * (5 if code == '429' else 1))
    log(f'    gave up: {url}')
    return None


def norm_doi(d):
    d = (d or '').strip().lower()
    return re.sub(r'^(https?://(dx\.)?doi\.org/|doi:)', '', d)


def title_key(t):
    return re.sub(r'[^a-z0-9]', '', (t or '').lower())


def record(title, authors, year, doi='', url='', venue='', type_='', openalex='', source='', nl=None):
    doi = norm_doi(doi)
    if isinstance(authors, list):
        authors = ', '.join(authors[:6]) + (' et al.' if len(authors) > 6 else '')
    try:
        year = int(str(year)[:4]) if year else None
    except ValueError:
        year = None
    return {
        'title': (title or '').strip(), 'authors': authors or '', 'year': year, 'doi': doi,
        'url': url or (f'https://doi.org/{doi}' if doi else openalex), 'venue': venue or '',
        'type': type_ or '', 'openalex': openalex or '', 'source': source, '_nl': nl,
    }


# ─────────────────────────────── Sources ───────────────────────────────

def phrase(t):
    return f'"{t}"' if re.search(r'[\s.]', t) else t


def openalex_filter(s):
    if s.get('filter'):
        f = s['filter']
    else:
        where, t = s.get('where', 'any'), str(s['terms'])
        f = {
            'title_abstract': f'title_and_abstract.search:{phrase(t)}',
            'fulltext': f'fulltext.search:{phrase(t)}',
            'award': f'awards.funder_award_id:{t}',
            'any': f'default.search:{phrase(t)}',
        }[where]
    if s.get('from_year'):
        f += f",from_publication_date:{s['from_year']}-01-01"
    return f


def abstract(w):
    inv = w.get('abstract_inverted_index') or {}
    return ' '.join(word for _, word in sorted((i, word) for word, idx in inv.items() for i in idx))


def openalex_nl(w):
    for a in w.get('authorships') or []:
        if 'NL' in (a.get('countries') or []):
            return True
        if any((i or {}).get('country_code') == 'NL' for i in a.get('institutions') or []):
            return True
    return bool(NL_TEXT.search((w.get('title') or '') + ' ' + abstract(w)))


def run_openalex(s):
    flt = openalex_filter(s)
    api = 'https://api.openalex.org/works?' + urllib.parse.urlencode({'filter': flt})
    key = os.environ.get('OPENALEX_API_KEY')
    page, out, total = 1, [], None
    while True:
        data = fetch(api + '&' + urllib.parse.urlencode({**({'api_key': key} if key else {}),
            'per_page': 200, 'page': page,
            'select': 'id,doi,title,publication_year,type,authorships,primary_location,abstract_inverted_index'}))
        if data is None:
            return None, api, total
        total = data['meta']['count']
        for w in data['results']:
            if w.get('type') not in KEEP_TYPES:
                continue
            loc = w.get('primary_location') or {}
            authors = [a['author']['display_name'] for a in (w.get('authorships') or []) if a.get('author')]
            out.append(record(w.get('title'), authors, w.get('publication_year'), w.get('doi'),
                              loc.get('landing_page_url'), (loc.get('source') or {}).get('display_name'),
                              w.get('type'), w['id'], 'OpenAlex', openalex_nl(w)))
        if len(data['results']) < 200 or page * 200 >= total or page >= 50:
            return out, api, total
        page += 1
        time.sleep(0.2)


def _txt(x):
    if isinstance(x, list):
        x = x[0] if x else ''
    return str(x.get('$', '') if isinstance(x, dict) else (x or '')).strip()


def _list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def run_openaire(s):
    params = {'format': 'json', 'size': 100}
    if s.get('where') == 'award':
        params.update(projectID=str(s['terms']), funder=s.get('funder', 'NWO'))
    else:
        params['keywords'] = str(s['terms'])
    if s.get('from_year'):
        params['fromDateAccepted'] = f"{s['from_year']}-01-01"
    api = 'https://api.openaire.eu/search/researchProducts?' + urllib.parse.urlencode(params)
    out, page, total = [], 1, None
    while True:
        data = fetch(f'{api}&page={page}')
        if data is None:
            return None, api, total
        resp = data.get('response') or {}
        total = int(_txt((resp.get('header') or {}).get('total')) or 0)
        hits = _list(((resp.get('results') or {}).get('result')))
        for h in hits:
            m = ((h.get('metadata') or {}).get('oaf:entity') or {}).get('oaf:result') or {}
            pids = _list(m.get('pid'))
            for inst in _list(((m.get('children') or {}).get('instance'))):
                pids += _list(inst.get('pid'))
            doi = next((_txt(p) for p in pids if isinstance(p, dict) and p.get('@classid') == 'doi'), '')
            urls = [_txt(i.get('webresource', {}).get('url')) for i in _list(((m.get('children') or {}).get('instance')))
                    if isinstance(i.get('webresource'), dict)]
            title = _txt(m.get('title'))
            if not title:
                continue
            authors = [_txt(c) for c in _list(m.get('creator'))]
            desc = _txt(m.get('description'))
            out.append(record(title, authors, _txt(m.get('dateofacceptance'))[:4], doi, urls[0] if urls else '',
                              _txt(m.get('journal')), (m.get('resulttype') or {}).get('@classid', ''), '',
                              'OpenAIRE', bool(NL_TEXT.search(title + ' ' + desc))))
        if len(hits) < 100 or page * 100 >= total or page >= 10:
            return out, api, total
        page += 1


def run_semanticscholar(s):
    key = os.environ.get('SEMANTIC_SCHOLAR_API_KEY')
    params = {'query': str(s['terms']), 'fields': 'title,year,externalIds,authors,venue,url,abstract', 'limit': 100}
    if s.get('from_year'):
        params['year'] = f"{s['from_year']}-"
    api = 'https://api.semanticscholar.org/graph/v1/paper/search?' + urllib.parse.urlencode(params)
    data = fetch(api, headers=[f'x-api-key: {key}'] if key else [], tries=4, wait=5)
    if data is None:
        return None, api, None
    out = []
    for h in data.get('data') or []:
        text = (h.get('title') or '') + ' ' + (h.get('abstract') or '')
        out.append(record(h.get('title'), [a.get('name', '') for a in h.get('authors') or []], h.get('year'),
                          (h.get('externalIds') or {}).get('DOI'), h.get('url'), h.get('venue'), '', '',
                          'Semantic Scholar', bool(NL_TEXT.search(text))))
    return out, api, data.get('total')


def run_core(s):
    key = os.environ.get('CORE_API_KEY')
    q = str(s['terms'])
    if s.get('from_year'):
        q += f" AND yearPublished>={s['from_year']}"
    api = 'https://api.core.ac.uk/v3/search/outputs?' + urllib.parse.urlencode({'q': q, 'limit': 100})
    if not key:
        log('    skipped: no CORE_API_KEY')
        return None, api, None
    data = fetch(api, headers=[f'Authorization: Bearer {key}'])
    if data is None:
        return None, api, None
    out = []
    for h in data.get('results') or []:
        text = (h.get('title') or '') + ' ' + (h.get('abstract') or '')
        out.append(record(h.get('title'), [a.get('name', '') for a in h.get('authors') or []],
                          (h.get('publishedDate') or '')[:4] or h.get('yearPublished'), h.get('doi'),
                          h.get('downloadUrl'), (h.get('publisher') or ''), '', '', 'CORE', bool(NL_TEXT.search(text))))
    return out, api, data.get('totalHits')


SOURCES = {'openalex': run_openalex, 'openaire': run_openaire, 'semanticscholar': run_semanticscholar, 'core': run_core}


# ─────────────────────────────── Facility lists ───────────────────────────────

def front_matter(path):
    text = path.read_text()
    m = re.match(r'^---\n(.*?)\n---', text, re.S)
    return yaml.safe_load(m.group(1)) if m else {}


def facility_list_urls():
    urls = {}
    for p in sorted(REGISTRY.glob('*.md')):
        if p.name.startswith('_'):
            continue
        fid, fm = p.stem, front_matter(p)
        prof = DATA / 'profiles' / f'{fid}.json'
        from_profile = json.loads(prof.read_text()).get('clariah:publications') if prof.exists() else None
        if fm.get('publications') or from_profile:
            urls[fid] = fm.get('publications') or from_profile
    return urls


def load_list(fid, source, local):
    """Read a facility's publication list; fall back to the last good copy."""
    cache = LIST_CACHE / f'{fid}.json'
    data = json.loads(Path(source).read_text()) if local else fetch(source)
    ok = isinstance(data, dict) and isinstance(data.get('items'), list)
    if ok:
        LIST_CACHE.mkdir(exist_ok=True)
        data['_fetched'] = datetime.now(timezone.utc).strftime('%Y-%m-%d')
        cache.write_text(json.dumps(data, ensure_ascii=False, indent=1))
        return data, True
    log(f'  list {fid}: could not read {source}; using cached copy' if cache.exists() else f'  list {fid}: unavailable')
    return (json.loads(cache.read_text()), False) if cache.exists() else (None, False)


# ─────────────────────────────── Main ───────────────────────────────

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--local', action='append', default=[], help='id=path: read a facility publication list from a file')
    args = ap.parse_args()
    local = dict(x.split('=', 1) for x in args.local)

    searches = [s for s in yaml.safe_load((DATA / 'publication-searches.yml').read_text())['searches']]
    reg = yaml.safe_load((DATA / 'publication-decisions.yml').read_text()) or {}
    decisions = {norm_doi(d['id']) if not str(d['id']).startswith('http') else d['id'].lower(): d
                 for d in reg.get('decisions') or []}

    pubs = {}           # key -> merged record
    by_title = {}       # title key -> key

    def key_of(r):
        return r['doi'] or (r['openalex'].lower() if r['openalex'] else 't:' + title_key(r['title']))

    def add(r):
        if not r['title']:
            return None
        k, tk = key_of(r), title_key(r['title'])
        k = k if k in pubs else by_title.get(tk, k)
        p = pubs.get(k)
        if p is None:
            # facilities: status per facility from its own list; linked: facilities named by a search
            p = pubs[k] = {**r, 'found_by': [], 'auto': False, 'categories': [], 'facilities': {}, 'linked': set(),
                           'checks': []}
            by_title[tk] = k
        else:  # fill gaps; OpenAlex metadata is the most complete
            for f in ('doi', 'venue', 'type', 'openalex', 'authors', 'year'):
                if not p.get(f) and r.get(f):
                    p[f] = r[f]
            if r['source'] == 'OpenAlex' and p['source'] != 'OpenAlex':
                p.update({f: r[f] for f in ('title', 'url', 'venue', 'source') if r.get(f)})
        return p

    # 1. Facility lists
    lists_meta, maintainers = [], {}
    urls = facility_list_urls()
    for fid in sorted(set(urls) | set(local)):
        src = local.get(fid) or urls[fid]
        data, fresh = load_list(fid, src, fid in local)
        if not data:
            lists_meta.append({'facility': fid, 'url': urls.get(fid), 'ok': False})
            continue
        maintainers[fid] = data.get('maintainer') or fid
        counts = {'verified': 0, 'rejected': 0, 'unchecked': 0}
        for it in data['items']:
            st = it.get('status', 'unchecked')
            counts[st] = counts.get(st, 0) + 1
            p = add(record(it.get('title'), it.get('authors'), it.get('year'), it.get('doi'), it.get('url'),
                           it.get('venue'), '', '', data.get('maintainer') or fid))
            if not p:
                continue
            p['found_by'].append(f'list:{fid}')
            p['facilities'][fid] = st
            if it.get('category'):
                p['categories'].append(it['category'])
            if st == 'verified':
                p['checks'].append((it.get('checked') or '', fid))
        lists_meta.append({
            'facility': fid, 'url': urls.get(fid), 'maintainer': data.get('maintainer'),
            'updated': data.get('updated'), 'complete_through': data.get('complete_through'),
            'fetched': data.get('_fetched'), 'ok': fresh, 'searches': data.get('searches', []), **counts,
        })
        log(f'  list {fid}: {counts}')

    # 2. Searches. A search that fails reuses what it found last time (previous output), so that a database
    # being down or rate-limiting never makes publications silently disappear.
    previous = []
    for f in (DATA / 'publications.json', ROOT / 'scripts' / 'candidates.json'):
        if f.exists():
            prev = json.loads(f.read_text())
            previous += prev['items'] if isinstance(prev, dict) else prev
    prev_meta = {}
    if (DATA / 'publications.json').exists():
        prev_meta = {m['id']: m for m in json.loads((DATA / 'publications.json').read_text()).get('searches', [])}
    search_meta = []
    for s in searches:
        if s.get('active') is False:
            continue
        log(f"  search {s['id']} ({s['source']})")
        results, api, total = SOURCES[s['source']](s)
        reused = results is None
        if reused:
            results = [record(e['title'], e['authors'], e['year'], e['doi'], e['url'], e['venue'], e['type'],
                              e['openalex'], e['source'], True) for e in previous if s['id'] in e.get('found_by', [])]
            total = (prev_meta.get(s['id']) or {}).get('matches')
            log(f'    failed; reusing {len(results)} results from the previous run')
        kept = 0
        for r in results or []:
            if s.get('require_nl') and (FOREIGN.search(r['title']) or r['_nl'] is False):
                continue
            p = add(r)
            if not p:
                continue
            kept += 1
            if s['id'] not in p['found_by']:
                p['found_by'].append(s['id'])
            p['categories'].append(s.get('category', 'enabled'))
            if s.get('facility') and s.get('show', 'auto') == 'auto':
                p['linked'].add(s['facility'])  # review-only searches link a facility only once checked
            if s.get('show', 'auto') == 'auto':
                p['auto'] = True
        search_meta.append({k: s.get(k) for k in ('id', 'label', 'source', 'where', 'terms', 'category', 'facility', 'show')}
                           | {'api': api, 'matches': total, 'kept': kept, 'ok': not reused})
        time.sleep(1)

    # 3. Decide
    shown, candidates = [], []
    for k, p in pubs.items():
        d = decisions.get(p['doi']) or decisions.get(p['openalex'].lower() if p['openalex'] else None)
        facs = p['facilities']
        linked = sorted(({f for f, st in facs.items() if st != 'rejected'} | p['linked'])
                        - {f for f, st in facs.items() if st == 'rejected'})
        if d:
            status = d['status']
            checked, checked_by = str(d.get('checked') or ''), 'CLARIAH'
            linked = d.get('facilities') or linked
            category = d.get('category')
        else:
            verified_by = [(c, f) for c, f in p['checks'] if facs.get(f) == 'verified']
            if verified_by:
                status = 'verified'
                checked = max(c for c, _ in verified_by)
                checked_by = ', '.join(maintainers[f] for _, f in verified_by)
            elif p['auto'] or any(st == 'unchecked' for st in facs.values()):
                status, checked, checked_by = 'unchecked', '', ''
            elif facs and all(st == 'rejected' for st in facs.values()):
                status = 'rejected'
            else:
                status = 'candidate'
            category = None
        if not category:
            listed = [c for c in p['categories'] if c]
            category = 'about' if 'about' in listed else (listed[0] if listed else 'enabled')
        out = {f: p[f] for f in ('title', 'authors', 'year', 'doi', 'url', 'venue', 'type', 'openalex', 'source')}
        out.update(status=status, category=category, facilities=sorted(linked), found_by=p['found_by'])
        if status == 'verified':
            out.update(checked=checked, checked_by=checked_by)
        if status in ('verified', 'unchecked'):
            shown.append(out)
        elif status == 'candidate':
            candidates.append(out)

    order = lambda e: (-(e['year'] or 0), e['title'].lower())
    shown.sort(key=order)
    candidates.sort(key=order)
    stamp = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    summary = {
        'verified': sum(e['status'] == 'verified' for e in shown),
        'unchecked': sum(e['status'] == 'unchecked' for e in shown),
        'about': sum(e['category'] == 'about' for e in shown),
        'enabled': sum(e['category'] == 'enabled' for e in shown),
        'rejected': sum(d['status'] == 'rejected' for d in decisions.values()),
        'candidates': len(candidates),
    }
    (DATA / 'publications.json').write_text(json.dumps({
        'harvested': stamp,
        'complete_through': reg.get('complete_through'),
        'summary': summary,
        'lists': lists_meta,
        'searches': search_meta,
        'items': shown,
    }, ensure_ascii=False, indent=1))
    (ROOT / 'scripts' / 'candidates.json').write_text(json.dumps(candidates, ensure_ascii=False, indent=1))
    log(f'shown: {len(shown)} ({summary}), candidates: {len(candidates)}')


if __name__ == '__main__':
    main()
