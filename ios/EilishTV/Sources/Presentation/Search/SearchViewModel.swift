//
//  SearchViewModel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

@MainActor
final class SearchViewModel: ObservableObject {
    private static let debounceNanoseconds: UInt64 = 250_000_000

    @Published private(set) var categoriesState: LoadingState<[BrowseCategory]> = .idle
    @Published private(set) var resultsState: LoadingState<[Film]> = .idle
    @Published var query: String = ""
    @Published private(set) var selectedCategory: String?

    private let container: AppContainer
    private var requestID = 0

    init(container: AppContainer) {
        self.container = container
    }

    var trimmedQuery: String {
        query.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    var isFiltering: Bool {
        !trimmedQuery.isEmpty || selectedCategory != nil
    }

    var searchKey: String {
        "\(trimmedQuery.lowercased())|\(selectedCategory ?? "")"
    }

    var categories: [BrowseCategory] {
        guard case .loaded(let items) = categoriesState else { return [] }
        return items
    }

    var results: [Film] {
        guard case .loaded(let items) = resultsState else { return [] }
        return items
    }

    var activeCategory: BrowseCategory? {
        guard let selectedCategory else { return nil }
        return categories.first { $0.slug == selectedCategory }
    }

    func load() async {
        await loadCategories()
        if isFiltering {
            await performSearch(query: trimmedQuery, category: selectedCategory)
        } else {
            requestID += 1
            resultsState = .idle
        }
    }

    nonisolated func retry() {
        Task { @MainActor [weak self] in
            await self?.load()
        }
    }

    func search(query: String, category: String?) async {
        let normalized = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !normalized.isEmpty || category != nil else {
            requestID += 1
            resultsState = .idle
            return
        }
        try? await Task.sleep(nanoseconds: Self.debounceNanoseconds)
        guard !Task.isCancelled else { return }
        await performSearch(query: normalized, category: category)
    }

    func toggleCategory(_ category: BrowseCategory) {
        selectedCategory = selectedCategory == category.slug ? nil : category.slug
    }

    func clearFilters() {
        query = ""
        selectedCategory = nil
        requestID += 1
        resultsState = .idle
    }

    private func loadCategories() async {
        categoriesState = .loading
        do {
            let categories = try await container.fetchBrowseCategories.execute()
            guard !Task.isCancelled else { return }
            categoriesState = .loaded(categories)
        } catch {
            guard !Task.isCancelled else { return }
            categoriesState = .failed(error.localizedDescription)
        }
    }

    private func performSearch(query: String, category: String?) async {
        requestID += 1
        let current = requestID
        resultsState = .loading
        do {
            let films = try await container.search.execute(query: query, category: category)
            guard current == requestID, !Task.isCancelled else { return }
            resultsState = .loaded(films)
        } catch {
            guard current == requestID, !Task.isCancelled else { return }
            resultsState = .failed(error.localizedDescription)
        }
    }
}
