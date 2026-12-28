//
//  FilmDetailView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct FilmDetailView: View {
    @StateObject private var viewModel: FilmDetailViewModel
    private let onDismiss: () -> Void
    @ScaledMetric(relativeTo: .largeTitle) private var heroHeight: CGFloat = 540
    @State private var scrollY: CGFloat = 0
    @State private var verticalOffset: CGFloat = 0
    @State private var chaptersExpanded = true
    @State private var playerRoute: PlayerRoute?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(slug: String, container: AppContainer, onDismiss: @escaping () -> Void) {
        _viewModel = StateObject(wrappedValue: FilmDetailViewModel(slug: slug, container: container))
        self.onDismiss = onDismiss
    }

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            switch viewModel.state {
            case .idle, .loading:
                ProgressView()
                    .tint(Palette.primary)
                    .frame(maxWidth: .infinity, minHeight: 400)
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
                    .padding(.top, 120)
            case .loaded(let film):
                LazyVStack(alignment: .leading, spacing: Spacing.section) {
                    immersiveHero(film)

                    VStack(alignment: .leading, spacing: Spacing.section) {
                        if !film.chapters.isEmpty {
                            chaptersSection(film.chapters, film: film)
                        }
                        if !film.cast.isEmpty {
                            castSection(film.cast)
                        }
                        howToWatchSection(film)
                    }
                    .padding(.horizontal, Spacing.md)
                }
                .padding(.bottom, Spacing.xl)
            }
        }
        .onScrollGeometryChange(for: CGFloat.self, of: {
            $0.contentOffset.y + $0.contentInsets.top
        }, action: { _, newValue in
            scrollY = newValue
            verticalOffset = reduceMotion ? 0 : max(-newValue, 0)
        })
        .onChange(of: reduceMotion) { _, enabled in
            if enabled { verticalOffset = 0 }
        }
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(EraAmbientBackground(eraId: currentFilmEraId))
        .overlay(alignment: .top) { topBar }
        .task { await viewModel.load() }
        .overlay(alignment: .bottom) { toastOverlay }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: viewModel.toastMessage)
        .fullScreenCover(item: $playerRoute) { route in
            PlayerView(film: route.film, initialChapter: route.chapter) {
                playerRoute = nil
            }
        }
    }

    private var currentFilmEraId: String? {
        guard case .loaded(let film) = viewModel.state else { return nil }
        return film.eraId
    }

    private var topBar: some View {
        HStack(spacing: Spacing.sm) {
            Button { onDismiss() } label: {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "chevron.left")
                        .font(Typography.titleLarge)
                    Text("Home")
                        .font(Typography.labelLarge)
                }
                .foregroundStyle(Palette.primary)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Home")

            Spacer(minLength: 0)

            Text(viewModel.film?.type ?? "")
                .font(Typography.titleMedium)
                .foregroundStyle(Palette.onSurface)
                .lineLimit(1)

            Spacer(minLength: 0)

            ShareLink(
                item: viewModel.film?.title ?? Brand.storeName,
                subject: Text(viewModel.film?.title ?? Brand.storeName),
                message: Text("Watch \(viewModel.film?.title ?? Brand.storeName) on \(Brand.storeName)")
            ) {
                Image(systemName: "square.and.arrow.up")
                    .font(Typography.titleMedium)
                    .foregroundStyle(Palette.onSurface)
                    .frame(width: 36, height: 36)
                    .contentShape(Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Share film")
        }
        .liquidGlassToolbar()
    }

    private func immersiveHero(_ film: Film) -> some View {
        let isContinuing = film.progress != nil
        let contentOpacity = reduceMotion ? 1 : max(1 - scrollY / (heroHeight * 0.65), 0)

        return GeometryReader { proxy in
            let width = proxy.size.width
            ZStack(alignment: .bottomLeading) {
                RemoteImage(url: film.iconURL)
                    .frame(width: width, height: proxy.size.height)

                LinearGradient(
                    stops: [
                        .init(color: Palette.surface.opacity(0.55), location: 0),
                        .init(color: Palette.surface.opacity(0.05), location: 0.28),
                        .init(color: Palette.surface.opacity(0.65), location: 0.6),
                        .init(color: Palette.surface.opacity(1), location: 1)
                    ],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .allowsHitTesting(false)

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    HStack(spacing: Spacing.xs) {
                        BadgeView(isContinuing ? "CONTINUE WATCHING" : (film.badge ?? film.type.uppercased()))
                        if isContinuing, let remaining = film.remaining {
                            Text(remaining)
                                .font(Typography.labelMedium)
                                .monospacedDigit()
                                .foregroundStyle(Palette.onSurfaceVariant)
                        }
                    }

                    Text(film.title)
                        .font(Typography.displayLarge)
                        .foregroundStyle(Palette.onSurface)
                        .minimumScaleFactor(0.8)
                        .fixedSize(horizontal: false, vertical: true)

                    Text(heroMetadata(film))
                        .font(Typography.labelMedium)
                        .monospacedDigit()
                        .foregroundStyle(Palette.onSurfaceVariant)

                    Text(film.description)
                        .font(Typography.bodyMedium)
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .lineLimit(3)

                    if !film.formats.isEmpty {
                        HStack(spacing: Spacing.sm) {
                            ForEach(film.formats, id: \.self) { format in
                                BadgeView(format)
                            }
                        }
                        .padding(.top, Spacing.xs)
                    }

                    if let progress = film.progress {
                        GeometryReader { bar in
                            ZStack(alignment: .leading) {
                                Capsule()
                                    .fill(Palette.onSurface.opacity(0.28))
                                Capsule()
                                    .fill(Palette.primary)
                                    .frame(width: bar.size.width * min(max(progress, 0), 1))
                            }
                        }
                        .frame(height: 4)
                        .padding(.top, Spacing.xs)
                        .accessibilityLabel("\(Int(progress * 100))% assistido")
                    }

                    actionButtons(film: film, isContinuing: isContinuing)
                        .padding(.top, Spacing.sm)
                }
                .frame(width: width - Spacing.lg * 2, alignment: .leading)
                .padding(Spacing.lg)
                .opacity(contentOpacity)
                .allowsHitTesting(contentOpacity > 0.5)
            }
            .frame(width: width, height: proxy.size.height)
        }
        .frame(height: heroHeight + verticalOffset)
        .offset(y: -verticalOffset)
    }

    private func actionButtons(film: Film, isContinuing: Bool) -> some View {
        HStack(spacing: Spacing.sm) {
            Button { playerRoute = PlayerRoute(film: film, chapter: nil) } label: {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "play.fill")
                    Text(isContinuing ? "Resume" : "Play Film")
                        .font(Typography.labelLarge)
                }
                .foregroundStyle(Palette.inverseOnSurface)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(Palette.inverseSurface, in: Capsule())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(isContinuing ? "Resume" : "Play Film")

            Button { viewModel.playTrailer() } label: {
                Text("Trailer")
                    .font(Typography.labelLarge)
                    .foregroundStyle(Palette.onSurface)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, 14)
                    .background(Palette.surfaceContainerHigh.opacity(0.8), in: Capsule())
                    .overlay(
                        Capsule()
                            .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                    )
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Trailer")

            Button { viewModel.toggleUpNext() } label: {
                Image(systemName: viewModel.isInUpNext ? "check" : "plus")
                    .font(Typography.titleLarge)
                    .foregroundStyle(Palette.onSurface)
                    .frame(width: 44, height: 44)
                    .background(Palette.surfaceContainerHigh.opacity(0.8), in: Circle())
                    .overlay(
                        Circle()
                            .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                    )
            }
            .buttonStyle(.plain)
            .accessibilityLabel(viewModel.isInUpNext ? "Added to Up Next" : "Add to Up Next")
            .accessibilityHint(
                viewModel.isInUpNext ? "Remove this film from Up Next" : "Add this film to Up Next"
            )
        }
    }

    private func heroMetadata(_ film: Film) -> String {
        let parts: [String?] = [String(film.year), film.duration, film.formats.first]
        return parts.compactMap { $0 }.joined(separator: " · ")
    }

    private func chaptersSection(_ chapters: [Chapter], film: Film) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            HStack {
                Text("Chapters")
                    .font(Typography.titleLarge)
                    .foregroundStyle(Palette.onSurface)
                Spacer(minLength: Spacing.sm)
                Button {
                    withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.2)) {
                        chaptersExpanded.toggle()
                    }
                } label: {
                    Image(systemName: chaptersExpanded ? "chevron.up" : "chevron.down")
                        .font(Typography.labelLarge)
                        .foregroundStyle(Palette.primary)
                        .frame(width: 32, height: 32)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(chaptersExpanded ? "Collapse chapters" : "Expand chapters")
            }

            if chaptersExpanded {
                ForEach(chapters) { chapter in
                    HStack(spacing: Spacing.sm) {
                        Button { playerRoute = PlayerRoute(film: film, chapter: chapter) } label: {
                            HStack(spacing: Spacing.md) {
                                VStack(alignment: .leading, spacing: Spacing.xs) {
                                    Text(chapter.number)
                                        .font(Typography.labelSmall)
                                        .foregroundStyle(Palette.primary)
                                        .monospacedDigit()
                                    Text(chapter.title)
                                        .font(Typography.titleMedium)
                                        .foregroundStyle(Palette.onSurface)
                                    Text(chapter.description)
                                        .font(Typography.bodyMedium)
                                        .foregroundStyle(Palette.onSurfaceVariant)
                                        .fixedSize(horizontal: false, vertical: true)
                                }
                                Spacer(minLength: 0)
                                HStack(spacing: Spacing.xs) {
                                    Image(systemName: "play.fill")
                                        .font(.caption2)
                                        .foregroundStyle(Palette.primary)
                                    Text(chapter.time)
                                        .font(Typography.labelSmall)
                                        .monospacedDigit()
                                        .foregroundStyle(Palette.onSurfaceVariant)
                                }
                            }
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("\(chapter.number) \(chapter.title), \(chapter.time)")

                        Menu {
                            Button("Play Chapter") {
                                playerRoute = PlayerRoute(film: film, chapter: chapter)
                            }
                        } label: {
                            Image(systemName: "ellipsis")
                                .font(Typography.titleMedium)
                                .foregroundStyle(Palette.onSurfaceVariant)
                                .frame(width: 28, height: 32)
                        }
                        .accessibilityLabel("More options for \(chapter.title)")
                    }
                    .padding(Spacing.md)
                    .background(
                        RoundedRectangle(cornerRadius: CornerRadius.md)
                            .fill(Palette.surfaceContainerLow)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: CornerRadius.md)
                            .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
                    )
                }
            }
        }
    }

    private func castSection(_ cast: [Credit]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Cast & Crew", showChevron: true)

            ForEach(cast) { credit in
                HStack(alignment: .firstTextBaseline, spacing: Spacing.sm) {
                    Text(credit.name)
                        .font(Typography.titleMedium)
                        .foregroundStyle(Palette.onSurface)
                    Spacer(minLength: Spacing.sm)
                    Text(credit.role)
                        .font(Typography.bodyMedium)
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .multilineTextAlignment(.trailing)
                }
                .padding(Spacing.md)
                .background(
                    RoundedRectangle(cornerRadius: CornerRadius.md)
                        .fill(Palette.surfaceContainerLow)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: CornerRadius.md)
                        .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
                )
            }
        }
    }

    private func howToWatchSection(_ film: Film) -> some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            SectionHeader(title: "How to Watch")

            Button {
                playerRoute = PlayerRoute(film: film, chapter: nil)
            } label: {
                HStack(spacing: Spacing.md) {
                    Text("tv+")
                        .font(Typography.labelLarge)
                        .foregroundStyle(Palette.primary)
                        .padding(.horizontal, Spacing.sm)
                        .padding(.vertical, Spacing.xs)
                        .background(Palette.surfaceContainerHigh, in: Capsule())

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Play")
                            .font(Typography.titleMedium)
                            .foregroundStyle(Palette.onSurface)
                        Text("Included · \(film.formats.first ?? "4K") Dolby Vision")
                            .font(Typography.labelMedium)
                            .foregroundStyle(Palette.onSurfaceVariant)
                    }
                    Spacer(minLength: 0)
                }
                .padding(Spacing.md)
                .background(
                    RoundedRectangle(cornerRadius: CornerRadius.md)
                        .fill(Palette.surfaceContainerLow)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: CornerRadius.md)
                        .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
                )
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Play on Eilish TV+")

            VStack(alignment: .leading, spacing: Spacing.sm) {
                Text("Languages & Accessibility")
                    .font(Typography.titleMedium)
                    .foregroundStyle(Palette.onSurface)

                accessibilityRow("Audio", value: "English (Dolby Atmos, Spatial Audio, Dolby 5.1)")
                accessibilityRow("Subtitles", value: "English (CC, SDH), Portuguese (Brazil), Spanish")
            }
        }
    }

    private func accessibilityRow(_ label: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(Typography.labelMedium)
                .foregroundStyle(Palette.primary)
            Text(value)
                .font(Typography.bodyMedium)
                .foregroundStyle(Palette.onSurfaceVariant)
                .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(Spacing.sm)
    }

    private var toastOverlay: some View {
        Group {
            if let message = viewModel.toastMessage {
                Text(message)
                    .font(Typography.labelMedium)
                    .foregroundStyle(Palette.onSurface)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, Spacing.sm)
                    .background(Palette.surfaceContainerHighest, in: Capsule())
                    .overlay(
                        Capsule()
                            .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                    )
                    .padding(.bottom, Spacing.section)
                    .transition(.opacity)
            }
        }
    }
}

#Preview("Film Detail") {
    FilmDetailView(
        slug: PreviewSupport.heroSlug,
        container: PreviewSupport.container,
        onDismiss: {}
    )
    .preferredColorScheme(.dark)
}

#Preview("Film Detail · Continue Watching") {
    FilmDetailView(
        slug: "live-at-the-o2",
        container: PreviewSupport.container,
        onDismiss: {}
    )
    .preferredColorScheme(.dark)
}
