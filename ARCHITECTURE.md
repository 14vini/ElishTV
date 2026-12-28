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
  films/[slug]/player/page.tsx # Player imersivo (Server Component + ilha PlayerStage)
  api/
    films/route.ts           # GET /api/films?era=&type=&category=&q=
    films/[slug]/route.ts    # GET /api/films/:slug
    eras/route.ts            # GET /api/eras (eras + browseCategories)
    search/route.ts          # GET /api/search?q=&category=
shared/ui/
  AppShell.tsx               # Header liquid glass (nav + ThemeToggle + Surprise Me + avatar), slot, footer
  Badge.tsx Button.tsx EmptyState.tsx Input.tsx Panel.tsx Row.tsx Toast.tsx
  MediaCard.tsx PosterCard.tsx ContinueWatchingCard.tsx SectionHeader.tsx
  ThemeToggle.tsx HeroCarousel.tsx PlayerStage.tsx DetailTopControls.tsx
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
| Player | `/films/<slug>/player` | `GET /api/films/<slug>` (chapters) |

`Film`, `Era`, `BrowseCategory`, `Chapter` e `Credit` são tipados em `src/lib/catalog.ts`; os campos de `Film` (slug, title, type, year, duration, eraId, image, description, formats, chapters, cast, progress) são o contrato estável a ser espelhado no modelo Swift.

## Design system

Tokens CSS centralizados em `src/app/globals.css` (`:root`/`[data-theme='dark']` e `[data-theme='light']`), mapeados para utilitários Tailwind 4 via `@theme inline`. Tema escuro é o padrão em toda tela; o `ThemeToggle` no header alterna para o tema claro, persiste a escolha em `localStorage` (`eilish-tv-theme`) e um script inline no `layout.tsx` aplica o tema antes da hidratação. Cores sobre arte/imagem usam tokens fixos `media`/`on-media`/`on-media-variant`/`media-primary`, e controles sobre arte usam `.liquid-glass-dark` para manter contraste nos dois temas. Tipografia: `Instrument Serif` (display) + `Instrument Sans` (headline/title/body/label) via `next/font/google`. Animações (`atv-reveal`, `atv-card-frame`, `atv-sheen`) respeitam `prefers-reduced-motion`.

Imagens em `public/images/` foram extraídas dos HTMLs do Stitch (base64 inline) e convertidas em arquivos locais.

## App iOS (`ios/`)

Projeto Xcode `ios/EilishTV.xcodeproj` (iOS 26.0, `com.eilishtv.app`, Swift 6 strict concurrency, SPM Alamofire 5.12.2). Referências visuais: `screens/*-mobile/` (5 screens iPhone do Stitch). A paleta (`Palette`) é adaptativa via `UIColor` dinâmico (tokens do Stitch para claro/escuro) e o app segue a aparência do sistema; os carrosséis horizontais da Home e as abas de Eras são full-bleed com `.contentMargins(.horizontal, Spacing.md, for: .scrollContent)`.

```
ios/EilishTV/
  Info.plist                  # API_BASE_URL (padrão http://localhost:3000/api), NSAllowsLocalNetworking
  Assets.xcassets/            # AppIcon + AccentColor (#0A84FF)
  Sources/
    App/                      # EilishTVApp, APIConfiguration, DesignSystem (tokens), AppContainer (DI), PreviewSupport
    Domain/                   # Entities, RepositoryProtocol, UseCases, DomainError
    Data/                     # DTOs + AlamofireEilishRepository + MockEilishRepository (fixture de previews)
    Presentation/
      Components/             # AppChrome (AppTab + AppTopBar), MediaCard, SectionHeader, BadgeView, RemoteImage, StateViews
      Home/ Eras/ Tours/ Search/ FilmDetail/   # View + ViewModel por tela
```

Fluxo Clean Architecture + MVVM: `View → ViewModel (@MainActor) → UseCase → EilishRepositoryProtocol ← AlamofireEilishRepository`. O `AppContainer` é a composition root injetada na raiz do app; nenhuma View faz networking direto. A navegação usa a TabBar nativa do iOS (`TabView` + `.tabItem`), com `tint` nos tokens do tema escuro. Todas as 5 telas e os componentes compartilhados têm `#Preview` alimentados por `PreviewSupport` + `MockEilishRepository` (funcionam sem backend).

### Configuração para device físico

Por padrão `API_BASE_URL` é `http://localhost:3000/api` (build setting do target, injetado no `Info.plist`). Para testar no iPhone ou simulador na mesma rede, sobrescreva o build setting com o IP LAN do Mac, ex.: `xcodebuild ... API_BASE_URL=http://192.168.18.185:3000/api`, ou edite o valor no Xcode → Target → Build Settings → `API_BASE_URL`; inicie o backend com `npx next dev -H 0.0.0.0`. `NSAllowsLocalNetworking` já está habilitado no `Info.plist`; no iPhone físico é preciso confiar o certificado de desenvolvedor (Developer Mode / Xcode → Settings → Accounts).
