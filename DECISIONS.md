# Decisions

- **Design system**: adotado o tema escuro do projeto Stitch (`#10131B` + acento `#0A84FF`, Instrument Serif/Sans) em vez do "calm light" do prompt de PDV copiado. O tema escuro é padrão em toda tela; tokens claros/escuros ficam centralizados em `globals.css` (atende `WORKFLOW.md`).
- **Estrutura**: mantidos os padrões do prompt (AppShell, `shared/ui/*`, `lib/brand-config.ts`, single-file-per-page, Server Components por padrão), substituindo as rotas de PDV por rotas de streaming (`/`, `/eras`, `/tours`, `/search`, `/films/[slug]`).
- **Dados e API**: catálogo local tipado em `lib/catalog.ts` + Route Handlers `/api/*` para que o futuro app SwiftUI consuma o mesmo contrato. Sem auth no MVP (sem `requireSession`).
- **Idioma da UI**: textos em inglês para replicar fielmente as 4 telas do Stitch; docs e comentários em português.
- **Imagens**: 8 imagens válidas extraídas dos HTMLs do Stitch. As imagens externas `lh3.googleusercontent.com/aida/...` exigem login Google e retornavam HTML de sign-in; foram substituídas por imagens locais válidas do próprio Stitch. `screens/` fica fora do git via `.gitignore` (referência local, ~24 MB).
- **Sem dependências extras**: apenas Next.js, React, Tailwind 4 e `lucide-react`; `cn()` implementado sem `clsx`/`tailwind-merge`.
- **App iOS**: SwiftUI + MVVM + Clean Architecture com Alamofire 5.12.2 (SPM), iOS 26.0, bundle `com.eilishtv.app`, Swift 6 strict concurrency. Cabeçalho `Created by Kaua Souza` em todos os arquivos Swift. Consome os mesmos endpoints `/api/*` do Next.js; `API_BASE_URL` configurável via `Info.plist` para uso em simulador ou device físico na LAN.
- **Delegation**: 3 módulos independentes com escopos exclusivos (Data/Alamofire; Shell+Components+Home/Eras/Tours; Search+FilmDetail), contratos de domínio e componentes definidos antes do paralelismo; parte determinística (pbxproj, Info.plist, assets, docs) feita diretamente; 1 rodada de reviewer somente leitura após build + QA visual.
- **Previews**: `#Preview` em todas as telas e componentes, com `MockEilishRepository` injetado via `PreviewSupport`, permitindo inspecionar UI no Xcode sem backend ativo.
- **TabBar**: adotada a TabBar nativa do iOS (`TabView` + `.tabItem`) em vez da barra customizada; no iOS 26 aparece no estilo flutuante do sistema, com `.tint(Palette.primary)`.
- **Tipografia**: estilos semânticos do SwiftUI (`Font.system(.largeTitle, design: .serif)` etc.) para escalonar com Dynamic Type; tokens centralizados em `DesignSystem`.
