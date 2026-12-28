//
//  DTOs.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

struct FilmDTO: Decodable, Sendable {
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
    let chapters: [ChapterDTO]
    let cast: [CreditDTO]
    let topRank: Int?
    let progress: Double?
    let remaining: String?
    let categorySlugs: [String]?

    private enum CodingKeys: String, CodingKey {
        case slug, title, type, year, duration, eraId, image, imageAlt, badge
        case description, formats, directors, venue, chapters, cast
        case topRank, progress, remaining, categorySlugs
    }

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        slug = try container.decode(String.self, forKey: .slug)
        title = try container.decode(String.self, forKey: .title)
        type = try container.decode(String.self, forKey: .type)
        year = try container.decode(Int.self, forKey: .year)
        duration = try container.decode(String.self, forKey: .duration)
        eraId = try container.decode(String.self, forKey: .eraId)
        image = try container.decode(String.self, forKey: .image)
        imageAlt = try container.decode(String.self, forKey: .imageAlt)
        badge = try container.decodeIfPresent(String.self, forKey: .badge)
        description = try container.decode(String.self, forKey: .description)
        formats = try container.decodeIfPresent([String].self, forKey: .formats) ?? []
        directors = try container.decodeIfPresent(String.self, forKey: .directors)
        venue = try container.decodeIfPresent(String.self, forKey: .venue)
        chapters = try container.decodeIfPresent([ChapterDTO].self, forKey: .chapters) ?? []
        cast = try container.decodeIfPresent([CreditDTO].self, forKey: .cast) ?? []
        topRank = try container.decodeIfPresent(Int.self, forKey: .topRank)
        progress = try container.decodeIfPresent(Double.self, forKey: .progress)
        remaining = try container.decodeIfPresent(String.self, forKey: .remaining)
        categorySlugs = try container.decodeIfPresent([String].self, forKey: .categorySlugs) ?? []
    }

    func toDomain() -> Film {
        Film(
            slug: slug,
            title: title,
            type: type,
            year: year,
            duration: duration,
            eraId: eraId,
            image: image,
            imageAlt: imageAlt,
            badge: badge,
            description: description,
            formats: formats,
            directors: directors,
            venue: venue,
            chapters: chapters.map { $0.toDomain() },
            cast: cast.map { $0.toDomain() },
            topRank: topRank,
            progress: progress,
            remaining: remaining,
            categorySlugs: categorySlugs
        )
    }
}

struct ChapterDTO: Decodable, Sendable {
    let number: String
    let time: String
    let title: String
    let description: String

    func toDomain() -> Chapter {
        Chapter(number: number, time: time, title: title, description: description)
    }
}

struct CreditDTO: Decodable, Sendable {
    let name: String
    let role: String

    func toDomain() -> Credit {
        Credit(name: name, role: role)
    }
}

struct EraDTO: Decodable, Sendable {
    let id: String
    let numeral: String
    let title: String
    let years: String
    let description: String
    let image: String
    let imageAlt: String

    func toDomain() -> Era {
        Era(
            id: id,
            numeral: numeral,
            title: title,
            years: years,
            description: description,
            image: image,
            imageAlt: imageAlt
        )
    }
}

struct BrowseCategoryDTO: Decodable, Sendable {
    let slug: String
    let title: String
    let subtitle: String
    let image: String
    let imageAlt: String

    func toDomain() -> BrowseCategory {
        BrowseCategory(slug: slug, title: title, subtitle: subtitle, image: image, imageAlt: imageAlt)
    }
}

struct FilmsResponse: Decodable, Sendable {
    let films: [FilmDTO]
}

struct ErasResponse: Decodable, Sendable {
    let eras: [EraDTO]
    let categories: [BrowseCategoryDTO]
}

struct SearchResponse: Decodable, Sendable {
    let results: [FilmDTO]
}

typealias FilmDetailResponse = FilmDTO
