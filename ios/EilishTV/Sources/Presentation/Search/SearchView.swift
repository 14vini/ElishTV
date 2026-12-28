//
//  SearchView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct SearchView: View {
    @StateObject private var viewModel: SearchViewModel
    private let onSelectFilm: (String) -> Void
    private let onOpenSettings: (() -> Void)?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(
        container: AppContainer,
        onSelectFilm: @escaping (String) -> Void,
        onOpenSettings: (() -> Void)? = nil
    ) {
        _viewModel = StateObject(wrappedValue: SearchViewModel(container: container))
        self.onSelectFilm = onSelectFilm
        self.onOpenSettings = onOpenSettings
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.section) {
                searchHeader
                if viewModel.isFiltering {
                    resultsSection
                }
                categoriesSection
            }
            .padding(.horizontal, Spacing.md)
            .padding(.top, Spacing.lg)
            .padding(.bottom, Spacing.xl)
        }
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(EraAmbientBackground(eraId: nil).ignoresSafeArea())
        .safeAreaInset(edge: .top, spacing: 0) {
            FloatingTopBar(onOpenSettings: onOpenSettings)
        }
        .task { await viewModel.load() }
        .task(id: viewModel.searchKey) {
            await viewModel.search(query: viewModel.query, category: viewModel.selectedCategory)
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: viewModel.isFiltering)
    }

    private var searchHeader: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Search")
                .font(Typography.displayMedium)
                .foregroundStyle(Palette.onSurface)

            HStack(spacing: Spacing.sm) {
                Image(systemName: "magnifyingglass")
                    .font(Typography.titleLarge)
                    .foregroundStyle(Palette.onSurfaceVariant)

                TextField("Films, Videos, Tours, Eras", text: $viewModel.query)
                    .font(Typography.bodyMedium)
                    .foregroundStyle(Palette.onSurface)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .accessibilityLabel("Search \(Brand.storeName) archive")

                if !viewModel.query.isEmpty {
                    Button { viewModel.query = "" } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundStyle(Palette.onSurfaceVariant)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Clear search")
                }
            }
            .padding(.horizontal, Spacing.md)
            .padding(.vertical, Spacing.md)
            .liquidGlassCapsule()
        }
    }

    private var resultsSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            SectionHeader(
                title: viewModel.activeCategory?.title ?? "Results",
                aside: "\(viewModel.results.count) \(viewModel.results.count == 1 ? "title" : "titles")",
                actionTitle: "Clear",
                action: { viewModel.clearFilters() }
            )

            switch viewModel.resultsState {
            case .idle, .loading:
                ProgressView()
                    .tint(Palette.primary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, Spacing.xl)
            case .loaded(let films):
                if films.isEmpty {
                    EmptyStateView(
                        title: "No titles found",
                        description: "Try another title, year, or era — or browse the categories below."
                    )
                } else {
                    LazyVGrid(columns: cardColumns, spacing: Spacing.md) {
                        ForEach(films) { film in
                            Button { onSelectFilm(film.slug) } label: {
                                MediaCard(film: film)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("Open \(film.title)")
                        }
                    }
                }
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
            }
        }
    }

    private var categoriesSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            SectionHeader(title: "Browse Categories")

            switch viewModel.categoriesState {
            case .idle, .loading:
                ProgressView()
                    .tint(Palette.primary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, Spacing.xl)
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
            case .loaded(let categories):
                LazyVGrid(columns: cardColumns, spacing: Spacing.md) {
                    ForEach(categories) { category in
                        categoryCard(category)
                    }
                }
            }
        }
    }

    private func categoryCard(_ category: BrowseCategory) -> some View {
        let isSelected = viewModel.selectedCategory == category.slug
        return Button { viewModel.toggleCategory(category) } label: {
            ZStack(alignment: .bottomLeading) {
                RemoteImage(url: category.iconURL, contentMode: .fill)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)

                LinearGradient(
                    colors: [
                        Palette.background.opacity(0.05),
                        Palette.background.opacity(0.55),
                        Palette.background.opacity(0.95)
                    ],
                    startPoint: .top,
                    endPoint: .bottom
                )

                VStack(alignment: .leading, spacing: Spacing.xs) {
                    Text(category.title)
                        .font(Typography.labelLarge)
                        .foregroundStyle(Palette.onSurface)
                    Text(category.subtitle)
                        .font(Typography.labelSmall)
                        .foregroundStyle(Palette.onSurfaceVariant)
                }
                .padding(Spacing.sm)
            }
            .aspectRatio(16 / 9, contentMode: .fit)
            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.md))
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.md)
                    .stroke(
                        isSelected ? Palette.primary : Palette.outlineVariant.opacity(0.25),
                        lineWidth: isSelected ? 2 : 1
                    )
            )
        }
        .buttonStyle(.plain)
        .accessibilityLabel(category.title)
        .accessibilityHint(category.subtitle)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }

    private var cardColumns: [GridItem] {
        [
            GridItem(.flexible(), spacing: Spacing.md),
            GridItem(.flexible(), spacing: Spacing.md)
        ]
    }
}

#Preview("Search & Browse") {
    SearchView(container: PreviewSupport.container, onSelectFilm: { _ in })
        .preferredColorScheme(.dark)
}
