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
                description: "Third studio album, released May 17, 2024, and its world tour (2024–2025), captured in the 3D concert film co-directed with James Cameron and released in theaters on May 8, 2026.",
                image: "/images/real-hmhas-tour-detroit.jpg",
                imageAlt: "HIT ME HARD AND SOFT era"
            ),
            Era(
                id: "happier-than-ever",
                numeral: "ERA III",
                title: "Happier Than Ever",
                years: "2021 — 2023",
                description: "Second studio album, released July 30, 2021, followed by Happier Than Ever: A Love Letter to Los Angeles (2021), Happier Than Ever, The World Tour (2022–2023), and Billie Eilish: Live at the O2 (2023).",
                image: "/images/real-happier-o2-2022-c.jpg",
                imageAlt: "Happier Than Ever era"
            ),
            Era(
                id: "when-we-all-fall-asleep",
                numeral: "ERA II",
                title: "WHEN WE ALL FALL ASLEEP",
                years: "2019 — 2020",
                description: "Debut studio album, released March 29, 2019, featuring bad guy, bury a friend and when the party’s over, and documented in Billie Eilish: The World’s a Little Blurry (2021).",
                image: "/images/real-wwafas-2019.jpg",
                imageAlt: "WHEN WE ALL FALL ASLEEP era"
            ),
            Era(
                id: "dont-smile-at-me",
                numeral: "ERA I",
                title: "don't smile at me",
                years: "2017 — 2018",
                description: "Debut EP, released August 11, 2017, featuring ocean eyes, bellyache, idontwannabeyouanymore and hostage.",
                image: "/images/real-dontsmile-2017.jpg",
                imageAlt: "don't smile at me era"
            )
        ]

        categories = [
            BrowseCategory(slug: "concert-films", title: "Concert Films", subtitle: "3 Full-Length Films", image: "/images/real-hmhas-tour-o2.jpg", imageAlt: "Concert Films"),
            BrowseCategory(slug: "music-videos", title: "Music Videos", subtitle: "Official Visuals", image: "/images/real-hmhas-tour-oslo.jpg", imageAlt: "Music Videos"),
            BrowseCategory(slug: "documentaries", title: "Documentaries", subtitle: "Behind the Music", image: "/images/real-wwafas-coachella-2019.jpg", imageAlt: "Documentaries"),
            BrowseCategory(slug: "interviews", title: "Interviews", subtitle: "Vanity Fair, Zane Lowe & more", image: "/images/real-happier-o2-2022-c.jpg", imageAlt: "Interviews"),
            BrowseCategory(slug: "live-sessions", title: "Live Sessions", subtitle: "Live at The O2", image: "/images/real-happier-o2-2022.jpg", imageAlt: "Live Sessions"),
            BrowseCategory(slug: "spatial-audio-visuals", title: "Spatial Audio", subtitle: "Dolby Atmos Mixes", image: "/images/real-happier-o2-2022-b.jpg", imageAlt: "Spatial Audio Visuals")
        ]

        films = [
            Film(
                slug: "hit-me-hard-and-soft-the-tour",
                title: "HIT ME HARD AND SOFT: The Tour (Live in 3D)",
                type: "Concert Film",
                year: 2026,
                duration: "1h 54m",
                eraId: "hit-me-hard-and-soft",
                image: "/images/real-hmhas-tour-o2.jpg",
                imageAlt: "Billie Eilish silhouetted in deep cobalt stage light during HIT ME HARD AND SOFT: The Tour",
                badge: "NEW CONCERT FILM",
                description: "Captured during Billie Eilish's sold-out HIT ME HARD AND SOFT world tour, this immersive 3D concert film documents the Manchester shows. Co-directed by James Cameron and Billie Eilish, it was released in theaters on May 8, 2026.",
                formats: ["4K", "DOLBY VISION", "DOLBY ATMOS", "3D"],
                directors: "James Cameron, Billie Eilish",
                venue: "Co-op Live, Manchester",
                chapters: [
                    Chapter(number: "CHAPTER 01", time: "00:00", title: "Intro", description: "Orchestral intro with elements of THE GREATEST, recorded at Co-op Live in Manchester."),
                    Chapter(number: "CHAPTER 02", time: "01:57", title: "CHIHIRO", description: "Tour live version of the HIT ME HARD AND SOFT opener."),
                    Chapter(number: "CHAPTER 03", time: "07:02", title: "LUNCH", description: "Tour live version from HIT ME HARD AND SOFT."),
                    Chapter(number: "CHAPTER 04", time: "14:08", title: "WILDFLOWER", description: "Tour live version from HIT ME HARD AND SOFT."),
                    Chapter(number: "CHAPTER 05", time: "32:28", title: "THE GREATEST", description: "Tour live version from HIT ME HARD AND SOFT."),
                    Chapter(number: "CHAPTER 06", time: "72:26", title: "L'AMOUR DE MA VIE / OVER NOW", description: "Extended live version combining L'AMOUR DE MA VIE and OVER NOW."),
                    Chapter(number: "CHAPTER 07", time: "80:51", title: "What Was I Made For?", description: "Tour live version with FINNEAS."),
                    Chapter(number: "CHAPTER 08", time: "88:06", title: "BIRDS OF A FEATHER", description: "Tour live version with FINNEAS.")
                ],
                cast: [
                    Credit(name: "Billie Eilish", role: "Performer & Co-Director"),
                    Credit(name: "James Cameron", role: "Co-Director"),
                    Credit(name: "FINNEAS", role: "Guest Performer & Producer")
                ],
                topRank: 1,
                progress: nil,
                remaining: nil,
                categorySlugs: ["concert-films", "spatial-audio-visuals"]
            ),
            Film(slug: "birds-of-a-feather", title: "BIRDS OF A FEATHER", type: "Music Video", year: 2024, duration: "3m 51s", eraId: "hit-me-hard-and-soft", image: "/images/real-hmhas-tour-oslo.jpg", imageAlt: "BIRDS OF A FEATHER", badge: nil, description: "Official music video for 'BIRDS OF A FEATHER', directed by Aidan Zamiri and released on September 27, 2024.", formats: ["4K", "DOLBY VISION"], directors: "Aidan Zamiri", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer")], topRank: 2, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "live-at-the-o2", title: "Billie Eilish: Live at the O2 (Extended Cut)", type: "Concert Film", year: 2023, duration: "1h 45m", eraId: "happier-than-ever", image: "/images/real-happier-o2-2022.jpg", imageAlt: "Billie Eilish: Live at the O2 (Extended Cut)", badge: "EXTENDED CUT", description: "Filmed at The O2 in London during Happier Than Ever, The World Tour, this concert film captures the full 27-song show with 20 full-sensor cameras. Directed by Sam Wrench and released in cinemas on January 27, 2023.", formats: ["4K", "DOLBY ATMOS"], directors: "Sam Wrench", venue: "The O2, London", chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer"), Credit(name: "Sam Wrench", role: "Director")], topRank: 3, progress: 0.8, remaining: "18m left", categorySlugs: ["concert-films", "live-sessions"]),
            Film(slug: "chihiro", title: "CHIHIRO", type: "Music Video", year: 2024, duration: "5m 24s", eraId: "hit-me-hard-and-soft", image: "/images/real-hmhas-tour-detroit.jpg", imageAlt: "CHIHIRO", badge: nil, description: "Official music video for 'CHIHIRO', written and directed by Billie Eilish and released on June 6, 2024.", formats: ["4K", "DOLBY VISION"], directors: "Billie Eilish", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer & Director")], topRank: 4, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "the-worlds-a-little-blurry", title: "Billie Eilish: The World's a Little Blurry", type: "Documentary", year: 2021, duration: "2h 20m", eraId: "when-we-all-fall-asleep", image: "/images/real-wwafas-coachella-2019.jpg", imageAlt: "Billie Eilish: The World's a Little Blurry", badge: "APPLE TV+", description: "Directed by R.J. Cutler, this documentary follows 17-year-old Billie Eilish on the road, on stage, and at home while she writes, records, and releases her debut album. Released on Apple TV+ and in select theaters on February 26, 2021.", formats: ["4K", "DOLBY VISION", "DOLBY ATMOS"], directors: "R.J. Cutler", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer"), Credit(name: "FINNEAS", role: "Producer & Brother"), Credit(name: "R.J. Cutler", role: "Director")], topRank: 5, progress: 0.33, remaining: "42m left", categorySlugs: ["documentaries"]),
            Film(slug: "happier-than-ever-a-love-letter-to-los-angeles", title: "Happier Than Ever: A Love Letter to Los Angeles", type: "Concert Film", year: 2021, duration: "1h 5m", eraId: "happier-than-ever", image: "/images/real-happier-o2-2022-b.jpg", imageAlt: "Happier Than Ever: A Love Letter to Los Angeles", badge: nil, description: "Directed by Robert Rodriguez and Patrick Osborne, this concert film features all 16 tracks from Happier Than Ever performed in sequence at the Hollywood Bowl with FINNEAS, the Los Angeles Children's Chorus, and the Los Angeles Philharmonic conducted by Gustavo Dudamel. Released on Disney+ on September 3, 2021.", formats: ["4K", "DOLBY ATMOS"], directors: "Robert Rodriguez, Patrick Osborne", venue: "Hollywood Bowl, Los Angeles", chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer"), Credit(name: "FINNEAS", role: "Guest Performer"), Credit(name: "Gustavo Dudamel", role: "Conductor")], topRank: nil, progress: 0.61, remaining: "38m left", categorySlugs: ["concert-films", "spatial-audio-visuals"]),
            Film(slug: "bad-guy", title: "bad guy", type: "Music Video", year: 2019, duration: "3m 25s", eraId: "when-we-all-fall-asleep", image: "/images/real-wwafas-brits-2020.jpg", imageAlt: "bad guy music video", badge: nil, description: "Official music video for 'bad guy', directed by Dave Meyers and released on March 29, 2019.", formats: ["4K"], directors: "Dave Meyers", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "what-was-i-made-for", title: "What Was I Made For?", type: "Music Video", year: 2023, duration: "4m 09s", eraId: "happier-than-ever", image: "/images/real-happier-o2-2022-c.jpg", imageAlt: "What Was I Made For? music video", badge: nil, description: "Official music video for 'What Was I Made For?', written and directed by Billie Eilish and released on July 13, 2023.", formats: ["4K", "DOLBY VISION"], directors: "Billie Eilish", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer & Director")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["music-videos", "awards-performances"]),
            Film(slug: "bury-a-friend", title: "bury a friend", type: "Music Video", year: 2019, duration: "3m 13s", eraId: "when-we-all-fall-asleep", image: "/images/real-wwafas-coachella-2019.jpg", imageAlt: "bury a friend music video", badge: nil, description: "Official music video for 'bury a friend', directed by Michael Chaves, from WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?.", formats: ["4K"], directors: "Michael Chaves", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "ocean-eyes", title: "ocean eyes", type: "Music Video", year: 2016, duration: "3m 20s", eraId: "dont-smile-at-me", image: "/images/real-dontsmile-2018.jpg", imageAlt: "ocean eyes music video", badge: nil, description: "Billie Eilish's early single, written and produced by Finneas O'Connell, first released in 2016 and later included on the EP don't smile at me.", formats: ["HD"], directors: nil, venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["music-videos"]),
            Film(slug: "vanity-fair-same-interview-second-year", title: "Billie Eilish: Same Interview, One Year Apart", type: "Interview", year: 2018, duration: "10m 58s", eraId: "dont-smile-at-me", image: "/images/real-dontsmile-2018.jpg", imageAlt: "Billie Eilish: Same Interview, One Year Apart", badge: "VANITY FAIR", description: "Vanity Fair's second annual time-capsule interview with Billie Eilish, released on November 6, 2018, revisiting the same questions first answered on October 18, 2017. Directed and interviewed by Joe Sabia.", formats: ["HD"], directors: "Joe Sabia", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "vanity-fair-same-interview-third-year", title: "Billie Eilish: Same Interview, The Third Year", type: "Interview", year: 2019, duration: "24m 20s", eraId: "when-we-all-fall-asleep", image: "/images/real-wwafas-2019.jpg", imageAlt: "Billie Eilish: Same Interview, The Third Year", badge: "VANITY FAIR", description: "Vanity Fair's third annual time-capsule interview, released on November 25, 2019, tracking her rise from the debut album to her third world tour. Directed and interviewed by Joe Sabia.", formats: ["HD"], directors: "Joe Sabia", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "vanity-fair-same-interview-fourth-year", title: "Billie Eilish: Same Interview, The Fourth Year", type: "Interview", year: 2020, duration: "27m 02s", eraId: "when-we-all-fall-asleep", image: "/images/real-wwafas-brits-2020.jpg", imageAlt: "Billie Eilish: Same Interview, The Fourth Year", badge: "VANITY FAIR", description: "Vanity Fair's fourth annual time-capsule interview, released on November 30, 2020, after winning five Grammy Awards and adopting her dog Shark. Directed and interviewed by Joe Sabia.", formats: ["HD"], directors: "Joe Sabia", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "vanity-fair-same-interview-fifth-year", title: "Billie Eilish: Same Interview, The Fifth Year", type: "Interview", year: 2021, duration: "22m 14s", eraId: "happier-than-ever", image: "/images/real-happier-o2-2022-b.jpg", imageAlt: "Billie Eilish: Same Interview, The Fifth Year", badge: "VANITY FAIR", description: "Vanity Fair's fifth annual time-capsule interview, released on November 30, 2021, on the verge of 100 million Instagram followers after releasing Happier Than Ever. Directed and interviewed by Joe Sabia.", formats: ["HD"], directors: "Joe Sabia", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "vanity-fair-same-interview-sixth-year", title: "Billie Eilish: Same Interview, The Sixth Year", type: "Interview", year: 2022, duration: "21m 18s", eraId: "happier-than-ever", image: "/images/real-happier-o2-2022-c.jpg", imageAlt: "Billie Eilish: Same Interview, The Sixth Year", badge: "VANITY FAIR", description: "Vanity Fair's sixth annual time-capsule interview, released on November 28, 2022, after Happier Than Ever, The World Tour, Coachella, Glastonbury and her first Oscar. Directed and interviewed by Joe Sabia.", formats: ["HD"], directors: "Joe Sabia", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "vanity-fair-same-interview-eighth-year", title: "Billie Eilish: Same Interview, The Eighth Year", type: "Interview", year: 2024, duration: "17m 40s", eraId: "hit-me-hard-and-soft", image: "/images/real-hmhas-tour-detroit.jpg", imageAlt: "Billie Eilish: Same Interview, The Eighth Year", badge: "VANITY FAIR", description: "Vanity Fair's eighth annual time-capsule interview, released on December 18, 2024, including clips from the unreleased 2023 session. Directed and interviewed by Joe Sabia.", formats: ["HD"], directors: "Joe Sabia", venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "vanity-fair-career-timeline", title: "Billie Eilish Breaks Down Her Career, from 'Ocean Eyes' to 'Barbie'", type: "Interview", year: 2024, duration: "22m 46s", eraId: "hit-me-hard-and-soft", image: "/images/real-hmhas-tour-o2.jpg", imageAlt: "Billie Eilish Breaks Down Her Career, from 'Ocean Eyes' to 'Barbie'", badge: "VANITY FAIR", description: "Billie Eilish walks Vanity Fair through her career timeline, from 'ocean eyes' and don't smile at me to Happier Than Ever, What Was I Made For? and HIT ME HARD AND SOFT. Released on October 3, 2024.", formats: ["HD"], directors: nil, venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"]),
            Film(slug: "npr-tiny-desk-concert", title: "Billie Eilish: Tiny Desk Concert", type: "Interview", year: 2024, duration: "18m 26s", eraId: "hit-me-hard-and-soft", image: "/images/real-hmhas-tour-detroit.jpg", imageAlt: "Billie Eilish: Tiny Desk Concert", badge: "NPR MUSIC", description: "Billie Eilish performs an intimate Tiny Desk Concert for NPR Music, released on December 12, 2024.", formats: ["HD"], directors: nil, venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Performer")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews", "live-sessions"]),
            Film(slug: "zane-lowe-hmhas-interview", title: "Billie Eilish & FINNEAS on HIT ME HARD AND SOFT", type: "Interview", year: 2024, duration: "1h 12m", eraId: "hit-me-hard-and-soft", image: "/images/real-hmhas-tour-oslo.jpg", imageAlt: "Billie Eilish & FINNEAS on HIT ME HARD AND SOFT", badge: "APPLE MUSIC", description: "Billie Eilish and FINNEAS join Zane Lowe at their studio for a track-by-track conversation about HIT ME HARD AND SOFT, released on May 21, 2024.", formats: ["HD"], directors: nil, venue: nil, chapters: [], cast: [Credit(name: "Billie Eilish", role: "Interviewee"), Credit(name: "FINNEAS", role: "Interviewee")], topRank: nil, progress: nil, remaining: nil, categorySlugs: ["interviews"])
        ]
    }

    func fetchFilms(era: String?, type: String?, category: String?, query: String?) async throws -> [Film] {
        films.filter { film in
            if let era, film.eraId != era { return false }
            if let type, film.type != type { return false }
            if let category, !(film.categorySlugs ?? []).contains(category) { return false }
            if let query, !query.isEmpty {
                let eraTitle = eras.first { $0.id == film.eraId }?.title ?? ""
                let haystack = [film.title, film.type, String(film.year), film.venue ?? "", film.directors ?? "", eraTitle]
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
