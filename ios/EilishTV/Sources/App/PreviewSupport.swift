//
//  PreviewSupport.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

/// Fixture compartilhada pelos `#Preview` das telas e componentes.
enum PreviewSupport {
    @MainActor static var container: AppContainer {
        AppContainer(repository: MockEilishRepository.shared)
    }
    static let heroSlug = "hit-me-hard-and-soft-the-tour"

    static var heroFilm: Film? {
        MockEilishRepository.shared.cachedFilm(slug: heroSlug)
    }

    static var heroFilms: [Film] {
        [
            "hit-me-hard-and-soft-the-tour",
            "birds-of-a-feather",
            "live-at-the-o2",
            "chihiro",
            "the-worlds-a-little-blurry"
        ].compactMap { MockEilishRepository.shared.cachedFilm(slug: $0) }
    }
}
