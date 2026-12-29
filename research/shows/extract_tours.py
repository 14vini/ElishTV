#!/usr/bin/env python3
"""Extract show rows from the parsed Wikipedia tour-date tables."""
import json, re
from datetime import date
from pathlib import Path
from parse_wiki import strip_refs

data = json.load(open('parsed_tables.json'))

MONTHS = {m: i for i, m in enumerate([
    'january','february','march','april','may','june','july','august','september','october','november','december'], 1)}

def clean(s, keep_notes=False):
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = strip_refs(s)
    notes = []
    def efn(m):
        body = m.group(1).strip()
        if body.startswith('name='):
            parts = body.split('|', 1)
            body = parts[1].strip() if len(parts) > 1 else ''
        if '|name=' in body:
            body = body.split('|name=', 1)[0].strip()
        if body:
            body = re.sub(r'\[\[([^|\]]*)\|([^\]]*)\]\]', r'\2', body)
            body = re.sub(r'\[\[([^\]]*)\]\]', r'\1', body)
            body = body.replace("'''", '').replace("''", '')
            body = re.sub(r'\s+', ' ', body).strip()
            notes.append(body)
        return ''
    s = re.sub(r'\{\{\s*efn\s*\|([^{}]*)\}\}', efn, s, flags=re.I)
    s = re.sub(r'\{\{\s*(flagicon|flag|flagcountry)\s*\|[^}]*\}\}', '', s, flags=re.I)
    s = re.sub(r'\{\{\s*[Aa]bbr\s*\|([^{}]*)\}\}', lambda m: m.group(1).split('|')[-1], s)
    s = re.sub(r'\{\{\s*N/A\s*\}\}', '', s, flags=re.I)
    s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'<small>(.*?)</small>', r' \1 ', s, flags=re.I|re.S)
    s = re.sub(r'<br\s*/?>', ' / ', s, flags=re.I)
    s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'\[\[([^|\]]*)\|([^\]]*)\]\]', r'\2', s)
    s = re.sub(r'\[\[([^\]]*)\]\]', r'\1', s)
    s = s.replace("'''", '').replace("''", '')
    s = re.sub(r'\s+', ' ', s).strip()
    if keep_notes:
        return s, notes
    return s

TOUR_TABLES = {
    'dont-smile-at-me-tour': [0],
    'wheres-my-mind-tour': [0],
    '1-by-1-tour': [0],
    'when-we-all-fall-asleep-tour': [0],
    'where-do-we-go-world-tour': [0],
    'happier-than-ever-world-tour': [0, 1],
    'hit-me-hard-and-soft-tour': [1, 2],
}

def parse_date(raw, year, notes):
    """Return iso_date or raise ValueError. Appends parenthetical/range notes to notes."""
    s, clean_notes = clean(raw, True)
    notes.extend(clean_notes)
    m = re.match(r'^(.*?)\s*\((.*)\)\s*$', s)
    if m:
        s = m.group(1).strip()
        notes.append(m.group(2).strip())
    m = re.match(r'^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$', s)
    if m:
        mon = MONTHS.get(m.group(1).lower())
        if not mon: raise ValueError(f'unknown month: {raw}')
        return date(int(m.group(3)), mon, int(m.group(2))).isoformat()
    m = re.match(r'^([A-Za-z]+)\s+(\d{1,2})$', s)
    if m:
        mon = MONTHS.get(m.group(1).lower())
        if not mon: raise ValueError(f'unknown month: {raw}')
        if year is None: raise ValueError(f'no year for: {raw}')
        return date(int(year), mon, int(m.group(2))).isoformat()
    m = re.match(r'^([A-Za-z]+)\s+(\d{1,2})\s*[–-]\s*(?:([A-Za-z]+)\s+)?(\d{1,2})(?:,\s*(\d{4}))?$', s)
    if m:
        mon = MONTHS.get(m.group(1).lower())
        if not mon: raise ValueError(f'unknown month: {raw}')
        y = int(m.group(5)) if m.group(5) else year
        if y is None: raise ValueError(f'no year for range: {raw}')
        d1 = date(y, mon, int(m.group(2)))
        d2 = date(y, mon, int(m.group(4)))
        notes.append(f'Período: {s}')
        return d1.isoformat()
    raise ValueError(f'unparsed date: {raw!r}')

out = []
issues = []
for slug, tids in TOUR_TABLES.items():
    tables = data[slug]
    for ti in tids:
        t = tables[ti]
        hi = next((i for i, r in enumerate(t['rows']) if r['header']), None)
        if hi is None:
            issues.append({'tour': slug, 'table': ti, 'issue': 'no header row'})
            continue
        hdr = [clean(x) for x in t['rows'][hi]['texts']]
        ym = re.search(r'\((\d{4})\)', hdr[0])
        year = int(ym.group(1)) if ym else None
        cols = {}
        for idx, name in enumerate(hdr):
            low = name.lower()
            if low.startswith('date'): cols['date'] = idx
            elif low.startswith('city'): cols['city'] = idx
            elif low.startswith('country'): cols['country'] = idx
            elif low.startswith('venue'): cols['venue'] = idx
        if len(cols) < 4:
            issues.append({'tour': slug, 'table': ti, 'issue': f'missing columns {hdr}'})
            continue
        for ri, r in enumerate(t['rows'][hi+1:], start=hi+1):
            if not r['row']:
                continue
            if r['total']:
                continue
            if r['raw_count'] <= 1 and len(set(r['texts'])) == 1 and r['texts'] != ['']:
                continue
            def rawcell(name):
                idx = cols[name]
                return r['row'][idx]['text'] if idx < len(r['row']) else ''
            raw_date = rawcell('date')
            row_notes = []
            try:
                iso = parse_date(raw_date, year, row_notes)
            except ValueError as e:
                issues.append({'tour': slug, 'table': ti, 'row': ri, 'issue': str(e),
                               'texts': [clean(c['text']) for c in r['row'][:4]]})
                continue
            notes = list(row_notes)
            city, cnotes = clean(rawcell('city'), True)
            country, conotes = clean(rawcell('country'), True)
            venue, vnotes = clean(rawcell('venue'), True)
            notes.extend(cnotes + conotes + vnotes)
            out.append({'tour': slug, 'table_index': ti, 'row': ri, 'date': iso,
                        'date_raw': clean(raw_date), 'city_raw': city, 'country_raw': country,
                        'venue_raw': venue, 'notes': notes,
                        'tour_source': f'https://en.wikipedia.org/wiki/{slug}'})
            if not city or not country or not venue:
                issues.append({'tour': slug, 'table': ti, 'row': ri, 'issue': 'empty field',
                               'parsed': out[-1]})

print('total rows', len(out))
for slug in TOUR_TABLES:
    rows = [r for r in out if r['tour'] == slug]
    print(slug, len(rows), rows[0]['date'] if rows else '-', rows[-1]['date'] if rows else '-')
print('issues', len(issues))
for i in issues: print('ISSUE', i)
json.dump({'shows': out, 'issues': issues}, open('parsed_tour_shows.json', 'w'), ensure_ascii=False, indent=1)
