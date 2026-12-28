//
//  DomainError.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

enum DomainError: LocalizedError, Equatable, Sendable {
    case emptyCatalog
    case notFound(String)

    var errorDescription: String? {
        switch self {
        case .emptyCatalog:
            "O catálogo está vazio."
        case .notFound(let slug):
            "Não foi possível encontrar o título \(slug)."
        }
    }
}
