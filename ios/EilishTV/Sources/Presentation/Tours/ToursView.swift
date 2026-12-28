//
//  ToursView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

@MainActor
struct ToursView: View {
    @StateObject private var viewModel: ToursViewModel
    private let onSelectFilm: (String) -> Void
    private let onOpenSettings: (() -> Void)?

    init(
        container: AppContainer,
        onSelectFilm: @escaping (String) -> Void,
        onOpenSettings: (() -> Void)? = nil
    ) {
        self.onSelectFilm = onSelectFilm
        self.onOpenSettings = onOpenSettings
        _viewModel = StateObject(wrappedValue: ToursViewModel(container: container))
    }

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            switch viewModel.state {
            case .idle, .loading:
                LoadingContentView()
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
            case .loaded(let films):
                LazyVStack(alignment: .leading, spacing: Spacing.lg) {
                    VStack(alignment: .leading, spacing: Spacing.xs) {
                        Text("The Tours")
                            .font(Typography.displayMedium)
                            .foregroundStyle(Palette.onSurface)
                        Text(Brand.tagline)
                            .font(Typography.bodyMedium)
                            .foregroundStyle(Palette.onSurfaceVariant)
                    }

                    if films.isEmpty {
                        EmptyStateView(title: "No concert films available")
                    } else {
                        SectionHeader(title: "Concert Films", aside: "\(films.count)")

                        LazyVGrid(
                            columns: [GridItem(.flexible(), spacing: Spacing.md), GridItem(.flexible(), spacing: Spacing.md)],
                            spacing: Spacing.lg
                        ) {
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
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, Spacing.md)
                .padding(.top, Spacing.lg)
                .padding(.bottom, Spacing.xl)
            }
        }
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(EraAmbientBackground(eraId: nil))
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
}

#Preview("Tours") {
    ToursView(container: PreviewSupport.container, onSelectFilm: { _ in })
        .preferredColorScheme(.dark)
}
