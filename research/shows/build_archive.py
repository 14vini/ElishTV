#!/usr/bin/env python3
"""Build src/lib/shows-archive-data.ts from parsed Wikipedia tour tables + verified shows.json extras."""
import json, re, sys
from collections import Counter, OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
parsed = json.load(open(Path(__file__).parent / 'parsed_tour_shows.json'))['shows']

TOUR_NAMES = {
    'dont-smile-at-me-tour': "Don't Smile at Me Tour",
    'wheres-my-mind-tour': "Where's My Mind Tour",
    '1-by-1-tour': '1 by 1 Tour',
    'when-we-all-fall-asleep-tour': 'When We All Fall Asleep Tour',
    'where-do-we-go-world-tour': 'Where Do We Go? World Tour',
    'happier-than-ever-world-tour': 'Happier Than Ever, The World Tour',
    'hit-me-hard-and-soft-tour': 'Hit Me Hard and Soft: The Tour',
}
TOUR_URLS = {
    'dont-smile-at-me-tour': "https://en.wikipedia.org/wiki/Don't_Smile_at_Me_Tour",
    'wheres-my-mind-tour': "https://en.wikipedia.org/wiki/Where's_My_Mind_Tour",
    '1-by-1-tour': 'https://en.wikipedia.org/wiki/1_by_1_Tour',
    'when-we-all-fall-asleep-tour': 'https://en.wikipedia.org/wiki/When_We_All_Fall_Asleep_Tour',
    'where-do-we-go-world-tour': 'https://en.wikipedia.org/wiki/Where_Do_We_Go%3F_World_Tour',
    'happier-than-ever-world-tour': 'https://en.wikipedia.org/wiki/Happier_Than_Ever,_The_World_Tour',
    'hit-me-hard-and-soft-tour': 'https://en.wikipedia.org/wiki/Hit_Me_Hard_and_Soft:_The_Tour',
}

COUNTRIES = {
    'United States': 'Estados Unidos',
    'Canada': 'Canadá',
    'England': 'Reino Unido',
    'Scotland': 'Reino Unido',
    'Northern Ireland': 'Reino Unido',
    'Wales': 'Reino Unido',
    'Ireland': 'Irlanda',
    'France': 'França',
    'Germany': 'Alemanha',
    'Netherlands': 'Países Baixos',
    'Belgium': 'Bélgica',
    'Switzerland': 'Suíça',
    'Italy': 'Itália',
    'Spain': 'Espanha',
    'Portugal': 'Portugal',
    'Denmark': 'Dinamarca',
    'Sweden': 'Suécia',
    'Norway': 'Noruega',
    'Austria': 'Áustria',
    'Poland': 'Polônia',
    'Czech Republic': 'República Tcheca',
    'Czechia': 'República Tcheca',
    'Russia': 'Rússia',
    'Mexico': 'México',
    'Brazil': 'Brasil',
    'Chile': 'Chile',
    'Argentina': 'Argentina',
    'Paraguay': 'Paraguai',
    'Colombia': 'Colômbia',
    'Philippines': 'Filipinas',
    'South Korea': 'Coreia do Sul',
    'Malaysia': 'Malásia',
    'Singapore': 'Singapura',
    'Thailand': 'Tailândia',
    'Japan': 'Japão',
    'Australia': 'Austrália',
    'New Zealand': 'Nova Zelândia',
}

# Only well-established Portuguese exonyms; everything else stays in its original spelling.
CITIES = {
    'Amsterdam': 'Amsterdã',
    'Antwerp': 'Antuérpia',
    'Berlin': 'Berlim',
    'Brussels': 'Bruxelas',
    'Cologne': 'Colônia',
    'Copenhagen': 'Copenhague',
    'Kraków': 'Cracóvia',
    'Lisbon': 'Lisboa',
    'London': 'Londres',
    'Madrid': 'Madri',
    'Mexico City': 'Cidade do México',
    'Milan': 'Milão',
    'Moscow': 'Moscou',
    'New Orleans': 'Nova Orleans',
    'New York': 'Nova York',
    'New York City': 'Nova York',
    'Philadelphia': 'Filadélfia',
    'Prague': 'Praga',
    'Quebec City': 'Cidade de Quebec',
    'Saint Petersburg': 'São Petersburgo',
    'San Francisco': 'São Francisco',
    'Seoul': 'Seul',
    'Singapore': 'Singapura',
    'Stockholm': 'Estocolmo',
    'Tokyo': 'Tóquio',
    'Vienna': 'Viena',
    'Zürich': 'Zurique',
}

# Human-written Portuguese annotations for entries that also appear in research/billie/shows.json.
NOTE_ADDITIONS = {
    ('2019-04-13', 'Indio'): ['Abertura da turnê no Coachella.'],
    ('2019-04-20', 'Indio'): ['Parte do festival Coachella Valley Music and Arts Festival.'],
    ('2019-11-17', 'Cidade do México'): ['Encerramento da turnê.'],
    ('2022-04-16', 'Indio'): ['Headliner do Coachella 2022.'],
    ('2022-04-23', 'Indio'): ['Parte do festival Coachella Valley Music and Arts Festival.', 'Headliner do Coachella 2022.'],
    ('2022-06-24', 'Pilton'): ['Headliner do Glastonbury 2022.'],
    ('2022-06-10', 'Londres'): ['Residência no The O2 (filme Billie Eilish: Live at The O2).'],
    ('2022-06-11', 'Londres'): ['Residência no The O2 (filme Billie Eilish: Live at The O2).'],
    ('2022-06-12', 'Londres'): ['Residência no The O2 (filme Billie Eilish: Live at The O2).'],
    ('2022-06-16', 'Londres'): ['Residência no The O2 (filme Billie Eilish: Live at The O2).'],
    ('2022-06-25', 'Londres'): ['Residência no The O2 (filme Billie Eilish: Live at The O2).'],
    ('2022-06-26', 'Londres'): ['Residência no The O2 (filme Billie Eilish: Live at The O2).'],
    ('2022-12-13', 'Inglewood'): ['Hometown Encore (três shows no Kia Forum).'],
    ('2022-12-15', 'Inglewood'): ['Hometown Encore (três shows no Kia Forum).'],
    ('2022-12-16', 'Inglewood'): ['Hometown Encore (três shows no Kia Forum).'],
    ('2025-07-19', 'Manchester'): ['Shows gravados para o filme 3D Hit Me Hard and Soft: The Tour (Live in 3D).'],
    ('2025-07-20', 'Manchester'): ['Shows gravados para o filme 3D Hit Me Hard and Soft: The Tour (Live in 3D).'],
    ('2025-07-22', 'Manchester'): ['Shows gravados para o filme 3D Hit Me Hard and Soft: The Tour (Live in 3D).'],
    ('2025-07-23', 'Manchester'): ['Shows gravados para o filme 3D Hit Me Hard and Soft: The Tour (Live in 3D).'],
}

TIME_MAP = {
    '5:30 PM': '17:30',
    '8:30 PM': '20:30',
    '7 PM': '19:00',
    '9 PM': '21:00',
}

def translate_city(city):
    return CITIES.get(city, city)

def translate_country(country):
    if country not in COUNTRIES:
        raise ValueError(f'unknown country {country!r}')
    return COUNTRIES[country]

def translate_note(note, date, city_raw):
    n = note.strip().rstrip('.')
    if n in TIME_MAP:
        return f'Show às {TIME_MAP[n]}.'
    if n.startswith('Promoted as '):
        return f'Divulgado como {n[len("Promoted as "):]}.'
    m = re.match(r'^Labeled as (.+?) in promotional material$', n)
    if m:
        return f'Divulgado como {translate_city(m.group(1))}.'
    if 'New Slang' in note:
        return 'Segundo show do dia: set acústico na club night New Slang.'
    tbc = "Billie's date TBC" in note
    fest = None
    m = re.search(r'(?:was|were) part of (?:the )?(.+)$', n)
    if m:
        fest = m.group(1)
    if fest is None:
        m = re.match(r'^This concert was part of (?:the )?(.+)$', n)
        if m: fest = m.group(1)
    if fest is None:
        m = re.match(r'^Part of (?:the )?(.+)$', n)
        if m: fest = m.group(1)
    if fest is not None:
        fest = fest.split('. Billie')[0].rstrip('.').strip()
        fest = re.sub(r'^The ', '', fest)
        fest = re.sub(r'^\d{4}\s+', '', fest)
        if fest.lower().startswith('festival '):
            fest = fest[len('festival '):]
        fest = {
            'Glastonbury Festival': 'Glastonbury',
            'Reading Festival': 'Reading',
            'Leeds Festival': 'Leeds',
            'FM4 Frequency Festival': 'FM4 Frequency',
        }.get(fest, fest)
        suffix = ' (data de Billie a confirmar)' if tbc else ''
        return f'Parte do festival {fest}{suffix}.'
    m = re.search(r'originally scheduled to take place (?:across two shows at|at) (.+)$', n)
    if m:
        v = m.group(1).rstrip('.').strip()
        v = re.sub(r'^the ', '', v)
        v = re.sub(r' in ([A-Z])', r' em \1', v)
        return f'Local original: {v}.'
    if 'originally scheduled for April 3, 2022' in note:
        return 'Adiado de 3 para 4 de abril de 2022 (conflito com o Grammy).'
    if 'originally scheduled for March 29' in note:
        return 'Adiado de 29 para 30 de março de 2023 (clima).'
    # Fallback: keep original English note (should not happen often)
    return note.strip()

shows = []
seen_keys = OrderedDict()
for r in parsed:
    slug = r['tour']
    city = translate_city(r['city_raw'])
    country = translate_country(r['country_raw'])
    venue = re.sub(r'\s+', ' ', r['venue_raw']).strip()
    notes = []
    for raw_note in r['notes']:
        t = translate_note(raw_note, r['date'], r['city_raw'])
        if t and t not in notes:
            notes.append(t)
    for extra in NOTE_ADDITIONS.get((r['date'], city), []):
        if extra not in notes:
            notes.append(extra)
    show = {
        'date': r['date'],
        'city': city,
        'country': country,
        'venue': venue,
        'tour': TOUR_NAMES[slug],
        'note': ' '.join(notes),
        'upcoming': False,
        'sourceUrl': TOUR_URLS[slug],
        '_origin': f'wiki:{slug}',
    }
    shows.append(show)

# Verified festival / one-off entries from research/billie/shows.json that are NOT in the tour tables
EXTRAS = [
    {
        'date': '2019-10-19', 'city': 'Los Angeles', 'country': 'Estados Unidos',
        'venue': 'Hollywood Bowl', 'tour': 'Show avulso',
        'note': 'We Can Survive 2019 (Hollywood Bowl).',
        'sourceUrl': 'https://en.wikipedia.org/wiki/List_of_Billie_Eilish_live_performances',
        '_origin': 'shows.json:hollywood-bowl-2019-we-can-survive',
    },
    {
        'date': '2024-08-11', 'city': 'Long Beach', 'country': 'Estados Unidos',
        'venue': 'Belmont Shore', 'tour': 'Show avulso',
        'note': 'Cerimônia de encerramento das Olimpíadas de 2024 (handover para Los Angeles 2028).',
        'sourceUrl': 'https://en.wikipedia.org/wiki/Billie_Eilish',
        '_origin': 'shows.json:olympics-closing-2024',
    },
    {
        'date': '2027-06-23', 'city': 'Pilton', 'country': 'Reino Unido',
        'venue': 'Worthy Farm', 'tour': 'Festival',
        'note': 'Glastonbury 2027: headliner anunciada em novembro de 2026.',
        'upcoming': True,
        'sourceUrl': 'https://en.wikipedia.org/wiki/Billie_Eilish',
        '_origin': 'shows.json:glastonbury-2027-headliner',
    },
    {
        'date': '2027-06-30', 'city': 'Roskilde', 'country': 'Dinamarca',
        'venue': 'Roskilde Festival', 'tour': 'Festival',
        'note': 'Roskilde Festival 2027: headliner anunciada em novembro de 2026.',
        'upcoming': True,
        'sourceUrl': 'https://www.iqmagazine.com/2026/11/festival-news-billie-eilish-unveils-more-summer-headline-slots',
        '_origin': 'shows.json:roskilde-2027',
    },
    {
        'date': '2027-07-03', 'city': 'Londres', 'country': 'Reino Unido',
        'venue': 'Hyde Park', 'tour': 'Festival',
        'note': 'BST Hyde Park 2027: headliner anunciada em novembro de 2026.',
        'upcoming': True,
        'sourceUrl': 'https://www.iqmagazine.com/2026/11/festival-news-billie-eilish-unveils-more-summer-headline-slots',
        '_origin': 'shows.json:bst-hyde-park-2027',
    },
]

for e in EXTRAS:
    e.setdefault('note', '')
    e.setdefault('upcoming', False)
    key = (e['date'], e['city'])
    if key in [(s['date'], s['city']) for s in shows]:
        print('WARNING: extra duplicates existing show, skipping:', e['_origin'], key, file=sys.stderr)
        continue
    shows.append(e)

shows.sort(key=lambda s: s['date'])  # stable: preserves table order for same-day double shows

# Dedupe report / duplicate date+city counters
dup_pairs = Counter((s['date'], s['city']) for s in shows)
dups = {f'{d}|{c}': n for (d, c), n in dup_pairs.items() if n > 1}
# validate without inventing
for s in shows:
    assert re.match(r'^\d{4}-\d{2}-\d{2}$', s['date']), s
    assert s['city'] and s['country'] and s['venue'] and s['tour'], s

json.dump({'shows': shows, 'duplicates': dups}, open(Path(__file__).parent / 'archive_built.json', 'w'), ensure_ascii=False, indent=1)

def ts_str(v):
    return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"

lines = []
lines.append('// Generated by research/shows/build_archive.py — do not edit by hand.')
lines.append('// Sources: Wikipedia tour-date tables (7 headlining tours) + verified festivals/one-offs from research/billie/shows.json.')
lines.append('// See research/shows/README.md for parsing details, counts, gaps and dedupe report.')
lines.append('')
lines.append('export interface ArchiveShowSeed {')
lines.append('  date: string;        // YYYY-MM-DD')
lines.append('  city: string;')
lines.append('  country: string;')
lines.append('  venue: string;')
lines.append('  tour: string;')
lines.append('  note?: string;')
lines.append('  upcoming?: boolean;')
lines.append('  sourceUrl?: string;')
lines.append('}')
lines.append('')
lines.append('export const archiveShows: ArchiveShowSeed[] = [')
for s in shows:
    lines.append('  {')
    lines.append(f"    date: {ts_str(s['date'])},")
    lines.append(f"    city: {ts_str(s['city'])},")
    lines.append(f"    country: {ts_str(s['country'])},")
    lines.append(f"    venue: {ts_str(s['venue'])},")
    lines.append(f"    tour: {ts_str(s['tour'])},")
    if s.get('note'):
        lines.append(f"    note: {ts_str(s['note'])},")
    if s.get('upcoming'):
        lines.append('    upcoming: true,')
    if s.get('sourceUrl'):
        lines.append(f"    sourceUrl: {ts_str(s['sourceUrl'])},")
    lines.append('  },')
lines.append('];')
lines.append('')
out = ROOT / 'src/lib/shows-archive-data.ts'
out.write_text('\n'.join(lines))

counts = Counter(s['tour'] for s in shows)
print('TOTAL', len(shows))
for k, v in counts.items():
    print(f'{k}: {v}')
print('duplicates (date+city):', dups)
print('wrote', out)
