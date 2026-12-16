"""Collect CLARIAH-related publications into one file per publication, for checking in Pages CMS.

Usage (from the repo root; also run nightly and by the "Harvest now" button in Pages CMS,
.github/workflows/harvest-publications.yml):
    python3 scripts/harvest_publications.py
    python3 scripts/harvest_publications.py --no-searches     # lists, Zenodo, citations only (testing)
    python3 scripts/harvest_publications.py --local media-suite=../../mediasuite-publication-search/clariah-publications.json

How the list is organised (docs/publications/README.md):
  - Facility lists   Core facilities publish their own checked list (CLARIAH Publication List). The URL is the
                     facility's `publications` field in the registry, or `clariah:publications` in its Facility
                     Profile. --local id=path reads a list from a file (pilots). The last good copy is kept in
                     src/data/publication-lists/<id>.json and used when the source cannot be reached.
  - Zenodo           The CLARIAH community on Zenodo (src/data/publication-zenodo-communities.json): reports,
                     presentations, posters, teaching material. A community curator accepts every record, so these
                     count as checked (by CLARIAH). Zenodo's resource type is taken over (presentation, lesson, …).
  - Searches         src/data/publication-searches.yml (Pages CMS): searches in OpenAlex, OpenAIRE, Semantic
                     Scholar and CORE. `show: auto` → new finds are shown, labelled "not yet checked";
                     `show: review` → new finds wait for checking.
  - Publications     src/content/publications/*.md (Pages CMS "Publications"): one file per publication. This is
                     where the team checks: status verified / rejected. A status set by a person is never changed
                     by the harvester (detected by comparing `status` with the hidden `harvest_status`).

Status: unchecked (shown, "not yet checked") · candidate (not shown, to check) · verified (shown, "checked") ·
rejected (not shown; the file stays, so searches do not bring it back).

Writes: new and updated files in src/content/publications/, src/data/publication-sources.json (lists and searches
with their API URLs and counts: the provenance shown under "How this list is made").

Citations: for every publication shown (verified and unchecked), the number of citations and the citations per year
come from OpenAlex (looked up by OpenAlex id or DOI, 50 at a time, at the start of the run, before the expensive
searches). The same is done for the items with a DOI in the Zotero groups that the publications page merges in
(src/data/publication-zotero-groups.json). Current numbers: src/data/publication-citations.json. Once a week a snapshot is added to
src/data/publication-citations-history.csv (date, publication, OpenAlex id, citations), so the growth can be shown
later; git history keeps the rest. When the lookup fails, the previous numbers stay.

Optional API keys (environment): OPENALEX_API_KEY, SEMANTIC_SCHOLAR_API_KEY, CORE_API_KEY. Without a key, OpenAlex
and Semantic Scholar are used within their free daily limits (full-text searches in OpenAlex are expensive) and CORE
is skipped. A search that fails changes nothing: existing files stay as they are.
"""
import argparse, hashlib, json, os, re, subprocess, sys, time, unicodedata, urllib.parse
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'src' / 'data'
REGISTRY = ROOT / 'registry' / 'data' / 'facilities'
LIST_CACHE = DATA / 'publication-lists'
PUBS = ROOT / 'src' / 'content' / 'publications'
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
    folded = unicodedata.normalize('NFKD', t or '').encode('ascii', 'ignore').decode('ascii')
    return re.sub(r'[^a-z0-9]', '', folded.lower())


_PARTICLES = {'van', 'van der', 'van den', "van 't", 'van de', 'de', 'den', 'der', 'ter', 'ten', 'te', 'op', 'op den',
              "'t", 'von', 'von der', 'zu', 'la', 'le', 'du', 'des', 'di', 'da', 'dos'}


def _is_letter_or_punct(s):
    return all(unicodedata.category(c).startswith('L') or c in "-'’" for c in s)


def _is_family_part(s):
    if not s or s.endswith('.') or any(c.isdigit() or c in '():' for c in s):
        return False
    words = s.split()
    if len(words) == 1:
        return unicodedata.category(words[0][0]) == 'Lu' and _is_letter_or_punct(words[0])
    return (' '.join(words[:-1]).lower() in _PARTICLES
            and unicodedata.category(words[-1][0]) == 'Lu' and _is_letter_or_punct(words[-1]))


def _is_given_part(s):
    if not s or any(c.isdigit() or c in '():' for c in s):
        return False
    words = s.split()
    if re.fullmatch(r'(?:[A-Z]\.)+', words[0]):
        return len(words) == 1 or ' '.join(words[1:]).lower() in _PARTICLES
    return len(words) == 1 and unicodedata.category(words[0][0]) == 'Lu' and _is_letter_or_punct(words[0])


def person_name(n):
    """Flip 'Last, First' -> 'First Last' and strip OpenAIRE id_orcid tags."""
    n = re.sub(r'\s*;?\s*\bid_orcid\s+\S+', '', n or '').strip()
    if ',' in n:
        last, _, first = n.partition(',')
        return f'{first.strip()} {last.strip()}'.strip()
    return n


def normalise_authors(authors):
    """Format list or string authors as 'First Last, ...' (at most 6 + 'et al.')."""
    if isinstance(authors, list):
        names = [person_name(a) for a in authors]
        names = [n for n in names if n]
        return ', '.join(names[:6]) + (' et al.' if len(names) > 6 else '')
    a = (authors or '').strip()
    if not a:
        return ''
    m_etal = re.search(r'\s+et al\.?$', a)
    etal = ' et al.' if m_etal else ''
    core = a[:m_etal.start()] if m_etal else a
    if '; ' in core and not re.search(r';\s*id_orcid\b', core):
        return ', '.join(n for n in (person_name(x) for x in core.split('; ')) if n) + etal
    parts = [re.sub(r'\s*;?\s*\bid_orcid\s+\S+', '', x).strip() for x in core.split(', ') if x.strip()]
    out, i = [], 0
    while i < len(parts):
        if i + 1 < len(parts) and _is_family_part(parts[i]) and _is_given_part(parts[i + 1]):
            out.append(f'{parts[i + 1]} {parts[i]}')
            i += 2
        else:
            out.append(parts[i])
            i += 1
    return ', '.join(out) + etal


def record(title, authors, year, doi='', url='', venue='', type_='', openalex='', source='', nl=None):
    doi = norm_doi(doi)
    authors = normalise_authors(authors)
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


# ─────────────────────────────── Zenodo communities ───────────────────────────────

# Zenodo resource types → the types used on the site (docs/publications/README.md, "Types of output").
ZENODO_TYPES = {
    'article': 'article', 'conferencepaper': 'conference-paper', 'book': 'book', 'section': 'book-chapter',
    'thesis': 'dissertation', 'preprint': 'preprint', 'report': 'report', 'deliverable': 'report',
    'workingpaper': 'report', 'technicalnote': 'report', 'datamanagementplan': 'report', 'proposal': 'proposal',
    'presentation': 'presentation', 'poster': 'poster', 'lesson': 'lesson', 'software': 'software',
    'dataset': 'dataset', 'video': 'video', 'image': 'image', 'event': 'event',
}


def zenodo_type(rt):
    rt = rt or {}
    return ZENODO_TYPES.get(rt.get('subtype') or '') or ZENODO_TYPES.get(rt.get('type') or '') or (
        'publication' if rt.get('type') == 'publication' else 'other')


def zenodo_name(n):
    last, _, first = (n or '').partition(', ')
    return f'{first} {last}'.strip() if first else (n or '')


def run_zenodo(community):
    """All records of a Zenodo community (public API, 25 per page). Returns (records, api, total) or (None, …)."""
    api = f'https://zenodo.org/api/communities/{community}/records'
    out, page, total = [], 1, None
    while True:
        data = fetch(f'{api}?size=25&page={page}&sort=newest')
        if data is None:
            return None, api, total
        hits = data['hits']['hits']
        total = data['hits']['total']
        for x in hits:
            m = x.get('metadata') or {}
            # Cite all versions: the concept DOI always resolves to the latest version.
            concept = x.get('conceptrecid')
            r = record(m.get('title'), [zenodo_name(c.get('name')) for c in m.get('creators') or []],
                       m.get('publication_date'), x.get('conceptdoi') or x.get('doi'),
                       f'https://zenodo.org/records/{concept}' if concept else
                       (x.get('links') or {}).get('self_html') or (x.get('links') or {}).get('html'), 'Zenodo',
                       zenodo_type(m.get('resource_type')), '', 'Zenodo')
            r['_created'] = (x.get('created') or '')[:10]
            out.append(r)
        if not hits or len(out) >= total or page >= 40:
            return out, api, total
        page += 1
        time.sleep(0.5)


# ─────────────────────────────── Facility lists ───────────────────────────────

def front_matter(path):
    m = re.match(r'^---\n(.*?)\n---', path.read_text(), re.S)
    return (yaml.safe_load(m.group(1)) or {}) if m else {}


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
    data = None
    if source:
        data = json.loads(Path(source).read_text()) if local else fetch(source)
    if isinstance(data, dict) and isinstance(data.get('items'), list):
        LIST_CACHE.mkdir(exist_ok=True)
        data['_fetched'] = TODAY
        cache.write_text(json.dumps(data, ensure_ascii=False, indent=1))
        return data, True
    if source:
        log(f'  list {fid}: could not read {source}; using the last good copy' if cache.exists() else f'  list {fid}: unavailable')
    return (json.loads(cache.read_text()), False) if cache.exists() else (None, False)


# ─────────────────────────────── Publication files ───────────────────────────────

FIELDS = ['title', 'authors', 'year', 'doi', 'url', 'venue', 'type', 'openalex', 'status', 'category', 'facilities',
          'checked', 'checked_by', 'note', 'found_by', 'first_found', 'harvest_status']
META = ['title', 'authors', 'year', 'doi', 'url', 'venue', 'type', 'openalex']


def slugify(r, key):
    words = re.sub(r'[^a-z0-9]+', ' ', (r['title'] or '').lower()).split()[:7]
    h = hashlib.sha1(key.encode()).hexdigest()[:5]
    return f"{r.get('year') or 'undated'}-{'-'.join(words) or 'untitled'}-{h}"


def write_pub(path, fm):
    clean = {k: fm[k] for k in FIELDS if fm.get(k) not in (None, '', [])}
    for k in ('checked', 'first_found'):
        if k in clean:
            clean[k] = str(clean[k])
    body = yaml.safe_dump(clean, sort_keys=False, allow_unicode=True, width=1000)
    text = f'---\n{body}---\n'
    if not path.exists() or path.read_text() != text:
        path.write_text(text)
        return True
    return False


# ─────────────────────────────── Main ───────────────────────────────

TODAY = datetime.now(timezone.utc).strftime('%Y-%m-%d')


# ─────────────────────────────── Citations (OpenAlex) ───────────────────────────────

CITES = DATA / 'publication-citations.json'
CITES_HISTORY = DATA / 'publication-citations-history.csv'
SHOWN = ('verified', 'unchecked')


def openalex_id(v):
    v = (v or '').rstrip('/').rsplit('/', 1)[-1].upper()
    return v if re.fullmatch(r'W\d+', v) else ''


def lookup_citations(files):
    """Citation counts for the publications shown, keyed by file name (without .md). Returns (items, ok)."""
    prev = json.loads(CITES.read_text()).get('items', {}) if CITES.exists() else {}
    want_oa, want_doi = {}, {}
    for path, fm in files.items():
        if fm.get('status') not in SHOWN:
            continue
        oa, doi = openalex_id(fm.get('openalex')), norm_doi(fm.get('doi'))
        if oa:
            want_oa.setdefault(oa, []).append(path.stem)
        elif doi and not re.search(r'[|,]', doi):
            want_doi.setdefault(doi, []).append(path.stem)
    key = os.environ.get('OPENALEX_API_KEY')
    items, ok = {}, True
    for flt, wanted in (('ids.openalex', want_oa), ('doi', want_doi)):
        keys = sorted(wanted)
        for i in range(0, len(keys), 50):
            batch = keys[i:i + 50]
            data = fetch('https://api.openalex.org/works?' + urllib.parse.urlencode({
                **({'api_key': key} if key else {}), 'filter': f"{flt}:{'|'.join(batch)}", 'per_page': 50,
                'select': 'id,doi,cited_by_count,counts_by_year'}))
            if data is None:
                ok = False
                for k in batch:  # keep what we had
                    for stem in wanted[k]:
                        if stem in prev:
                            items[stem] = prev[stem]
                continue
            for w in data['results']:
                k = openalex_id(w['id']) if flt == 'ids.openalex' else norm_doi(w.get('doi'))
                for stem in wanted.get(k, []):
                    items[stem] = {
                        'openalex': openalex_id(w['id']), 'cited_by': w.get('cited_by_count') or 0,
                        'by_year': {str(c['year']): c['cited_by_count'] for c in sorted(w.get('counts_by_year') or [],
                                                                                    key=lambda c: c['year'])
                                    if c.get('cited_by_count')},
                    }
            time.sleep(0.2)
    found = sum(len(v) for v in want_oa.values()) + sum(len(v) for v in want_doi.values())
    log(f'  citations: {len(items)} of {found} publications with an OpenAlex id or DOI' + ('' if ok else ' (lookup partly failed)'))
    return items, ok


def zotero_dois():
    """DOIs of the items in the Zotero groups shown on the publications page (public Zotero API)."""
    groups = json.loads((DATA / 'publication-zotero-groups.json').read_text())
    dois, ok = set(), True
    for g in groups:
        skip = {norm_doi(x['doi']) for x in g.get('exclude', [])}
        start = 0
        while True:
            batch = fetch(f"https://api.zotero.org/groups/{g['id']}/items/top?format=json&limit=100&v=3&start={start}")
            if batch is None:
                ok = False
                break
            for it in batch:
                d = it.get('data') or {}
                m = re.search(r'(?im)^\s*DOI:\s*(\S+)', d.get('extra') or '')
                doi = norm_doi(d.get('DOI') or (m.group(1) if m else ''))
                if doi.startswith('10.') and not re.search(r'[|,]', doi) and doi not in skip:
                    dois.add(doi)
            if len(batch) < 100:
                break
            start += 100
    return dois, ok


def lookup_zotero_citations():
    """Citation counts for the Zotero items, keyed by DOI. Returns (items, ok)."""
    prev = json.loads(CITES.read_text()).get('zotero', {}) if CITES.exists() else {}
    dois, ok = zotero_dois()
    if not ok:
        log('  citations (Zotero): could not read the Zotero groups; keeping the previous numbers')
        return prev, False
    key = os.environ.get('OPENALEX_API_KEY')
    items, keys = {}, sorted(dois)
    for i in range(0, len(keys), 50):
        batch = keys[i:i + 50]
        data = fetch('https://api.openalex.org/works?' + urllib.parse.urlencode({
            **({'api_key': key} if key else {}), 'filter': f"doi:{'|'.join(batch)}", 'per_page': 50,
            'select': 'id,doi,cited_by_count,counts_by_year'}))
        if data is None:
            ok = False
            items.update({k: prev[k] for k in batch if k in prev})
            continue
        for w in data['results']:
            items[norm_doi(w.get('doi'))] = {
                'openalex': openalex_id(w['id']), 'cited_by': w.get('cited_by_count') or 0,
                'by_year': {str(c['year']): c['cited_by_count'] for c in sorted(w.get('counts_by_year') or [],
                                                                            key=lambda c: c['year'])
                            if c.get('cited_by_count')},
            }
        time.sleep(0.2)
    log(f'  citations (Zotero): {len(items)} of {len(dois)} items with a DOI')
    return items, ok


def write_citations(items, ok, files, zotero=None, zotero_ok=True):
    """Current numbers for the publications shown now, plus a weekly snapshot in the history file."""
    shown = {p.stem for p, fm in files.items() if fm.get('status') in SHOWN}
    prev = json.loads(CITES.read_text()) if CITES.exists() else {}
    items = {k: v for k, v in sorted(items.items()) if k in shown}
    zotero = dict(sorted((zotero or {}).items()))
    ok = ok and zotero_ok
    CITES.write_text(json.dumps({
        'updated': TODAY if ok else prev.get('updated', TODAY), 'source': 'OpenAlex', 'ok': ok,
        'items': items, 'zotero': zotero,
    }, ensure_ascii=False, indent=1))
    if not ok:
        return
    last = ''
    if CITES_HISTORY.exists():
        lines = CITES_HISTORY.read_text().strip().splitlines()
        last = lines[-1].split(',', 1)[0] if len(lines) > 1 else ''
    if last and (datetime.fromisoformat(TODAY) - datetime.fromisoformat(last)).days < 7:
        return
    new = not CITES_HISTORY.exists()
    with CITES_HISTORY.open('a') as f:
        if new:
            f.write('date,publication,openalex,cited_by\n')
        for k, v in items.items():
            f.write(f"{TODAY},{k},{v['openalex']},{v['cited_by']}\n")
        for k, v in zotero.items():
            f.write(f"{TODAY},doi:{k},{v['openalex']},{v['cited_by']}\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--local', action='append', default=[], help='id=path: read a facility publication list from a file')
    ap.add_argument('--no-searches', action='store_true',
                    help='skip the database searches (testing; keeps their last results and numbers)')
    args = ap.parse_args()
    local = dict(x.split('=', 1) for x in args.local)
    config = yaml.safe_load((DATA / 'publication-searches.yml').read_text())
    searches = config['searches']
    PUBS.mkdir(parents=True, exist_ok=True)

    # Existing publication files, indexed by DOI, OpenAlex id and title.
    files, index = {}, {}
    for f in sorted(PUBS.glob('*.md')):
        fm = front_matter(f)
        files[f] = fm
        for k in (norm_doi(fm.get('doi')), (fm.get('openalex') or '').lower(), 't:' + title_key(fm.get('title'))):
            if k and k != 't:':
                index.setdefault(k, f)

    # 0. Citations of the publications shown so far (cheap; before the searches use up the OpenAlex budget).
    citations, citations_ok = lookup_citations(files)
    zotero_cites, zotero_ok = lookup_zotero_citations()

    found, by_title, by_oa = {}, {}, {}

    def add(r):
        if not r['title']:
            return None
        tk = 't:' + title_key(r['title'])
        oa = r['openalex'].lower() if r['openalex'] else ''
        k = r['doi'] or oa or tk
        k = k if k in found else (by_oa.get(oa) if oa in by_oa else by_title.get(tk, k))
        p = found.get(k)
        if p is None:
            p = found[k] = {**r, 'found_by': [], 'auto': False, 'categories': [], 'lists': {}, 'linked': set(),
                            'checks': []}
            by_title[tk] = k
            if oa:
                by_oa[oa] = k
        else:  # fill gaps; OpenAlex metadata is the most complete
            for f in META:
                if not p.get(f) and r.get(f):
                    p[f] = r[f]
            if oa and oa not in by_oa:
                by_oa[oa] = k
            if r['source'] == 'OpenAlex' and p['source'] != 'OpenAlex':
                p.update({f: r[f] for f in ('title', 'url', 'venue', 'source') if r.get(f)})
        if r['source'] == 'Zenodo':  # Zenodo publishes the record: its resource type is the precise one
            p['type'] = p['zenodo_type'] = r['type']
        return p

    # 1. Facility lists (configured URL, --local file, or the last good copy)
    lists_meta, maintainers = [], {}
    urls = facility_list_urls()
    cached = {f.stem for f in LIST_CACHE.glob('*.json')} if LIST_CACHE.exists() else set()
    for fid in sorted(set(urls) | set(local) | cached):
        data, fresh = load_list(fid, local.get(fid) or urls.get(fid), fid in local)
        if not data:
            lists_meta.append({'facility': fid, 'url': urls.get(fid), 'ok': False})
            continue
        maintainers[fid] = data.get('maintainer') or fid
        counts = {'verified': 0, 'rejected': 0, 'unchecked': 0}
        for it in data['items']:
            st = it.get('status', 'unchecked')
            counts[st] = counts.get(st, 0) + 1
            p = add(record(it.get('title'), it.get('authors'), it.get('year'), it.get('doi'), it.get('url'),
                           it.get('venue'), '', '', maintainers[fid]))
            if not p:
                continue
            p['found_by'].append(f'list:{fid}')
            p['lists'][fid] = st
            if it.get('category'):
                p['categories'].append(it['category'])
            if st in ('verified', 'rejected'):
                p['checks'].append((str(it.get('checked') or ''), fid, st))
        lists_meta.append({
            'facility': fid, 'url': urls.get(fid), 'maintainer': data.get('maintainer'),
            'updated': data.get('updated'), 'complete_through': data.get('complete_through'),
            'fetched': data.get('_fetched'), 'ok': fresh or not urls.get(fid), 'searches': data.get('searches', []),
            **counts,
        })
        log(f'  list {fid}: {counts}')

    # 1b. Zenodo communities: everything in them was accepted by a CLARIAH curator, so it counts as checked.
    zenodo_meta = []
    for c in json.loads((DATA / 'publication-zenodo-communities.json').read_text()):
        recs, api, total = run_zenodo(c['id'])
        fid = f"zenodo:{c['id']}"
        maintainers[fid] = c.get('name') or f"Zenodo community {c['id']}"
        for r in recs or []:
            p = add(r)
            if not p:
                continue
            if fid not in p['found_by']:
                p['found_by'].append(fid)
            p['categories'].append(c.get('category', 'about'))
            p['checks'].append((r['_created'] or TODAY, fid, 'verified'))
        last = next((z for z in json.loads((DATA / 'publication-sources.json').read_text()).get('zenodo', [])
                     if z['id'] == c['id']), {}) if (DATA / 'publication-sources.json').exists() else {}
        ok = recs is not None
        zenodo_meta.append({'id': c['id'], 'name': c.get('name'), 'url': f"https://zenodo.org/communities/{c['id']}",
                            'api': api, 'ok': ok, 'records': total if ok else last.get('records'),
                            'last_success': TODAY if ok else last.get('last_success')})
        log(f"  zenodo {c['id']}: {total if ok else 'failed'}")

    # 2. Searches (when one fails, the last known numbers are kept, with the date of the last success)
    prev_file = DATA / 'publication-sources.json'
    prev = {m['id']: m for m in json.loads(prev_file.read_text()).get('searches', [])} if prev_file.exists() else {}
    search_meta = []
    for s in searches:
        if s.get('active') is False:
            continue
        if args.no_searches:
            if s['id'] in prev:
                search_meta.append(prev[s['id']])
            continue
        log(f"  search {s['id']} ({s['source']})")
        results, api, total = SOURCES[s['source']](s)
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
            # Only a search whose finds are shown at once links its facility. A "review" search (e.g. the facility
            # mentioned somewhere in the full text) proposes candidates: a mention is not evidence of use, also
            # when the publication is shown for another reason.
            if s.get('facility') and s.get('show', 'auto') == 'auto':
                p['linked'].add(s['facility'])
            if s.get('show', 'auto') == 'auto':
                p['auto'] = True
        last = prev.get(s['id']) or {}
        ok = results is not None
        search_meta.append({k: s.get(k) for k in ('id', 'label', 'source', 'where', 'terms', 'category', 'facility', 'show')}
                           | {'api': api, 'ok': ok,
                              'matches': total if ok else last.get('matches'),
                              'kept': kept if ok else last.get('kept'),
                              'last_success': TODAY if ok else last.get('last_success')})
        if results is None:
            log('    failed: nothing changes for this search')
        time.sleep(1)

    # 3. Update the publication files. "Shown at once" counts every search that ever found it (found_by in the
    # file), not only this run's: a search that failed today must not demote a publication.
    auto_ids = {s['id'] for s in searches if s.get('show', 'auto') == 'auto' and s.get('active') is not False}
    created = updated = 0
    for k, p in found.items():
        path = next((index[x] for x in (p['doi'], (p['openalex'] or '').lower(), 't:' + title_key(p['title']))
                     if x and x in index), None)
        earlier = (files[path].get('found_by') or []) if path else []
        p['auto'] = p['auto'] or any(f in auto_ids for f in earlier)
        lists = p['lists']
        decided = [(c, f, st) for c, f, st in p['checks']]
        verified = [(c, f) for c, f, st in decided if st == 'verified']
        if verified:
            status, checked, checked_by = 'verified', max(c for c, _ in verified), ', '.join(maintainers[f] for _, f in verified)
        elif p['auto'] or 'unchecked' in lists.values():
            status, checked, checked_by = 'unchecked', '', ''
        elif lists and all(st == 'rejected' for st in lists.values()):
            status = 'rejected'
            checked = max(c for c, _, _ in decided)
            checked_by = ', '.join(maintainers[f] for _, f, _ in decided)
        else:
            status, checked, checked_by = 'candidate', '', ''
        rejected_by = {f for f, st in lists.items() if st == 'rejected'}
        facs = sorted(({f for f, st in lists.items() if st != 'rejected'} |
                       (p['linked'] if status in ('verified', 'unchecked') else set())) - rejected_by)
        listed = [c for c in p['categories'] if c]
        category = 'about' if 'about' in listed else (listed[0] if listed else 'enabled')

        if path is None:
            # A facility's rejection that no CLARIAH search found is not worth a file.
            if status == 'rejected' and not any(not f.startswith('list:') for f in p['found_by']):
                continue
            path = PUBS / (slugify(p, k) + '.md')
            fm = {f: p[f] for f in META}
            fm.update(status=status, harvest_status=status, category=category, facilities=facs,
                      found_by=p['found_by'], first_found=TODAY, checked=checked, checked_by=checked_by)
            files[path] = fm
            write_pub(path, fm)
            created += 1
            continue

        fm = dict(files[path])
        for f in META:
            if not fm.get(f) and p.get(f):
                fm[f] = p[f]
        if p.get('zenodo_type') and fm.get('type') in (None, '', 'other', 'article', 'publication'):
            fm['type'] = p['zenodo_type']
        fm['found_by'] = list(dict.fromkeys((fm.get('found_by') or []) + p['found_by']))
        fm['facilities'] = sorted(set(fm.get('facilities') or []) | set(facs))
        if fm.get('status') == fm.get('harvest_status'):  # not touched by a person: the harvester may update it
            fm.update(status=status, harvest_status=status)
            if status in ('verified', 'rejected'):
                fm.update(checked=checked, checked_by=checked_by)
        files[path] = fm
        if write_pub(path, fm):
            updated += 1

    # Decisions made in Pages CMS: record date and checker once.
    for path, fm in list(files.items()):
        if fm.get('status') != fm.get('harvest_status') and fm.get('status') in ('verified', 'rejected') and not fm.get('checked'):
            fm = dict(fm, checked=TODAY, checked_by=fm.get('checked_by') or 'CLARIAH')
            files[path] = fm
            if write_pub(path, fm):
                updated += 1

    (DATA / 'publication-sources.json').write_text(json.dumps({
        'harvested': TODAY, 'complete_through': config.get('complete_through'),
        'lists': lists_meta, 'zenodo': zenodo_meta, 'searches': search_meta,
    }, ensure_ascii=False, indent=1))
    write_citations(citations, citations_ok, files, zotero_cites, zotero_ok)
    counts = {}
    for fm in files.values():
        counts[fm.get('status')] = counts.get(fm.get('status'), 0) + 1
    log(f'files: {len(files)} {counts}; created {created}, updated {updated}')


if __name__ == '__main__':
    main()
