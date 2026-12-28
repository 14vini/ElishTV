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
            case .loaded(let content):
                LazyVStack(alignment: .leading, spacing: Spacing.section) {
                    heroSection(content.hero)
                    topSection(content.top)
                    continueSection(content.continuing)
                    erasSection(content.eras)
                    toursAndVideosSection(tours: content.tours, videos: content.videos)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, Spacing.md)
                .padding(.top, Spacing.md)
                .padding(.bottom, Spacing.xl)
            }
        }
        .background(Palette.background)
        .safeAreaInset(edge: .top, spacing: 0) {
            AppTopBar(
                onSurprise: {
                    if let film = viewModel.randomFilm() {
                        onSelectFilm(film.slug)
                    }
                },
                onOpenSettings: onOpenSettings
            )
        }
        .task { await viewModel.load() }
        .refreshable { await viewModel.load() }
    }

    private func heroSection(_ hero: Film) -> some View {
        GeometryReader { proxy in
            let width = proxy.size.width
            ZStack(alignment: .bottomLeading) {
                RemoteImage(url: hero.iconURL)
                    .frame(width: width, height: heroHeight)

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
                    BadgeView(hero.badge ?? "NEW FILM")
                    Text(heroMetadata(hero))
                        .font(Typography.labelMedium)
                        .monospacedDigit()
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .lineLimit(1)
                }

                Text(hero.title)
                    .font(Typography.displayLarge)
                    .foregroundStyle(Palette.onSurface)
                    .minimumScaleFactor(0.8)
                    .fixedSize(horizontal: false, vertical: true)

                Text(hero.description)
                    .font(Typography.bodyMedium)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .lineLimit(3)

                HStack(spacing: Spacing.sm) {
                    Button {
                        onSelectFilm(hero.slug)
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
                        onSelectFilm(hero.slug)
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
            .frame(width: width - Spacing.lg * 2, alignment: .leading)
            .padding(Spacing.lg)
            }
            .frame(width: width, height: heroHeight)
            .background(Palette.surfaceLowest)
            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.xl))
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.xl)
                    .stroke(Palette.outlineVariant.opacity(0.2), lineWidth: 1)
            )
        }
        .frame(height: heroHeight)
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
