//
//  UseCases.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

struct FetchHomeUseCase: Sendable {
    let repository: EilishRepositoryProtocol

    func execute() async throws -> HomeContent {
        async let allFilms = repository.fetchFilms(era: nil, type: nil, category: nil, query: nil)
        async let eras = repository.fetchEras()
        let (films, eraList) = try await (allFilms, eras)

        guard let hero = films.first(where: { $0.slug == "hit-me-hard-and-soft-the-tour" }) ?? films.first else {
            throw DomainError.emptyCatalog
        }
        return HomeContent(
            hero: hero,
            top: films.filter { $0.topRank != nil }.sorted { ($0.topRank ?? 0) < ($1.topRank ?? 0) },
            continuing: films.filter { $0.progress != nil },
            eras: eraList,
            tours: films.filter { $0.type == "Concert Film" },
            videos: films.filter { $0.type == "Music Video" }
        )
    }
}

struct FetchErasUseCase: Sendable {
    let repository: EilishRepositoryProtocol

    func execute() async throws -> (eras: [Era], films: [Film]) {
        async let eras = repository.fetchEras()
        async let films = repository.fetchFilms(era: nil, type: nil, category: nil, query: nil)
        return try await (eras, films)
    }
}

struct FetchToursUseCase: Sendable {
    let repository: EilishRepositoryProtocol

    func execute() async throws -> [Film] {
        try await repository.fetchFilms(era: nil, type: "Concert Film", category: nil, query: nil)
    }
}

struct FetchBrowseCategoriesUseCase: Sendable {
    let repository: EilishRepositoryProtocol

    func execute() async throws -> [BrowseCategory] {
        try await repository.fetchCategories()
    }
}

struct SearchUseCase: Sendable {
    let repository: EilishRepositoryProtocol

    func execute(query: String, category: String?) async throws -> [Film] {
        try await repository.search(query: query, category: category)
    }
}

struct FetchFilmDetailUseCase: Sendable {
    let repository: EilishRepositoryProtocol

    func execute(slug: String) async throws -> Film {
        try await repository.fetchFilm(slug: slug)
    }
}
