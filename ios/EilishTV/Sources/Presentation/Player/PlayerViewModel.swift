//
//  PlayerViewModel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

@MainActor
final class PlayerViewModel: ObservableObject {
    let film: Film
    @Published private(set) var activeChapterIndex: Int
    @Published var currentTime: Double
    @Published var isPlaying = true
    @Published var subtitlesOn = true
    @Published var airplayOn = false

    private let chapterStarts: [Double]
    private let totalSeconds: Double

    init(film: Film, initialChapter: Chapter? = nil) {
        self.film = film
        let chapters = film.chapters
        let starts = chapters.map { Self.parseTime($0.time) }
        self.chapterStarts = starts
        self.totalSeconds = max(Self.parseDuration(film.duration), starts.last ?? 0)

        let initialIndex: Int
        if let initialChapter,
           let index = chapters.firstIndex(where: {
               $0.number == initialChapter.number && $0.title == initialChapter.title
           }) {
            initialIndex = index
        } else if let initialChapter,
                  let index = chapters.firstIndex(where: { $0.title == initialChapter.title }) {
            initialIndex = index
        } else {
            initialIndex = 0
        }

        let safeIndex = chapters.isEmpty ? 0 : min(initialIndex, chapters.count - 1)
        self.activeChapterIndex = safeIndex
        self.currentTime = chapters.isEmpty ? 0 : starts[safeIndex]
    }

    var chapters: [Chapter] { film.chapters }

    var activeChapter: Chapter? {
        guard chapters.indices.contains(activeChapterIndex) else { return nil }
        return chapters[activeChapterIndex]
    }

    var currentChapterLabel: String {
        guard let activeChapter else { return "Now Playing" }
        let number = activeChapter.number.replacingOccurrences(of: "CHAPTER", with: "Chapter")
        return "\(number) · \(activeChapter.title)"
    }

    var progress: Double {
        guard totalSeconds > 0 else { return 0 }
        return min(max(currentTime / totalSeconds, 0), 1)
    }

    var currentTimeText: String {
        Self.format(currentTime, forceHours: totalSeconds >= 3600)
    }

    var totalTimeText: String {
        Self.format(totalSeconds, forceHours: totalSeconds >= 3600)
    }

    func togglePlayPause() {
        isPlaying.toggle()
    }

    func toggleSubtitles() {
        subtitlesOn.toggle()
    }

    func toggleAirPlay() {
        airplayOn.toggle()
    }

    func selectChapter(at index: Int) {
        guard chapters.indices.contains(index) else { return }
        activeChapterIndex = index
        currentTime = chapterStarts[index]
        isPlaying = true
    }

    func seek(by delta: Double) {
        let next = min(max(currentTime + delta, 0), totalSeconds)
        currentTime = next
        syncChapter(to: next)
    }

    private func syncChapter(to time: Double) {
        guard !chapters.isEmpty else { return }
        var nextIndex = 0
        for (index, start) in chapterStarts.enumerated() where start <= time {
            nextIndex = index
        }
        activeChapterIndex = nextIndex
    }

    static func parseDuration(_ value: String) -> Double {
        let hours = firstNumber(matching: #"(\d+)\s*h"#, in: value)
        let minutes = firstNumber(matching: #"(\d+)\s*m"#, in: value)
        let seconds = firstNumber(matching: #"(\d+)\s*s"#, in: value)
        return Double(hours * 3600 + minutes * 60 + seconds)
    }

    static func parseTime(_ value: String) -> Double {
        let parts = value
            .split(separator: ":")
            .compactMap { Double($0.trimmingCharacters(in: .whitespaces)) }
        guard !parts.isEmpty else { return 0 }
        return parts.reduce(0) { $0 * 60 + $1 }
    }

    static func format(_ seconds: Double, forceHours: Bool) -> String {
        let safe = max(0, Int(seconds.rounded(.down)))
        let hours = safe / 3600
        let minutes = (safe % 3600) / 60
        let secs = safe % 60
        if forceHours || hours > 0 {
            return String(format: "%d:%02d:%02d", hours, minutes, secs)
        }
        return String(format: "%02d:%02d", minutes, secs)
    }

    private static func firstNumber(matching pattern: String, in value: String) -> Int {
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]),
              let match = regex.firstMatch(in: value, range: NSRange(value.startIndex..., in: value)),
              match.numberOfRanges > 1,
              let range = Range(match.range(at: 1), in: value) else { return 0 }
        return Int(value[range]) ?? 0
    }
}
