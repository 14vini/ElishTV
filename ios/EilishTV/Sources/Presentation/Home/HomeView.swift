//
//  HomeView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

@MainActor
struct HomeView: View {
    @StateObject private var viewModel: HomeViewModel
    private let onSelectFilm: (String) -> Void
    private let onOpenEras: (() -> Void)?
    private let onOpenSettings: (() -> Void)?
    @ScaledMetric(relativeTo: .largeTitle) private var heroHeight: CGFloat = 380
    @State private var activeHeroIndex: Int = 0
    @State private var heroScrollPhase: ScrollPhase = .idle
    @State private var verticalOffset: CGFloat = 0
    @State private var didAutoPromptServerSettings = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(
        container: AppContainer,
        onSelectFilm: @escaping (String) -> Void,
        onOpenEras: (() -> Void)? = nil,
        onOpenSettings: (() -> Void)? = nil
    ) {
        self.onSelectFilm = onSelectFilm
        self.onOpenEras = onOpenEras
        self.onOpenSettings = onOpenSettings
        _viewModel = StateObject(wrappedValue: HomeViewModel(container: container))
    }

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            switch viewModel.state {
            case .idle, .loading:
                LoadingContentView()
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
                    .onAppear {
                        #if !targetEnvironment(simulator)
                        if !didAutoPromptServerSettings, message.hasPrefix("Não foi possível conectar") {
                            didAutoPromptServerSettings = true
                            onOpenSettings?()
                        }
                        #endif
                    }
            case .loaded(let content):
                LazyVStack(alignment: .leading, spacing: Spacing.xl) {
                    heroCarousel(heroSlides(content))
                        .frame(height: heroHeight + verticalOffset)
                        .offset(y: -verticalOffset)

                    VStack(alignment: .leading, spacing: Spacing.xl) {
                        if !content.continuing.isEmpty {
                            ContentRow(
                                title: "Continuar assistindo",
                                films: content.continuing,
                                showProgress: true,
                                onSelect: onSelectFilm
                            )
                        }

                        if !content.top.isEmpty {
                            ContentRow(
                                title: "Top 10 no Eilish TV+",
                                films: Array(content.top.prefix(10)),
                                ranked: true,
                                onSelect: onSelectFilm
                            )
                        }

                        if !content.tours.isEmpty {
                            ContentRow(title: "Turnês e concertos", films: content.tours, onSelect: onSelectFilm)
                        }

                        if !content.videos.isEmpty {
                            ContentRow(title: "Videoclipes", films: content.videos, onSelect: onSelectFilm)
                        }

                        if !interviews(content).isEmpty {
                            ContentRow(title: "Entrevistas", films: interviews(content), onSelect: onSelectFilm)
                        }

                        erasSection(content.eras)
                            .padding(.horizontal, Spacing.md)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.bottom, Spacing.xl)
            }
        }
        .onScrollGeometryChange(for: CGFloat.self, of: {
            $0.contentOffset.y + $0.contentInsets.top
        }, action: { _, newValue in
            verticalOffset = reduceMotion ? 0 : max(-newValue, 0)
        })
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(Palette.background)
        .overlay(alignment: .top) {
            FloatingTopBar(
                onSurprise: {
                    if let film = viewModel.randomFilm() {
                        onSelectFilm(film.slug)
                    }
                },
                onOpenSettings: onOpenSettings
            )
        }
        .onChange(of: reduceMotion) { _, enabled in
            if enabled { verticalOffset = 0 }
        }
        .task { await viewModel.load() }
        .refreshable { await viewModel.load() }
    }

    private func heroSlides(_ content: HomeContent) -> [Film] {
        var seen = Set<String>()
        return Array(([content.hero] + content.top)
            .filter { seen.insert($0.slug).inserted }
            .prefix(5))
    }

    private func interviews(_ content: HomeContent) -> [Film] {
        var seen = Set<String>()
        return ([content.hero] + content.top + content.continuing + content.tours + content.videos)
            .filter { $0.type == "Interview" && seen.insert($0.slug).inserted }
    }

    private func heroCarousel(_ slides: [Film]) -> some View {
        let currentIndex = min(activeHeroIndex, max(slides.count - 1, 0))

        return ZStack(alignment: .bottomTrailing) {
            AppleTVCarousel(slideIDs: slides.map(\.slug), autoAdvance: true) {
                ForEach(Array(slides.enumerated()), id: \.element.id) { index, film in
                    heroSlide(film, isActive: currentIndex == index)
                }
            } scrollProgress: { progress in
                activeHeroIndex = min(Int(progress.rounded()), max(slides.count - 1, 0))
            } onScrollPhaseChange: { phase in
                heroScrollPhase = phase
            }

            if slides.count > 1 {
                heroPageDots(active: currentIndex, total: slides.count)
                    .padding(.trailing, Spacing.lg)
                    .padding(.bottom, Spacing.sm)
                    .allowsHitTesting(false)
            }
        }
        .background(Palette.background)
    }

    private func heroSlide(_ film: Film, isActive: Bool) -> some View {
        let visible = isActive && heroScrollPhase == .idle

        return GeometryReader { proxy in
            ZStack(alignment: .bottomLeading) {
                RemoteImage(url: film.iconURL)
                    .frame(width: proxy.size.width, height: proxy.size.height)

                LinearGradient(
                    colors: [
                        Palette.surface.opacity(1),
                        Palette.surface.opacity(0.65),
                        Palette.surface.opacity(0)
                    ],
                    startPoint: .bottom,
                    endPoint: .top
                )
                .allowsHitTesting(false)

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    HStack(spacing: Spacing.xs) {
                        BadgeView(film.badge ?? "FEATURED")
                        Text(heroMetadata(film))
                            .font(Typography.labelMedium)
                            .monospacedDigit()
                            .foregroundStyle(Palette.onSurfaceVariant)
                            .lineLimit(1)
                    }

                    Text(film.title)
                        .font(Typography.displayLarge)
                        .foregroundStyle(Palette.onSurface)
                        .minimumScaleFactor(0.8)
                        .fixedSize(horizontal: false, vertical: true)

                    Text(film.description)
                        .font(Typography.bodyMedium)
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .lineLimit(3)

                    HStack(spacing: Spacing.sm) {
                        Button {
                            onSelectFilm(film.slug)
                        } label: {
                            HStack(spacing: Spacing.xs) {
                                Image(systemName: "play.fill")
                                    .font(Typography.titleLarge)
                                Text("Play Film")
                                    .font(Typography.labelLarge)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, Spacing.sm)
                            .background(Palette.inverseSurface)
                            .foregroundStyle(Palette.inverseOnSurface)
                            .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Play Film")

                        Button {
                            onSelectFilm(film.slug)
                        } label: {
                            Image(systemName: "plus")
                                .font(Typography.titleLarge)
                                .foregroundStyle(Palette.onSurface)
                                .frame(width: 44, height: 44)
                                .background(Palette.surfaceContainerHigh)
                                .clipShape(Circle())
                                .overlay(
                                    Circle()
                                        .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                                )
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Add to Up Next")
                    }
                    .padding(.top, Spacing.xs)
                }
                .frame(width: proxy.size.width - Spacing.lg * 2, alignment: .leading)
                .padding(Spacing.lg)
                .allowsHitTesting(visible)
                .opacity(visible ? 1 : 0)
                .animation(reduceMotion ? nil : .linear(duration: 0.18), value: visible)
            }
            .frame(width: proxy.size.width, height: proxy.size.height)
        }
    }

    private func heroPageDots(active: Int, total: Int) -> some View {
        HStack(spacing: Spacing.xs) {
            ForEach(0..<total, id: \.self) { index in
                Capsule()
                    .fill(index == active ? Palette.onSurface : Palette.onSurface.opacity(0.35))
                    .frame(width: index == active ? 18 : 6, height: 6)
                    .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: active)
            }
        }
        .accessibilityHidden(true)
    }

    private func erasSection(_ eras: [Era]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Explorar por era", showChevron: true) {
                onOpenEras?()
            }

            if eras.isEmpty {
                EmptyStateView(title: "No eras available")
            } else {
                LazyVGrid(
                    columns: [GridItem(.flexible(), spacing: Spacing.md), GridItem(.flexible(), spacing: Spacing.md)],
                    spacing: Spacing.md
                ) {
                    ForEach(eras) { era in
                        Button {
                            onOpenEras?()
                        } label: {
                            ZStack(alignment: .bottomLeading) {
                                RemoteImage(url: era.iconURL)
                                LinearGradient(
                                    colors: [Palette.surface.opacity(0.9), Palette.surface.opacity(0)],
                                    startPoint: .bottom,
                                    endPoint: .top
                                )
                                .allowsHitTesting(false)

                                VStack(alignment: .leading, spacing: Spacing.xs) {
                                    Text(era.years)
                                        .font(Typography.labelSmall)
                                        .monospacedDigit()
                                        .foregroundStyle(Palette.primary)
                                    Text(era.title)
                                        .font(Typography.titleMedium)
                                        .foregroundStyle(Palette.onSurface)
                                        .lineLimit(2)
                                }
                                .padding(Spacing.sm)
                            }
                            .aspectRatio(16 / 9, contentMode: .fit)
                            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.md))
                            .overlay(
                                RoundedRectangle(cornerRadius: CornerRadius.md)
                                    .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
                            )
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("\(era.title), \(era.years)")
                    }
                }
            }
        }
    }

    private func heroMetadata(_ hero: Film) -> String {
        let parts: [String?] = [String(hero.year), hero.duration, hero.formats.first]
        return parts.compactMap { $0 }.joined(separator: " · ")
    }
}

/// Linha horizontal com título e cards 16:9 (~72% da largura da tela).
private struct ContentRow: View {
    let title: String
    let films: [Film]
    var ranked = false
    var showProgress = false
    let onSelect: (String) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: title)
                .padding(.horizontal, Spacing.md)

            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(spacing: Spacing.md) {
                    ForEach(Array(films.enumerated()), id: \.element.id) { index, film in
                        Button {
                            onSelect(film.slug)
                        } label: {
                            MediaCard(
                                film: film,
                                rank: ranked ? (film.topRank ?? index + 1) : nil,
                                showProgress: showProgress
                            )
                        }
                        .buttonStyle(.plain)
                        .containerRelativeFrame(.horizontal) { length, _ in length * 0.72 }
                        .accessibilityLabel(film.title)
                    }
                }
                .scrollTargetLayout()
                .padding(.vertical, Spacing.xs)
            }
            .scrollTargetBehavior(.viewAligned)
            .contentMargins(.horizontal, Spacing.md, for: .scrollContent)
        }
    }
}

#Preview("Home") {
    HomeView(container: PreviewSupport.container, onSelectFilm: { _ in })
        .preferredColorScheme(.dark)
}
