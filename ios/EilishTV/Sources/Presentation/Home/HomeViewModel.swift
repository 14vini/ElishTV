//
//  HomeViewModel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

@MainActor
final class HomeViewModel: ObservableObject {
    @Published var state: LoadingState<HomeContent> = .idle

    private let fetchHome: FetchHomeUseCase

    init(container: AppContainer) {
        self.fetchHome = container.fetchHome
    }

    func load() async {
        state = .loading
        do {
            state = .loaded(try await fetchHome.execute())
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func retry() {
        Task { await load() }
    }

    func randomFilm() -> Film? {
        guard case .loaded(let content) = state else { return nil }
        let catalog = [content.hero] + content.top + content.continuing + content.tours + content.videos
        return catalog.randomElement()
    }
}
