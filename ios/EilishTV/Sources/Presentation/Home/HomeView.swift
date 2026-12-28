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
    @ScaledMetric(relativeTo: .body) private var topCardWidth: CGFloat = 220
    @ScaledMetric(relativeTo: .body) private var continueCardWidth: CGFloat = 240
    @State private var activeHeroIndex: Int = 0
    @State private var heroScrollPhase: ScrollPhase = .idle
    @State private var verticalOffset: CGFloat = 0
    @State private var scrollY: CGFloat = 0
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
                LazyVStack(alignment: .leading, spacing: Spacing.section) {
                    heroCarousel(heroSlides(content))
                        .frame(height: heroHeight + verticalOffset)
                        .offset(y: -verticalOffset)

                    VStack(alignment: .leading, spacing: Spacing.section) {
                        topSection(content.top)
                        continueSection(content.continuing)
                        erasSection(content.eras)
                        toursAndVideosSection(tours: content.tours, videos: content.videos)
                    }
                    .padding(.horizontal, Spacing.md)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.bottom, Spacing.xl)
            }
        }
        .onScrollGeometryChange(for: CGFloat.self, of: {
            $0.contentOffset.y + $0.contentInsets.top
        }, action: { _, newValue in
            scrollY = newValue
            verticalOffset = reduceMotion ? 0 : max(-newValue, 0)
        })
        .backgroundExtensionEffect()
        .background(Palette.background)
        .overlay(alignment: .top) {
            FloatingTopBar(
                onSurprise: {
                    if let film = viewModel.randomFilm() {
                        onSelectFilm(film.slug)
                    }
                },
                onOpenSettings: onOpenSettings,
                scrollProgress: min(max(scrollY / 60, 0), 1)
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

    private func heroCarousel(_ slides: [Film]) -> some View {
        let currentIndex = min(activeHeroIndex, max(slides.count - 1, 0))

        return ZStack(alignment: .bottomTrailing) {
            AppleTVCarousel {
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
        .background(Palette.surfaceLowest)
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

    private func topSection(_ films: [Film]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Top 5 on \(Brand.storeName)", aside: "Most Watched")

            if films.isEmpty {
                EmptyStateView(title: "No rankings yet")
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    LazyHStack(spacing: Spacing.md) {
                        ForEach(Array(films.prefix(5).enumerated()), id: \.element.id) { index, film in
                            Button {
                                onSelectFilm(film.slug)
                            } label: {
                                MediaCard(
                                    film: film,
                                    rank: film.topRank ?? (index + 1),
                                    meta: "\(film.type) · \(film.year)"
                                )
                                .frame(width: topCardWidth)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("\(index + 1). \(film.title)")
                        }
                    }
                    .padding(.vertical, Spacing.xs)
                }
            }
        }
    }

    private func continueSection(_ films: [Film]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Continue Watching", aside: "Up Next")

            if films.isEmpty {
                EmptyStateView(title: "Nothing in progress")
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    LazyHStack(spacing: Spacing.md) {
                        ForEach(films) { film in
                            Button {
                                onSelectFilm(film.slug)
                            } label: {
                                MediaCard(film: film, showProgress: true)
                                    .frame(width: continueCardWidth)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel(film.title)
                        }
                    }
                    .padding(.vertical, Spacing.xs)
                }
            }
        }
    }

    private func erasSection(_ eras: [Era]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Explore by Era", actionTitle: "See All") {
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

    private func toursAndVideosSection(tours: [Film], videos: [Film]) -> some View {
        let items = videos + tours
        return VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "The Tours & Videos", aside: "4K Remastered")

            if items.isEmpty {
                EmptyStateView(title: "No videos available")
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    LazyHStack(spacing: Spacing.md) {
                        ForEach(items) { film in
                            Button {
                                onSelectFilm(film.slug)
                            } label: {
                                MediaCard(film: film)
                                    .frame(width: topCardWidth)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel(film.title)
                        }
                    }
                    .padding(.vertical, Spacing.xs)
                }
            }
        }
    }

    private func heroMetadata(_ hero: Film) -> String {
        let parts: [String?] = [String(hero.year), hero.duration, hero.formats.first]
        return parts.compactMap { $0 }.joined(separator: " · ")
    }
}

#Preview("Home") {
    HomeView(container: PreviewSupport.container, onSelectFilm: { _ in })
        .preferredColorScheme(.dark)
}
