//
//  Entities.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

struct Film: Identifiable, Equatable, Codable, Sendable {
    let slug: String
    let title: String
    let type: String
    let year: Int
    let duration: String
    let eraId: String
    let image: String
    let imageAlt: String
    let badge: String?
    let description: String
    let formats: [String]
    let directors: String?
    let venue: String?
    let chapters: [Chapter]
    let cast: [Credit]
    let topRank: Int?
    let progress: Double?
    let remaining: String?
    let categorySlugs: [String]?

    var id: String { slug }

    var iconURL: URL? {
        URL(string: image, relativeTo: APIConfiguration.baseURL)
    }
}

struct Chapter: Identifiable, Equatable, Codable, Sendable {
    let number: String
    let time: String
    let title: String
    let description: String

    var id: String { number }
}

struct Credit: Identifiable, Equatable, Codable, Sendable {
    let name: String
    let role: String

    var id: String { name }
}

struct Era: Identifiable, Equatable, Codable, Sendable {
    let id: String
    let numeral: String
    let title: String
    let years: String
    let description: String
    let image: String
    let imageAlt: String

    var iconURL: URL? {
        URL(string: image, relativeTo: APIConfiguration.baseURL)
    }
}

struct BrowseCategory: Identifiable, Equatable, Codable, Sendable {
    let slug: String
    let title: String
    let subtitle: String
    let image: String
    let imageAlt: String

    var id: String { slug }

    var iconURL: URL? {
        URL(string: image, relativeTo: APIConfiguration.baseURL)
    }
}

struct HomeContent: Equatable, Sendable {
    let hero: Film
    let top: [Film]
    let continuing: [Film]
    let eras: [Era]
    let tours: [Film]
    let videos: [Film]
}
