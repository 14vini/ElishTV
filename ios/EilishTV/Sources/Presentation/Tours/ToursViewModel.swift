//
//  ToursViewModel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

@MainActor
final class ToursViewModel: ObservableObject {
    @Published var state: LoadingState<[Film]> = .idle

    private let fetchTours: FetchToursUseCase

    init(container: AppContainer) {
        self.fetchTours = container.fetchTours
    }

    func load() async {
        state = .loading
        do {
            state = .loaded(try await fetchTours.execute())
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func retry() {
        Task { await load() }
    }

    func randomFilm() -> Film? {
        guard case .loaded(let films) = state else { return nil }
        return films.randomElement()
    }
}
