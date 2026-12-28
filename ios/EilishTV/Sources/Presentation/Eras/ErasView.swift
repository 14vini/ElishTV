//
//  ErasView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

@MainActor
struct ErasView: View {
    @StateObject private var viewModel: ErasViewModel
    private let onSelectFilm: (String) -> Void
    private let onOpenSettings: (() -> Void)?
    @ScaledMetric(relativeTo: .largeTitle) private var bannerHeight: CGFloat = 220
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(
        container: AppContainer,
        onSelectFilm: @escaping (String) -> Void,
        onOpenSettings: (() -> Void)? = nil
    ) {
        self.onSelectFilm = onSelectFilm
        self.onOpenSettings = onOpenSettings
        _viewModel = StateObject(wrappedValue: ErasViewModel(container: container))
    }

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            switch viewModel.state {
            case .idle, .loading:
                LoadingContentView()
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
            case .loaded(let archive):
                LazyVStack(alignment: .leading, spacing: Spacing.lg) {
                    VStack(alignment: .leading, spacing: Spacing.xs) {
                        Text("Eras Archive")
                            .font(Typography.displayMedium)
                            .foregroundStyle(Palette.onSurface)
                        Text("Every album cycle, tour, and visual chapter from 2017 to 2026.")
                            .font(Typography.bodyMedium)
                            .foregroundStyle(Palette.onSurfaceVariant)
                    }
                    .padding(.horizontal, Spacing.md)

                    eraChips(archive.eras)

                    if let era = viewModel.selectedEra {
                        eraBanner(era)
                            .padding(.horizontal, Spacing.md)
                        filmsSection(viewModel.films(for: era))
                            .padding(.horizontal, Spacing.md)
                    } else {
                        EmptyStateView(title: "No eras available")
                            .padding(.horizontal, Spacing.md)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.top, Spacing.lg)
                .padding(.bottom, Spacing.xl)
            }
        }
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(EraAmbientBackground(eraId: viewModel.selectedEra?.id))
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

    private func eraChips(_ eras: [Era]) -> some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: Spacing.sm) {
                ForEach(eras) { era in
                    let isSelected = era.id == viewModel.selectedEraID
                    Button {
                        withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.2)) {
                            viewModel.selectEra(era.id)
                        }
                    } label: {
                        HStack(spacing: 6) {
                            Circle()
                                .fill(EraTheme.accent(for: era.id))
                                .frame(width: 6, height: 6)
                            Text(era.title)
                                .font(Typography.labelMedium)
                                .lineLimit(1)
                        }
                        .padding(.horizontal, Spacing.md)
                        .padding(.vertical, Spacing.sm)
                        .background(isSelected ? Palette.inverseSurface : Palette.surfaceContainer)
                        .foregroundStyle(isSelected ? Palette.inverseOnSurface : Palette.onSurfaceVariant)
                        .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(era.title)
                    .accessibilityAddTraits(isSelected ? .isSelected : [])
                }
            }
            .padding(.vertical, Spacing.xs)
        }
        .contentMargins(.horizontal, Spacing.md, for: .scrollContent)
    }

    private func eraBanner(_ era: Era) -> some View {
        let accent = EraTheme.accent(for: era.id)
        return GeometryReader { proxy in
            let width = proxy.size.width
            ZStack(alignment: .bottomLeading) {
                RemoteImage(url: era.iconURL)
                    .frame(width: width, height: bannerHeight)

                EraDitherGradient(accent: accent, intensity: 0.55, cellSize: 3)
                    .frame(width: width, height: bannerHeight)

                LinearGradient(
                    colors: [
                        Palette.surface.opacity(1),
                        Palette.surface.opacity(0.7),
                        Palette.surface.opacity(0)
                    ],
                    startPoint: .bottom,
                    endPoint: .top
                )
                .allowsHitTesting(false)

                VStack(alignment: .leading, spacing: Spacing.xs) {
                    Text("\(era.numeral) · \(era.years)")
                        .font(Typography.labelSmall)
                        .monospacedDigit()
                        .foregroundStyle(Palette.primary)
                    Text(era.title)
                        .font(Typography.displayMedium)
                        .foregroundStyle(Palette.onSurface)
                        .minimumScaleFactor(0.8)
                        .fixedSize(horizontal: false, vertical: true)
                    Text(era.description)
                        .font(Typography.bodyMedium)
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .lineLimit(4)
                }
                .frame(width: width - Spacing.md * 2, alignment: .leading)
                .padding(Spacing.md)
            }
            .frame(width: width, height: bannerHeight)
            .background(Palette.surfaceContainerLow)
            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.lg))
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.lg)
                    .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
            )
            .shadow(color: accent.opacity(0.35), radius: 18, y: 10)
        }
        .frame(height: bannerHeight)
    }

    private func filmsSection(_ films: [Film]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            SectionHeader(title: "Films & Visuals", aside: "\(films.count)")

            if films.isEmpty {
                EmptyStateView(title: "No visuals in this era")
            } else {
                LazyVStack(spacing: Spacing.lg) {
                    ForEach(films) { film in
                        Button {
                            onSelectFilm(film.slug)
                        } label: {
                            MediaCard(film: film, meta: "\(film.type) · \(film.year) · \(film.duration)")
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel(film.title)
                    }
                }
            }
        }
    }
}

#Preview("Eras Archive") {
    ErasView(container: PreviewSupport.container, onSelectFilm: { _ in })
        .preferredColorScheme(.dark)
}
