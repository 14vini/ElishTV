# Eilish TV+ — Hub Central da Billie Eilish

Web app em Next.js 16 (App Router) com feed de vídeos oficiais do YouTube, notícias ao vivo com filtro de idioma, arquivo cronológico de turnês/shows com setlists e vídeos de fãs embutidos, além do catálogo, eras, linha do tempo e área de fãs.

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # preencha as chaves que tiver (funciona sem todas)
npm run dev                  # http://localhost:3000
```

Build de produção:

```bash
npm run build
npm run start
```

Auditoria de fluxo humano (Chrome headless via CDP, sem dependências extras — espera um servidor rodando):

```bash
UX_BASE_URL=http://127.0.0.1:3000 npm run audit:ux   # prints em screens/ux/ e relatório JSON
```

O app funciona **sem nenhuma chave configurada**: YouTube usa os vídeos com ID verificado do catálogo local, notícias usam o arquivo local (ou Google News RSS, que não precisa de chave), e shows usam o arquivo local. Ao preencher as chaves, as fontes ao vivo entram automaticamente.

## Variáveis de ambiente (`.env.local`)

| Variável | Obrigatória? | Para que serve |
| --- | --- | --- |
| `YOUTUBE_API_KEY` | Para feed oficial + buscas | YouTube Data API v3: uploads do canal `@BillieEilish` (incluindo Shorts) e busca de vídeos de fãs por show. |
| `YOUTUBE_CHANNEL_ID` | Não | ID `UC...` do canal; se vazio resolve `@BillieEilish`. |
| `YOUTUBE_HANDLE` | Não | Handle padrão `BillieEilish`. |
| `YOUTUBE_MAX_RESULTS` | Não | Quantos uploads recentes carregar (padrão 24, máx. 50). |
| `YOUTUBE_FEED_CACHE_MINUTES` | Não | Cache do feed oficial (padrão 30 min). |
| `YOUTUBE_SEARCH_CACHE_TTL_MINUTES` | Não | Cache de cada busca de show (padrão 10080 = 7 dias). |
| `YOUTUBE_SEARCH_DAILY_LIMIT` | Não | Trava de segurança de cota: máximo de `search.list` por dia (padrão 20; cada um custa 100 unidades). |
| `SETLISTFM_API_KEY` | Para arquivo completo | Setlist.fm: todos os shows e setlists reais (header `x-api-key`). |
| `SETLISTFM_ARTIST_MBID` | Não | MBID da artista para pular a busca de artista. |
| `SETLISTFM_MAX_PAGES` | Não | Páginas de 20 setlists por atualização (padrão 8; 1–40). |
| `TICKETMASTER_API_KEY` | Não | Ticketmaster Discovery: shows futuros. |
| `NEWS_PROVIDER` | Não | `google` (padrão, Google News RSS sem chave) ou `newsapi`. |
| `NEWS_API_KEY` | Só com `newsapi` | Chave da NewsAPI. |
| `NEWS_CACHE_MINUTES` | Não | Cache do feed de notícias (padrão 15 min). |
| `SHOWS_CACHE_HOURS` | Não | Cache do arquivo de shows (padrão 6 h; cache em `data/cache`, ignorado pelo git). |

> Segurança: todas as chaves ficam só no servidor (route handlers e server components). Nenhuma é exposta no bundle do cliente. `.env*` está no `.gitignore`; apenas `.env.example` é versionado.

## Estrutura de pastas (partes novas do hub)

```
src/
├─ app/
│  ├─ page.tsx                      # Início / Feed: hero, linhas, vídeos oficiais, notícias e postagens
│  ├─ videos/
│  │  ├─ page.tsx                   # Aba "Vídeos Oficiais" (server, dados ao vivo/cache)
│  │  └─ OfficialVideosExplorer.tsx # Player + fila + filtros Todos/Vídeos/Shorts
│  ├─ news/page.tsx                 # Aba "Notícias": RSS ao vivo + filtro ?lang=pt|en|es + redes
│  ├─ shows/
│  │  ├─ page.tsx                   # Aba "Turnês & Shows": guias + arquivo cronológico
│  │  ├─ ShowsArchive.tsx           # Filtros por ano/país/cidade + agrupamento por ano
│  │  └─ [id]/
│  │     ├─ page.tsx                # Show: player de vídeos de fãs + setlist ao lado
│  │     └─ ShowMedia.tsx           # Busca no YouTube via API, player embutido, busca por música
│  └─ api/
│     ├─ youtube/videos/route.ts    # GET uploads oficiais do canal
│     ├─ youtube/search/route.ts    # GET busca de vídeos (fan videos) com cache + cota
│     ├─ news/route.ts              # GET notícias ?lang=pt|en|es
│     ├─ shows/route.ts             # GET arquivo de shows (?year=&country=&q=)
│     ├─ shows/[id]/route.ts        # GET um show + setlist
│     └─ social/route.ts            # GET contas oficiais + postagens agregadas
├─ lib/
│  ├─ format.ts                     # Datas pt-BR sem depender de timezone
│  ├─ server/
│  │  ├─ cache.ts                   # Cache em memória + arquivo (data/cache) com TTL e stale-on-error
│  │  ├─ youtube.ts                 # YouTube Data API v3, quota guard, fallback local
│  │  ├─ news.ts                    # Google News RSS (sem chave) / NewsAPI + fallback
│  │  ├─ shows.ts                   # Setlist.fm + Ticketmaster + arquivo local
│  │  └─ social.ts                  # Contas oficiais + agregação YouTube/notícias
└─ shared/ui/
   ├─ VideoTile.tsx                 # Card 16:9 de vídeo do YouTube
   ├─ HeaderShell.tsx               # Nav: Home, Shows, Vídeos, Notícias, Eras, Fãs
   └─ MobileTabBar.tsx              # Abas mobile: Início, Vídeos, Shows, Notícias, Eras
```

## Rotas de API

| Rota | Descrição |
| --- | --- |
| `GET /api/youtube/videos` | Uploads recentes do canal oficial (YouTube Data API v3; fallback = catálogo verificado). |
| `GET /api/youtube/search?q=...&max=8` | Busca vídeos no YouTube (padrão usado pelos shows: `Billie Eilish [Cidade] [Ano] full show`). Cache de 7 dias + limite diário de buscas. |
| `GET /api/news?lang=pt\|en\|es` | Feed de notícias ao vivo (Google News RSS ou NewsAPI). |
| `GET /api/shows?year=&country=&q=` | Arquivo cronológico de shows com setlists. |
| `GET /api/shows/:id` | Um show específico. |
| `GET /api/social` | Contas oficiais + postagens agregadas (YouTube + notícias), pronto para redes sociais nativas. |

## Cache e cota da YouTube Data API

- `getCached` grava cada resposta em `data/cache/<chave>-<hash>.json` com TTL próprio e também mantém em memória. Se a API falhar ou a cota acabar, o último cache disponível é servido (stale-on-error).
- **Feed oficial**: `channels.list` + `playlistItems.list` + `videos.list` (3 unidades por atualização, a cada 30 min). Não usa `search.list`.
- **Vídeos por show**: cada busca usa `GET /api/youtube/search` com `q` normalizado e fica em cache por 7 dias (`YOUTUBE_SEARCH_CACHE_TTL_MINUTES`). Refreshes e navegação entre cidades não gastam cota de novo.
- **Trava de cota**: `data/cache/youtube-search-quota.json` registra buscas por dia (UTC) e bloqueia novas buscas quando passa de `YOUTUBE_SEARCH_DAILY_LIMIT` (padrão 20 → 2.000 unidades de 10.000/dia). Ao atingir o limite, a UI mostra aviso e o link "Abrir busca no YouTube".
- **Setlist.fm**: arquivo completo em cache por `SHOWS_CACHE_HOURS` (6 h); o MBID do artista fica em cache por 30 dias.
- **Notícias**: cache de 15 min por idioma.

## Como funcionam as abas

1. **Início / Feed** (`/`): hero com auto-avanço sempre ativo (sem pausar no hover), swipe, setas só no hover, dots visíveis, arte real do YouTube/trailer como pôster e prévia em vídeo com som no slide ativo (se o navegador bloquear autoplay com áudio, aparece o botão "Ativar som"); título na fonte/cor da era; gradiente que funde o carrossel ao fundo da home (que segue a cor da era do slide); linhas horizontais com arrastar/scroll/setas (Continuar assistindo, Turnês em vídeo com prévias das intros, Videoclipes, Ao vivo & especiais, Últimos vídeos oficiais, Top 10, Entrevistas, Explorar por era com capas originais) e "Do feed" (notícias + postagens). Navegação: Home, Shows, Vídeos, Música, Eras, Notícias no desktop; Início, Vídeos, Música, Shows e Eras no mobile (Fãs, Linha do tempo e Notícias no rodapé).
2. **Shows / Turnês & Shows** (`/shows`): seletor compacto de guias das turnês + arquivo cronológico com **357 shows** extraídos das tabelas de turnês da Wikipédia (2017–2025 + festivais e 2027 anunciados), agrupado por ano, ordenável (mais recentes/mais antigos) e filtrável por ano, país e cidade/venue/turnê. Cada cidade abre `/shows/[id]` com o setlist ao lado e vídeos de fãs buscados no YouTube (`Billie Eilish [Cidade] [Ano] full show`) e embutidos no player. A busca funciona com `YOUTUBE_API_KEY` (com trava de cota) ou, sem chave, pelo fallback de busca pública do YouTube com cache de 7 dias. A página `/tours` mostra os cards das 7 turnês com prévia em vídeo (intro) ao passar o mouse e o hero de `/tours/[slug]` toca a intro em loop como fundo (respeitando reduced motion).
3. **Vídeos** (`/videos`): **Gaveta de Clipes 3D** — um palco estilo Apple TV (16:9, max ~960px) mostra o clipe selecionado; abas discretas (Todos / Por era / Por álbum) e um botão compacto de ordenação controlam as gavetas; passar o mouse/focar num card seleciona o clipe no palco com transição 3D, e clicar abre o player em `/watch/[slug]`. Thumbnails reais do YouTube com fallback maxres → sddefault → hqdefault. A aba **Canal oficial** mantém os uploads do canal @BillieEilish via YouTube Data API v3 (ou catálogo verificado) com filtros Todos/Vídeos/Shorts.
4. **Música / Discografia** (`/music`): 2 abas (Álbuns / Músicas) com filtros de ano e tipo em selects compactos (Singles & features incluído em Músicas); 5 lançamentos (álbuns/EPs) com capas originais inteiras na "gaveta de vinis" — cada capa preenche o card inteiro e funciona como sleeve, com o disco de vinil (redondo, centrado atrás) saindo e girando ao passar o mouse/focar (e o disco selecionado fica semissaindo); abaixo, um deck de vinil com a capa no selo central, braço, faixa ativa (atualizada ao passar o mouse nas faixas), controles de faixa anterior/próxima, play que abre o clipe oficial (ou YouTube) e barra de progresso pela posição da faixa; 51 faixas, 22 singles/participações/trilhas e **65 músicas únicas em ordem de lançamento**; vínculo automático dos 25 clipes do catálogo às músicas correspondentes, com busca, filtro por ano e ações "Clipe", YouTube, Spotify e Apple Music. O catálogo completo tem **77 títulos** (clipes, sessões Amazon Music Songline, Amazon Prime Video/Prime Day Show, COLORS, Apple Music, trailers, entrevistas e bastidores).
5. **Notícias** (`/news`): Google News RSS em tempo real com filtro Português / English / Español + seção de redes e postagens oficiais.
6. **Eras** (`/eras`): o fundo da página inteira muda para a cor da era selecionada (dark/light com contraste verificado), hero usa a capa original inteira (sem corte); os cards da era têm efeito de pilha (camadas atrás da thumb, estilo Stitch) e os da home também usam as capas originais.
7. **Player**: `/watch/[slug]` compacto e centralizado (largura máx. ~980px, limitada pela altura da viewport, sem hero de tela cheia) em página normal com fundo da era; controles flutuantes em overlay dentro do vídeo (sem barra de botões embaixo e sem textos sobre os atalhos), pôster limpo com clique-para-tocar, atalhos de teclado, volume, seek, tela cheia, erro amigável com "Abrir no YouTube"/"Tentar novamente"; plataformas extras (`otherPlatforms`, ex.: Prime Video) aparecem como ações secundárias.

## Notas e limites conhecidos

- Sem `YOUTUBE_API_KEY`, a busca de vídeos de fãs não consulta o YouTube: a página do show mostra o aviso e o link de busca manual. O feed oficial continua com os vídeos verificados do catálogo.
- Sem `SETLISTFM_API_KEY`, o arquivo de shows usa dados locais conferidos (sem setlists). Com a chave, os setlists reais são carregados e sobrescrevem os shows locais da mesma data.
- Integrações nativas de Instagram/TikTok/X não existem publicamente sem aprovação; a seção "Postagens e atualizações" já agrega YouTube + notícias e expõe `/api/social` para plugar essas fontes depois.
- Persistência de fãs e cache são arquivos locais em `data/` (não funciona em serverless/read-only sem adaptar para banco/Redis).
- O player embutido usa o IFrame API do YouTube; em ambientes sem codecs/rede (ex.: Chrome headless de QA) ele mostra o fallback "Abrir no YouTube" — em navegador normal toca normalmente.
