//
//  ErasViewModel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

struct EraArchive: Equatable, Sendable {
    let eras: [Era]
    let films: [Film]
}

@MainActor
final class ErasViewModel: ObservableObject {
    @Published var state: LoadingState<EraArchive> = .idle
    @Published var selectedEraID: String?

    private let fetchEras: FetchErasUseCase

    init(container: AppContainer) {
        self.fetchEras = container.fetchEras
    }

    func load() async {
        state = .loading
        do {
            let result = try await fetchEras.execute()
            let archive = EraArchive(eras: result.eras, films: result.films)
            if selectedEraID == nil || !archive.eras.contains(where: { $0.id == selectedEraID }) {
                selectedEraID = archive.eras.first?.id
            }
            state = .loaded(archive)
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func retry() {
        Task { await load() }
    }

    func selectEra(_ id: String) {
        selectedEraID = id
    }

    var selectedEra: Era? {
        guard case .loaded(let archive) = state else { return nil }
        return archive.eras.first { $0.id == selectedEraID } ?? archive.eras.first
    }

    func films(for era: Era) -> [Film] {
        guard case .loaded(let archive) = state else { return [] }
        return archive.films.filter { $0.eraId == era.id }
    }

    func randomFilm() -> Film? {
        guard case .loaded(let archive) = state else { return nil }
        return archive.films.randomElement()
    }
}
