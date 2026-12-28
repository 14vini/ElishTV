//
//  MockEilishRepository.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

/// Fixture determinística para SwiftUI Previews e testes de UI, sem depender do backend.
struct MockEilishRepository: EilishRepositoryProtocol {
    static let shared = MockEilishRepository()

    private let films: [Film]
    private let eras: [Era]
    private let categories: [BrowseCategory]

    init() {
        eras = [
            Era(
                id: "hit-me-hard-and-soft",
                numeral: "ERA IV",
                title: "HIT ME HARD AND SOFT",
                years: "2024 — 2026",
                description: "Featuring the 3D concert film directed with James Cameron, the global arena tour, and official music videos for BIRDS OF A FEATHER and CHIHIRO.",
                image: "/images/bec661407f.jpg",
                imageAlt: "HIT ME HARD AND SOFT Era Banner"
            ),
            Era(
                id: "happier-than-ever",
                numeral: "ERA III",
                title: "Happier Than Ever",
                years: "2021 — 2023",
                description: "The intimate world tour, the Hollywood Bowl love letter to Los Angeles, and the documentary that opened the archive.",
                image: "/images/b4c4e39290.jpg",
                imageAlt: "Happier Than Ever era"
            ),
            Era(
                id: "when-we-all-fall-asleep",
                numeral: "ERA II",
                title: "WHEN WE ALL FALL ASLEEP",
                years: "2019 — 2020",
                description: "The Grammy-winning album cycle, the arena debut, and the iconic visuals that defined a generation.",
                image: "/images/d109da1200.jpg",
                imageAlt: "WHEN WE ALL FALL ASLEEP era"
            ),
            Era(
                id: "dont-smile-at-me",
                numeral: "ERA I",
                title: "don't smile at me",
                years: "2017 — 2018",
                description: "The first chapter: early performances, live sessions, and the origins of the visual archive.",
                image: "/images/7f26c5ce34.jpg",
                imageAlt: "don't smile at me era"
            )
        ]

        categories = [
            BrowseCategory(slug: "concert-films", title: "Concert Films", subtitle: "3 Full-Length Tours", image: "/images/78927586d3.jpg", imageAlt: "Concert Films"),
            BrowseCategory(slug: "music-videos", title: "Music Videos", subtitle: "28 Official Visuals", image: "/images/f1e546c3bc.jpg", imageAlt: "Music Videos"),
            BrowseCategory(slug: "documentaries", title: "Documentaries", subtitle: "Behind the Music", image: "/images/e7f11194a5.jpg", imageAlt: "Documentaries"),
            BrowseCategory(slug: "live-sessions", title: "Live Sessions", subtitle: "Tiny Desk, SNL & BBC", image: "/images/7f26c5ce34.jpg", imageAlt: "Live Sessions"),
            BrowseCategory(slug: "awards-performances", title: "Awards Performances", subtitle: "Oscars & Grammys", image: "/images/6975f4ff4b.jpg", imageAlt: "Awards Performances"),
            BrowseCategory(slug: "spatial-audio-visuals", title: "Spatial Audio", subtitle: "Dolby Atmos Mixes", image: "/images/bec661407f.jpg", imageAlt: "Spatial Audio Visuals")
        ]

        films = [
            Film(
                slug: "hit-me-hard-and-soft-the-tour",
                title: "HIT ME HARD AND SOFT: The Tour",
                type: "Concert Film",
                year: 2026,
                duration: "1h 48m",
                eraId: "hit-me-hard-and-soft",
                image: "/images/78927586d3.jpg",
                imageAlt: "HIT ME HARD AND SOFT: The Tour (Live in 3D)",
                badge: "NEW CONCERT FILM",
                description: "Recorded live at Co-op Live in Manchester and co-directed by James Cameron and Billie Eilish, this immersive concert film brings every note of the sold-out world tour to the screen.",
                formats: ["4K", "DOLBY VISION", "DOLBY ATMOS"],
                directors: "Billie Eilish, James Cameron",
                venue: "Co-op Live, Manchester",
                chapters: [
                    Chapter(number: "CHAPTER 01", time: "00:00", title: "CHIHIRO", description: "Opening cube descent and laser sequence."),
                    Chapter(number: "CHAPTER 02", time: "14:20", title: "LUNCH", description: "Full-arena catwalk performance in 3D."),
                    Chapter(number: "CHAPTER 03", time: "48:10", title: "What Was I Made For?", description: "Intimate B-stage acoustic piano arrangement."),
                    Chapter(number: "CHAPTER 04", time: "1:29:05", title: "BIRDS OF A FEATHER", description: "Encore finale with full house chorus.")
                ],
                cast: [
                    Credit(name: "Billie Eilish", role: "Performer & Co-Director"),
                    Credit(name: "James Cameron", role: "Co-Director & 3D Producer"),
                    Credit(name: "FINNEAS", role: "Musical Director & Producer")
                ],
                topRank: 1,
                progress: nil,
                remaining: nil,
                categorySlugs: ["concert-films", "spatial-audio-visuals"]
            ),
            Film(slug: "birds-of-a-feather", title: "BIRDS OF A FEATHER", type: "Music Video", year: 2024, duration: "3m 50s", eraId: "hit-me-hard-and-soft", image: "/images/d109da1200.jpg", imageAlt: "BIRDS OF A FEATHER", badge: nil, description: "Official music video from the HIT ME HARD AND SOFT era, remastered in 4K.", formats: ["4K", "DOLBY VISION"], directors: nil, venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer & Co-Director")], topRank: 2, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "live-at-the-o2", title: "Live at the O2", type: "Concert Film", year: 2022, duration: "1h 52m", eraId: "happier-than-ever", image: "/images/b4c4e39290.jpg", imageAlt: "Billie Eilish: Live at the O2", badge: nil, description: "A full-length capture of the sold-out O2 London night from the Happier Than Ever world tour.", formats: ["4K", "DOLBY ATMOS"], directors: nil, venue: "The O2, London", chapters: [], cast: [], topRank: 3, progress: 0.8, remaining: "18m left", categorySlugs: ["concert-films", "live-sessions"]),
            Film(slug: "chihiro", title: "CHIHIRO", type: "Music Video", year: 2024, duration: "5m 14s", eraId: "hit-me-hard-and-soft", image: "/images/f1e546c3bc.jpg", imageAlt: "CHIHIRO", badge: nil, description: "Directed by Billie Eilish. Official visual from HIT ME HARD AND SOFT.", formats: ["4K", "DOLBY VISION"], directors: "Billie Eilish", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer & Director")], topRank: 4, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "the-worlds-a-little-blurry", title: "The World's a Little Blurry", type: "Documentary", year: 2021, duration: "2h 20m", eraId: "happier-than-ever", image: "/images/e7f11194a5.jpg", imageAlt: "Billie Eilish: The World's a Little Blurry", badge: nil, description: "An intimate portrait following Billie Eilish and her family through the making of WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?", formats: ["4K", "SPATIAL AUDIO"], directors: nil, venue: nil, chapters: [], cast: [], topRank: 5, progress: 0.33, remaining: "42m left", categorySlugs: ["documentaries"]),
            Film(slug: "happier-than-ever-a-love-letter-to-los-angeles", title: "Happier Than Ever: A Love Letter to Los Angeles", type: "Concert Film", year: 2021, duration: "1h 37m", eraId: "happier-than-ever", image: "/images/b4c4e39290.jpg", imageAlt: "Happier Than Ever: A Love Letter to Los Angeles", badge: nil, description: "A cinematic performance filmed at the Hollywood Bowl, weaving live music with the city that shaped it.", formats: ["4K", "DOLBY ATMOS"], directors: nil, venue: "Hollywood Bowl, Los Angeles", chapters: [], cast: [], topRank: nil, progress: 0.61, remaining: "38m left", categorySlugs: ["concert-films", "spatial-audio-visuals"]),
            Film(slug: "bad-guy", title: "bad guy", type: "Music Video", year: 2019, duration: "3m 25s", eraId: "when-we-all-fall-asleep", image: "/images/f1e546c3bc.jpg", imageAlt: "bad guy music video", badge: nil, description: "The iconic official music video, remastered in 4K.", formats: ["4K"], directors: nil, venue: nil, chapters: [], cast: [], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "what-was-i-made-for", title: "What Was I Made For?", type: "Music Video", year: 2023, duration: "3m 45s", eraId: "happier-than-ever", image: "/images/6975f4ff4b.jpg", imageAlt: "What Was I Made For? music video", badge: nil, description: "Official music video for the Academy Award-winning song.", formats: ["4K", "DOLBY VISION"], directors: nil, venue: nil, chapters: [], cast: [], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["music-videos", "awards-performances"])
        ]
    }

    func fetchFilms(era: String?, type: String?, category: String?, query: String?) async throws -> [Film] {
        films.filter { film in
            if let era, film.eraId != era { return false }
            if let type, film.type != type { return false }
            if let category, !(film.categorySlugs ?? []).contains(category) { return false }
            if let query, !query.isEmpty {
                let eraTitle = eras.first { $0.id == film.eraId }?.title ?? ""
                let haystack = [film.title, film.type, String(film.year), film.venue ?? "", eraTitle]
                    .joined(separator: " ")
                    .lowercased()
                if !haystack.contains(query.lowercased()) { return false }
            }
            return true
        }
    }

    func fetchFilm(slug: String) async throws -> Film {
        guard let film = films.first(where: { $0.slug == slug }) else {
            throw DomainError.notFound(slug)
        }
        return film
    }

    func cachedFilm(slug: String) -> Film? {
        films.first { $0.slug == slug }
    }

    func fetchEras() async throws -> [Era] { eras }

    func fetchCategories() async throws -> [BrowseCategory] { categories }

    func search(query: String, category: String?) async throws -> [Film] {
        try await fetchFilms(era: nil, type: nil, category: category, query: query)
    }
}
