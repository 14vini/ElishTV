//
//  AppContainer.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

/// Composition root: Liga a camada de dados à camada de domínio e expõe os casos de uso às Views.
@MainActor
final class AppContainer: ObservableObject {
    let fetchHome: FetchHomeUseCase
    let fetchEras: FetchErasUseCase
    let fetchTours: FetchToursUseCase
    let fetchBrowseCategories: FetchBrowseCategoriesUseCase
    let search: SearchUseCase
    let fetchFilmDetail: FetchFilmDetailUseCase

    init(repository: EilishRepositoryProtocol? = nil) {
        let resolved: EilishRepositoryProtocol = repository ?? AlamofireEilishRepository()
        fetchHome = FetchHomeUseCase(repository: resolved)
        fetchEras = FetchErasUseCase(repository: resolved)
        fetchTours = FetchToursUseCase(repository: resolved)
        fetchBrowseCategories = FetchBrowseCategoriesUseCase(repository: resolved)
        search = SearchUseCase(repository: resolved)
        fetchFilmDetail = FetchFilmDetailUseCase(repository: resolved)
    }
}
