# Architecture — Eilish TV+

## Estrutura (`src/`)

```
app/
  layout.tsx                 # Root layout: fontes Instrument Serif/Sans, data-theme="dark", metadata
  globals.css                # Design tokens claros/escuros + @theme inline + tipografia + reduzir movimento
  page.tsx                   # Home (Server Component)
  eras/page.tsx              # Eras Archive (?era=<id>) (Server Component)
  tours/page.tsx             # The Tours (Server Component)
  search/page.tsx            # Search & Browse (?q=&category=) (Server Component)
  films/[slug]/page.tsx      # Film Detail + generateMetadata (Server Component)
  api/
    films/route.ts           # GET /api/films?era=&type=&category=&q=
    films/[slug]/route.ts    # GET /api/films/:slug
    eras/route.ts            # GET /api/eras (eras + browseCategories)
    search/route.ts          # GET /api/search?q=&category=
shared/ui/
  AppShell.tsx               # Header (nav + Surprise Me + avatar), slot, footer
  Badge.tsx Button.tsx EmptyState.tsx Input.tsx Panel.tsx Row.tsx Toast.tsx
  MediaCard.tsx SectionHeader.tsx
  FilmActions.tsx SearchField.tsx SurpriseMeButton.tsx   # ilhas 'use client'
lib/
  brand-config.ts            # Nome, tagline, initials, locale, metadata
  catalog.ts                 # Catálogo tipado (filmes, eras, categorias) + seletores
  utils.ts                   # cn()
```

## Contrato para o app SwiftUI

As rotas de página e os Route Handlers expõem os mesmos recursos; o cliente nativo pode consumir `/api/*` ou navegar para as mesmas URLs de conteúdo:

| Recurso | Página | JSON |
| --- | --- | --- |
| Home / destaques | `/` | `GET /api/films` |
| Eras | `/eras?era=<id>` | `GET /api/eras` |
| Tours | `/tours` | `GET /api/films?type=Concert%20Film` |
| Busca | `/search?q=&category=` | `GET /api/search?q=&category=` |
| Detalhe | `/films/<slug>` | `GET /api/films/<slug>` |

`Film`, `Era`, `BrowseCategory`, `Chapter` e `Credit` são tipados em `src/lib/catalog.ts`; os campos de `Film` (slug, title, type, year, duration, eraId, image, description, formats, chapters, cast, progress) são o contrato estável a ser espelhado no modelo Swift.

## Design system

Tokens CSS centralizados em `src/app/globals.css` (`:root`/`[data-theme='dark']` e `[data-theme='light']`), mapeados para utilitários Tailwind 4 via `@theme inline`. Tema escuro é o padrão em toda tela; o tema claro existe para tokens/QA. Tipografia: `Instrument Serif` (display) + `Instrument Sans` (headline/title/body/label) via `next/font/google`. Animações respeitam `prefers-reduced-motion`.

Imagens em `public/images/` foram extraídas dos HTMLs do Stitch (base64 inline) e convertidas em arquivos locais.
