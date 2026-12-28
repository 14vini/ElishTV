//
//  RepositoryProtocol.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

protocol EilishRepositoryProtocol: Sendable {
    func fetchFilms(era: String?, type: String?, category: String?, query: String?) async throws -> [Film]
    func fetchFilm(slug: String) async throws -> Film
    func fetchEras() async throws -> [Era]
    func fetchCategories() async throws -> [BrowseCategory]
    func search(query: String, category: String?) async throws -> [Film]
}
