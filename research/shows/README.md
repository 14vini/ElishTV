# Arquivo de shows — Billie Eilish (pesquisa e geração)

Fonte dos dados estáticos: `src/lib/shows-archive-data.ts` (gerado por `build_archive.py` e consumido por `src/lib/server/shows.ts`).

## Resumo

- **Total de shows no arquivo:** **357**
  - Tabelas de turnês da Wikipedia: **352** linhas
  - Extras verificados (`shows.json`): 5 (2 shows avulsos + 3 headliners futuros de 2027)
- **Período coberto:** 2017-10-04 (Santa Ana, abertura da Don't Smile at Me Tour) até 2027-07-03 (BST Hyde Park, anunciado)

| Turnê / grupo | Shows | Primeiro show | Último show |
|---|---:|---|---|
| Don't Smile at Me Tour | 17 | 2017-10-04 Santa Ana | 2017-11-02 Londres |
| Where's My Mind Tour | 28 | 2018-02-14 Londres | 2018-04-07 Salt Lake City |
| 1 by 1 Tour | 45 | 2018-10-20 Oakland | 2019-03-09 Barcelona |
| When We All Fall Asleep Tour | 65 | 2019-04-13 Indio (Coachella) | 2019-11-17 Cidade do México (Corona Capital) |
| Where Do We Go? World Tour | 3 | 2020-03-09 Miami | 2020-03-12 Raleigh |
| Happier Than Ever, The World Tour | 88 | 2022-02-03 Nova Orleans | 2023-04-02 Guadalajara |
| Hit Me Hard and Soft: The Tour | 106 | 2024-09-29 Cidade de Quebec | 2025-11-23 São Francisco |
| Show avulso (We Can Survive 2019, Olimpíadas 2024) | 2 | 2019-10-19 Los Angeles | 2024-08-11 Long Beach |
| Festival (2027, anunciados, `upcoming: true`) | 3 | 2027-06-23 Pilton (Glastonbury) | 2027-07-03 Londres (BST Hyde Park) |
| **Total** | **357** | | |

### Contagem por tabela/ano da Wikipedia

- Don't Smile at Me Tour: 1 tabela (2017) → 17.
- Where's My Mind Tour: 1 tabela (2018) → 28.
- 1 by 1 Tour: 1 tabela (2018–2019) → 45.
- When We All Fall Asleep Tour: 1 tabela (2019) → 65.
- Where Do We Go? World Tour: tabela de 2020 → 3 (tabela separada de cancelados excluída).
- Happier Than Ever, The World Tour: tabela 2022 → 80; tabela 2023 → 8; total 88 (tabela de cancelados excluída).
- Hit Me Hard and Soft: The Tour: tabela 2024 → 36; tabela 2025 → 70; total 106.

## Fontes

- API do Wikipedia (sem chave): `https://en.wikipedia.org/w/api.php?action=parse&page=<PAGE>&prop=wikitext&format=json&formatversion=2&redirects=1`, com User-Agent `EilishTVResearch/1.0`.
- Páginas (wikitext bruto salvo em `raw/`):
  - https://en.wikipedia.org/wiki/Don't_Smile_at_Me_Tour
  - https://en.wikipedia.org/wiki/Where's_My_Mind_Tour
  - https://en.wikipedia.org/wiki/1_by_1_Tour
  - https://en.wikipedia.org/wiki/When_We_All_Fall_Asleep_Tour
  - https://en.wikipedia.org/wiki/Where_Do_We_Go%3F_World_Tour
  - https://en.wikipedia.org/wiki/Happier_Than_Ever,_The_World_Tour
  - https://en.wikipedia.org/wiki/Hit_Me_Hard_and_Soft:_The_Tour
  - https://en.wikipedia.org/wiki/List_of_Billie_Eilish_live_performances (consultada; ver "Lacunas")
- `research/billie/shows.json` para festivais/shows avulsos e anúncios de 2027.

## Como as tabelas foram interpretadas

Scripts: `parse_wiki.py` (parser de wikitables) → `extract_tours.py` (extração/limpeza/datas) → `build_archive.py` (traduções, notas, dedupe e geração do `.ts`).

- O parser percorre linhas `{| ... |}` e expande `rowspan`/`colspan` numa grade, ignorando linhas de legenda (`|+`), linhas de seção/região (`! colspan=... | North America`, `Leg 1 – ...`), linhas de total (`Total`) e linhas vazias.
- Células com atributos sem conteúdo (ex.: `rowspan="2" {{N/A}}`) e células de cabeçalho com `scope="row"` foram tratadas; `refs` (`<ref>…</ref>`) foram removidas; notas `{{efn|…}}` foram extraídas e convertidas em `note` em português.
- Datas: todas as linhas das tabelas de turnê tinham data completa ("October 20, 2018") ou mês + dia com ano no cabeçalho ("February 3" + `Date (2022)`). **Nenhuma linha de turnê usou intervalo de datas**; não houve necessidade de expandir `July 19–23` em datas consecutivas (os quatro shows de Manchester 2025 já estão em linhas separadas).
- **Linhas ignoradas:** nenhuma linha de show foi descartada por data/campo ilegível (0 problemas de parse). Foram ignoradas apenas linhas estruturais (cabeçalhos, seções de continente/leg, totais e linhas vazias) e as tabelas de shows cancelados/accolades.
- Datas de shows cancelados **não** entram no arquivo (Where Do We Go? tem 50 cancelados na tabela separada; Happier Than Ever tem 3).
- Nomes: países traduzidos para português (ex.: England/Scotland/Northern Ireland → Reino Unido; Czechia/Czech Republic → República Tcheca; Netherlands → Países Baixos). Cidades traduzidas só quando há exônimo consagrado (Londres, Berlim, Nova York, Filadélfia, São Francisco, Cidade do México, Milão, Zurique, Praga, Viena, Cracóvia, Moscou, São Petersburgo, Copenhague, Estocolmo, Amsterdã, Bruxelas, Madri, Lisboa, Tóquio, Seul, Singapura, Antuérpia, Colônia, Nova Orleans, Cidade de Quebec). Demais cidades e todos os venues/festivais ficam no nome original.
- `sourceUrl` em cada seed aponta para a página da Wikipedia da turnê (ou fonte do shows.json nos extras).

## Dedupe / combinação com `research/billie/shows.json`

| Item do shows.json | Situação | Ação |
|---|---|---|
| Coachella 2019 (13 e 20/04, Indio) | Já nas linhas da When We All Fall Asleep Tour (13/04 e 20/04) | Mantida a linha da turnê; nota "Abertura da turnê no Coachella." em 13/04 e nota de festival em ambas |
| Coachella 2022 (16 e 23/04, Indio) | Já nas linhas da Happier Than Ever (16/04 e 23/04) | Mantidas as linhas da turnê; nota "Headliner do Coachella 2022." |
| Glastonbury 2022 (24/06, Pilton) | Já na linha da Happier Than Ever | Mantida a linha da turnê; nota "Headliner do Glastonbury 2022." |
| Lollapalooza Berlin 2019 (07/09, Berlim) | Já na linha da When We All Fall Asleep Tour | Mantida a linha da turnê com nota de festival existente |
| Corona Capital 2019 (17/11, Cidade do México) | Já na linha da When We All Fall Asleep Tour | Mantida a linha da turnê; nota "Encerramento da turnê." |
| The O2 2022 (10, 11, 12, 16, 25 e 26/06, Londres) | Já nas linhas da Happier Than Ever | Mantidas as 6 linhas; nota de residência/filme "Billie Eilish: Live at The O2" |
| Kia Forum Hometown Encore 2022 (13, 15 e 16/12, Inglewood) | Já nas linhas da Happier Than Ever | Mantidas as 3 linhas; nota "Hometown Encore" |
| Co-op Live Manchester 2025 (19, 20, 22 e 23/07, Manchester) | Já nas linhas da Hit Me Hard and Soft | Mantidas as 4 linhas; nota do filme 3D |
| We Can Survive 2019 (19/10, Los Angeles) | Não está nas tabelas de turnê | **Adicionado** como "Show avulso" (Hollywood Bowl) |
| Hollywood Bowl 2021 (filme) | Não é show ao vivo | **Ignorado** (conforme o briefing) |
| Olimpíadas 2024 — encerramento (11/08, Long Beach) | Não está nas tabelas de turnê | **Adicionado** como "Show avulso" (Belmont Shore) |
| Glastonbury 2027 (23/06, Pilton) | Anunciado | **Adicionado** como "Festival", `upcoming: true` |
| Roskilde 2027 (30/06, Roskilde) | Anunciado | **Adicionado** como "Festival", `upcoming: true` |
| BST Hyde Park 2027 (03/07, Londres) | Anunciado | **Adicionado** como "Festival", `upcoming: true` |

### Duplicidades dentro do arquivo

- `2018-11-07 | Washington, D.C.` → 2 shows no mesmo dia/cidade: 17:30 e 20:30 no 9:30 Club (1 by 1 Tour), ambos mantidos.
- `2019-03-07 | Londres` → 2 shows no mesmo dia/cidade: 19:00 e 21:00 no PRYZM Kingston (o segundo foi set acústico na club night New Slang), ambos mantidos.
- Nenhuma outra combinação data+cidade se repete. Em `shows.ts`, os IDs são `archive-${date}-${slug(city)}` e recebem sufixo `-2` na segunda ocorrência (ex.: `archive-2018-11-07-washington-d-c-2`).
- No merge com Setlist.fm/Ticketmaster, `dedupeShows` continua deduplicando por **data** (prioridade setlistfm > ticketmaster > local), como antes; sem chaves configuradas, `getShows()` devolve todos os 357 registros do arquivo, ordenados por data decrescente.

## Lacunas e discrepâncias

- **1 by 1 Tour:** a tabela tem 45 linhas de show; a infobox/lista de turnês diz 44. A diferença decorre dos dois dias com dois shows cada (07/11/2018 e 07/03/2019) e/ou dos shows de rádio de dezembro de 2018 listados na tabela. Todas as 45 linhas da tabela foram mantidas.
- **When We All Fall Asleep Tour:** a tabela tem 65 linhas de show; a infobox/lista de turnês diz 66. A tabela também inclui apresentações em festivais (Coachella, Glastonbury, Lollapalooza Berlim, Corona Capital etc.). Todas as 65 linhas foram mantidas; a linha extra da infobox não foi localizada na tabela.
- **Shows cancelados:** não incluídos (não foram realizados). A turnê Where Do We Go? terminou após 3 shows por causa da pandemia; as 50 datas canceladas estão na tabela separada da Wikipedia.
- **Página "List of Billie Eilish live performances":** foi baixada e conferida (`raw/list-of-live-performances.wikitext`). Ela contém one-offs desde 2016 (o primeiro show, 11/03/2016 no The Hi Hat, Los Angeles), festivais, premiações, TV e rádio. Seguindo o escopo do briefing, foram incorporados apenas os festivais/one-offs já verificados em `research/billie/shows.json`; os demais one-offs antigos e performances de TV/premiação **não** foram adicionados. Ficam como expansão futura caso o produto queira cobrir 2016 e aparições de mídia.
- **Notas `efn` nomeadas:** referências do tipo `{{efn|name=Coachella}}` sem texto repetido não geram nota automática; notas relevantes foram adicionadas manualmente (Coachella 2019/2022, Glastonbury 2022 etc.). A nota de 20/04/2019 e 23/04/2022 foi preenchida manualmente.
- **Datas futuras/2026:** não foi encontrada turnê headline em 2026 nas fontes; datas não corroboradas foram excluídas conforme `shows.json`.
- **Traduções:** nomes de venues e festivais foram mantidos no original em inglês; cidades sem exônimo consagrado também. Pequenas divergências de grafia de cidade seguem a Wikipedia (ex.: "Bærum", "Sankt Pölten", "Casalecchio di Reno").

## Validação

- `npx tsc --noEmit` → exit 0.
- `archiveShows` ordenado ascendente por `date`; 357 seeds; 3 com `upcoming: true`; todos com `sourceUrl`.
- Contagem por turnê confere com o número de linhas de dados extraídas das tabelas (0 erros de parse).

## Reprodutibilidade

```bash
cd research/shows
python3 parse_wiki.py       # raw/*.wikitext -> parsed_tables.json
python3 extract_tours.py    # parsed_tables.json -> parsed_tour_shows.json
python3 build_archive.py    # parsed_tour_shows.json -> src/lib/shows-archive-data.ts + archive_built.json
```

Arquivos gerados mantidos nesta pasta: `parsed_tour_shows.json` (linhas extraídas com notas brutas) e `archive_built.json` (snapshot do arquivo final com relatório de duplicidades). `parsed_tables.json` é intermediário grande e pode ser regenerado por `parse_wiki.py`.
