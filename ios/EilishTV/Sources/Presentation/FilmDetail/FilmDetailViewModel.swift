//
//  FilmDetailViewModel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

@MainActor
final class FilmDetailViewModel: ObservableObject {
    @Published private(set) var state: LoadingState<Film> = .idle
    @Published private(set) var isInUpNext = false
    @Published private(set) var toastMessage: String?

    private let container: AppContainer
    private let slug: String
    private var toastTask: Task<Void, Never>?

    init(slug: String, container: AppContainer) {
        self.slug = slug
        self.container = container
    }

    var film: Film? {
        guard case .loaded(let film) = state else { return nil }
        return film
    }

    func load() async {
        state = .loading
        do {
            let film = try await container.fetchFilmDetail.execute(slug: slug)
            guard !Task.isCancelled else { return }
            state = .loaded(film)
        } catch {
            guard !Task.isCancelled else { return }
            state = .failed(error.localizedDescription)
        }
    }

    nonisolated func retry() {
        Task { @MainActor [weak self] in
            await self?.load()
        }
    }

    func toggleUpNext() {
        isInUpNext.toggle()
        showToast(isInUpNext ? "Added to Up Next" : "Removed from Up Next")
    }

    func playFilm() {
        guard let film else { return }
        showToast("Playing \(film.title)")
    }

    func playTrailer() {
        guard let film else { return }
        showToast("Playing \(film.title) trailer")
    }

    func playChapter(_ chapter: Chapter) {
        showToast("\(chapter.title) · \(chapter.time)")
    }

    private func showToast(_ message: String) {
        toastTask?.cancel()
        toastMessage = message
        toastTask = Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: 2_200_000_000)
            guard let self, !Task.isCancelled, self.toastMessage == message else { return }
            self.toastMessage = nil
        }
    }
}
