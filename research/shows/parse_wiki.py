#!/usr/bin/env python3
"""Parse Wikipedia tour-date wikitables for Billie Eilish tours into JSON rows."""
import json, re, sys
from pathlib import Path

RAW = Path(__file__).parent / 'raw'

def strip_refs(s):
    s = re.sub(r'<ref[^>]*/>', '', s)
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    return s

def split_top(s, sep):
    """Split on sep at top level, respecting [[...]], {{...}}, <ref>...</ref>."""
    out, buf = [], []
    i = 0
    sq = cu = 0
    while i < len(s):
        if s.startswith('[[', i):
            sq += 1; buf.append('[['); i += 2; continue
        if s.startswith(']]', i) and sq:
            sq -= 1; buf.append(']]'); i += 2; continue
        if s.startswith('{{', i):
            cu += 1; buf.append('{{'); i += 2; continue
        if s.startswith('}}', i) and cu:
            cu -= 1; buf.append('}}'); i += 2; continue
        if sq == 0 and cu == 0 and s.startswith(sep, i):
            out.append(''.join(buf)); buf = []; i += len(sep); continue
        buf.append(s[i]); i += 1
    out.append(''.join(buf))
    return out

ATTR_RE = re.compile(r'^\s*(?:(?:scope|style|class|width|align|rowspan|colspan|data-sort-value|id|bgcolor|nowrap)\s*=|rowspan=|colspan=)', re.I)

def split_cell(chunk, marker):
    """Given cell text after leading | or !, return (attrs, content)."""
    # find first top-level single | that separates attrs from content
    depth_sq = depth_cu = 0
    i = 0
    while i < len(chunk):
        if chunk.startswith('[[', i): depth_sq += 1; i += 2; continue
        if chunk.startswith(']]', i) and depth_sq: depth_sq -= 1; i += 2; continue
        if chunk.startswith('{{', i): depth_cu += 1; i += 2; continue
        if chunk.startswith('}}', i) and depth_cu: depth_cu -= 1; i += 2; continue
        if chunk[i] == '|' and depth_sq == 0 and depth_cu == 0:
            before = chunk[:i]
            if ATTR_RE.match(before) or re.match(r'^\s*$', before):
                # For rows like "| rowspan=2 | content"
                if before.strip() == '' and not ATTR_RE.match(before):
                    # leading empty attr -> content after
                    return '', chunk[i+1:].strip()
                if '=' in before:
                    return before.strip(), chunk[i+1:].strip()
            # plain content with a pipe? treat rest as content
            return '', chunk
        i += 1
    if ATTR_RE.match(chunk) and '=' in chunk:
        # attribute-only cell such as 'rowspan="2" {{n/a}}' (empty content)
        return chunk.strip(), ''
    return '', chunk.strip()

def parse_table(lines, start_idx):
    """Parse a wikitable starting at lines[start_idx].startswith('{|'). Returns (rows, ncols, end_idx).
    rows: list of dicts {cells: [ {text, attrs, colspan, rowspan, is_header} ... ], header: bool, section: bool}
    Expanded grid: list of columns per row.
    """
    # collect raw rows
    raw_rows = []
    cur = None
    i = start_idx + 1
    depth = 1
    while i < len(lines):
        line = lines[i]
        if line.startswith('{|'):
            depth += 1
        elif line.startswith('|}'):
            depth -= 1
            if depth == 0:
                i += 1
                break
        if depth == 1:
            if line.startswith('|-'):
                cur = []
                raw_rows.append(cur)
            elif line.startswith('|+'):
                pass  # caption
            elif line.startswith('|') or line.startswith('!'):
                if cur is None:
                    cur = []
                    raw_rows.append(cur)
                marker = line[0]
                body = line[1:]
                if marker == '!':
                    parts = split_top(body, '!!')
                    for p in parts:
                        for sub in split_top(p, '||'):
                            cur.append(('h', sub))
                else:
                    parts = split_top(body, '||')
                    for p in parts:
                        cur.append(('d', p))
            elif line.startswith('|+'):
                pass  # caption
            elif raw_rows and cur is not None and line.strip():
                # continuation of last cell
                if cur:
                    m, p = cur[-1]
                    cur[-1] = (m, p + ' ' + line.strip())
        i += 1
    # Build cell dicts and expand grid
    expanded = []
    pending = {}  # col -> [remaining_rows, cell]
    header_cells = None
    max_cols = 0
    for raw in raw_rows:
        cells = []
        for m, p in raw:
            attrs, content = split_cell(p, m)
            col = 1
            row = 1
            cm = re.search(r'colspan\s*=\s*"?(\d+)', attrs)
            rm = re.search(r'rowspan\s*=\s*"?(\d+)', attrs)
            if cm: col = int(cm.group(1))
            if rm: row = int(rm.group(1))
            cells.append({'marker': m, 'attrs': attrs, 'text': content.strip(), 'colspan': col, 'rowspan': row})
        grid = []
        ci = 0
        col = 0
        # place pending first via iteration over columns
        placed = []
        pending_now = {k: v for k, v in pending.items() if v[0] > 0}
        num_cols = sum(c['colspan'] for c in cells) + sum(1 for k, v in pending_now.items() if v[0] > 0)
        # We'll fill columns 0..max
        row_cells = {}
        def place(cell):
            nonlocal col
            while col in pending_now:
                row_cells[col] = {'cell': pending_now[col][1], 'origin_row': pending_now[col][2], 'origin_col': col}
                col += 1
            for k in range(cell['colspan']):
                row_cells[col + k] = {'cell': cell, 'origin_row': len(expanded), 'origin_col': col}
            col += cell['colspan']
        # place pending-only columns at start and gaps later as cells placed
        cell_i = 0
        # fill from left: pending columns first
        total_cols_guess = max(
            max([c + len([1]) for c in [0]] or [0]),
            max([k for k in pending_now] + [0]) + 1,
            sum(c['colspan'] for c in cells) + len(pending_now) - 1 if pending_now else sum(c['colspan'] for c in cells)
        )
        # simpler approach: iterate col positions from 0; when pending exists at col, fill it; when not, take next cell
        col = 0
        remaining_cells = list(cells)
        while remaining_cells or any(k >= col for k in pending_now):
            if col in pending_now:
                row_cells[col] = {'cell': pending_now[col][1], 'origin_row': pending_now[col][2], 'origin_col': pending_now[col][3]}
                col += 1
                continue
            if not remaining_cells:
                # gap beyond pending? fill pending at future cols
                future = sorted(k for k in pending_now if k >= col)
                if not future: break
                col = future[0]
                continue
            cell = remaining_cells.pop(0)
            for k in range(cell['colspan']):
                row_cells[col + k] = {'cell': cell, 'origin_row': len(expanded), 'origin_col': col}
            col += cell['colspan']
        for k, v in pending_now.items():
            if k not in row_cells:
                row_cells[k] = {'cell': v[1], 'origin_row': v[2], 'origin_col': v[3]}
        ncols = max(row_cells.keys()) + 1 if row_cells else 0
        max_cols = max(max_cols, ncols)
        # decrement pending & register new rowspans
        new_pending = {}
        for k, v in pending.items():
            if v[0] - 1 > 0:
                new_pending[k] = [v[0] - 1, v[1], v[2], v[3]]
        r_idx = len(expanded)
        for c_idx, entry in row_cells.items():
            cell = entry['cell']
            if entry['origin_row'] == r_idx and cell['rowspan'] > 1:
                new_pending[c_idx] = [cell['rowspan'] - 1, cell, r_idx, c_idx]
        pending = new_pending
        expanded.append((row_cells, raw))
    result = []
    for r_idx, (row_cells, raw) in enumerate(expanded):
        ncols = max(row_cells.keys()) + 1 if row_cells else 0
        arr = []
        for c in range(ncols):
            if c in row_cells:
                e = row_cells[c]
                arr.append({'text': e['cell']['text'], 'marker': e['cell']['marker'], 'attrs': e['cell']['attrs'],
                            'colspan': e['cell']['colspan'], 'rowspan': e['cell']['rowspan'],
                            'origin_row': e['origin_row'], 'origin_col': e['origin_col']})
            else:
                arr.append({'text': '', 'marker': '', 'attrs': '', 'colspan': 1, 'rowspan': 1, 'origin_row': r_idx, 'origin_col': c})
        # header row detection: contains cell with text starting Date
        texts = [re.sub(r'<[^>]+>', ' ', strip_refs(c['text'])).strip() for c in arr]
        is_header = any(re.match(r'^Date\b', x, re.I) for x in texts) and any('City' in x for x in texts)
        all_header_markers = all(c['marker'] == 'h' for c in arr if c['text'].strip())
        is_section = (not is_header) and len([c for c in arr if c['text'].strip()]) == 1 and all_header_markers and arr[0]['colspan'] >= 2
        # total row
        is_total = texts and texts[0].strip().lower().startswith('total')
        result.append({'row': arr, 'texts': texts, 'header': is_header, 'section': is_section, 'total': is_total,
                       'raw_count': len(raw), 'origin_rows': [c['origin_row'] for c in arr]})
    return result, max_cols, i

def parse_file(path):
    text = path.read_text()
    lines = text.split('\n')
    tables = []
    in_table = False
    idx = 0
    while idx < len(lines):
        if lines[idx].startswith('{|'):
            rows, ncols, end = parse_table(lines, idx)
            tables.append({'start_line': idx + 1, 'rows': rows, 'ncols': ncols})
            idx = end
        else:
            idx += 1
    return tables

if __name__ == '__main__':
    out = {}
    for p in sorted(RAW.glob('*.wikitext')):
        if 'list-of' in p.name: continue
        out[p.stem] = parse_file(p)
    Path(__file__).with_name('parsed_tables.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    for slug, tables in out.items():
        print(slug)
        for t in tables:
            hdr = next((r for r in t['rows'] if r['header']), None)
            print('  table@', t['start_line'], 'ncols', t['ncols'], 'rows', len(t['rows']), 'header:', hdr['texts'] if hdr else None)
