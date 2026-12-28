//
//  PlayerView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI
import UIKit
import WebKit

struct PlayerRoute: Identifiable {
    let film: Film
    let chapter: Chapter?

    var id: String { "\(film.slug)-\(chapter?.number ?? "film")" }
}

struct PlayerView: View {
    @StateObject private var viewModel: PlayerViewModel
    private let onDismiss: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// Cores fixas dos controles sobre a arte (não mudam com o tema).
    private let onMedia = Color(hex: 0xE0E2ED)
    private let mediaScrim = Color(hex: 0x10131B)

    /// IDs verificados do YouTube por slug. Filmes sem ID usam o player mock.
    private static let youtubeIDs: [String: String] = [
        "birds-of-a-feather": "V9PVRfjEBTI",
        "chihiro": "BY_XwvKogC8",
        "what-was-i-made-for": "cW8VLC9nnTo",
        "bad-guy": "DyDfgMOUjCI",
        "npr-tiny-desk-concert": "fOAIrUZbOwo",
        "vanity-fair-career-timeline": "GZLay3ULIn4",
        "ocean-eyes": "viimfQi_pUw",
        "bury-a-friend": "HUHC9tYz8ik",
        "everything-i-wanted": "EgBJmlPo8Xw",
        "no-time-to-die": "BboMpayJomw",
        "therefore-i-am": "RUQl6YcMalg",
        "your-power": "fzeWc3zh01g",
        "nda": "OORBa32WFcM",
        "happier-than-ever": "5GJWxDKyk3A",
        "lunch": "MB3VkzPdgLA",
        "skinny": "odWXjxtfbcM",
        "snl-bad-guy-2019": "Jn1Uwsg3eRQ",
        "snl-what-was-i-made-for-2023": "9zvnKOf3gf4",
        "what-was-i-made-for-oscars-2024": "1rL1EHELPAk",
        "vanity-fair-same-interview-second-year": "Cm0MGnuRnH0",
        "vanity-fair-same-interview-third-year": "YltHGKX80Y8",
        "vanity-fair-same-interview-fourth-year": "hS2x1zl4rn0",
        "vanity-fair-same-interview-fifth-year": "_wNsZEqpKUA",
        "vanity-fair-same-interview-sixth-year": "55XJ1ObZKaM",
        "vanity-fair-same-interview-eighth-year": "PsHx7bMIFC4",
        "vanity-fair-same-interview-tenth-year": "KYTr1BAa9bU",
        "zane-lowe-hmhas-interview": "R-ZIRAmO60c"
    ]

    private var youtubeID: String? {
        Self.youtubeIDs[viewModel.film.slug]
    }

    init(film: Film, initialChapter: Chapter? = nil, onDismiss: @escaping () -> Void) {
        _viewModel = StateObject(
            wrappedValue: PlayerViewModel(film: film, initialChapter: initialChapter)
        )
        self.onDismiss = onDismiss
    }

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                if let youtubeID {
                    youtubeStage(youtubeID)
                    Text(viewModel.film.title)
                        .font(Typography.titleLarge)
                        .foregroundStyle(Palette.onSurface)
                        .lineLimit(2)
                    youtubeButton(
                        "Abrir no YouTube",
                        systemImage: "arrow.up.right.square",
                        url: URL(string: "https://www.youtube.com/watch?v=\(youtubeID)")
                    )
                } else {
                    videoStage
                    youtubeButton(
                        "Procurar no YouTube",
                        systemImage: "magnifyingglass",
                        url: youtubeSearchURL
                    )
                    scrubberCard
                }
                chaptersSection
            }
            .padding(.horizontal, Spacing.md)
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(Palette.background)
        .safeAreaInset(edge: .top, spacing: 0) { header }
    }

    private var header: some View {
        HStack(spacing: Spacing.xs) {
            Button(action: onDismiss) {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "chevron.left")
                    Text("Done")
                }
                .font(Typography.labelLarge)
                .foregroundStyle(Palette.primary)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Done")

            Spacer(minLength: Spacing.xs)

            Text("DOLBY ATMOS")
                .font(Typography.labelSmall)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
                .foregroundStyle(Palette.onSurfaceVariant)

            Spacer(minLength: Spacing.xs)

            HStack(spacing: 0) {
                Button {
                    viewModel.toggleAirPlay()
                } label: {
                    Image(systemName: "airplayvideo")
                        .font(Typography.titleLarge)
                        .foregroundStyle(viewModel.airplayOn ? Palette.accent : Palette.onSurface)
                        .frame(width: 36, height: 36)
                        .background(
                            viewModel.airplayOn ? Palette.accent.opacity(0.18) : Color.clear,
                            in: Circle()
                        )
                        .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("AirPlay")
                .accessibilityAddTraits(viewModel.airplayOn ? .isSelected : [])

                Button {
                    viewModel.toggleSubtitles()
                } label: {
                    Image(systemName: viewModel.subtitlesOn ? "captions.bubble.fill" : "captions.bubble")
                        .font(Typography.titleLarge)
                        .foregroundStyle(viewModel.subtitlesOn ? Palette.accent : Palette.onSurface)
                        .frame(width: 36, height: 36)
                        .background(
                            viewModel.subtitlesOn ? Palette.accent.opacity(0.18) : Color.clear,
                            in: Circle()
                        )
                        .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(viewModel.subtitlesOn ? "Disable subtitles" : "Enable subtitles")
                .accessibilityAddTraits(viewModel.subtitlesOn ? .isSelected : [])
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
        .liquidGlassToolbar()
    }

    private var videoStage: some View {
        ZStack {
            RemoteImage(url: viewModel.film.iconURL)
                .aspectRatio(16 / 9, contentMode: .fill)

            Color.black.opacity(0.32)

            HStack(spacing: Spacing.lg) {
                transportButton(
                    systemName: "gobackward.10",
                    label: "Rewind 10 seconds",
                    size: 44
                ) {
                    viewModel.seek(by: -10)
                }

                transportButton(
                    systemName: viewModel.isPlaying ? "pause.fill" : "play.fill",
                    label: viewModel.isPlaying ? "Pause" : "Play",
                    size: 56,
                    prominent: true
                ) {
                    viewModel.togglePlayPause()
                }

                transportButton(
                    systemName: "goforward.10",
                    label: "Forward 10 seconds",
                    size: 44
                ) {
                    viewModel.seek(by: 10)
                }
            }
        }
        .aspectRatio(16 / 9, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: CornerRadius.md))
        .overlay(
            RoundedRectangle(cornerRadius: CornerRadius.md)
                .stroke(Palette.outlineVariant.opacity(0.3), lineWidth: 1)
        )
    }

    private func youtubeStage(_ id: String) -> some View {
        YouTubeEmbedView(videoID: id)
            .aspectRatio(16 / 9, contentMode: .fit)
            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.md))
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.md)
                    .stroke(Palette.outlineVariant.opacity(0.3), lineWidth: 1)
            )
    }

    private var youtubeSearchURL: URL? {
        var components = URLComponents(string: "https://www.youtube.com/results")
        components?.queryItems = [
            URLQueryItem(name: "search_query", value: "\(viewModel.film.title) Billie Eilish")
        ]
        return components?.url
    }

    @ViewBuilder
    private func youtubeButton(_ title: String, systemImage: String, url: URL?) -> some View {
        if let url {
            Button {
                UIApplication.shared.open(url)
            } label: {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: systemImage)
                    Text(title)
                        .font(Typography.labelLarge)
                }
                .foregroundStyle(Palette.onSurface)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(Palette.surfaceContainerHigh, in: Capsule())
                .overlay(
                    Capsule()
                        .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                )
            }
            .buttonStyle(.plain)
            .accessibilityLabel(title)
        }
    }

    private func transportButton(
        systemName: String,
        label: String,
        size: CGFloat,
        prominent: Bool = false,
        action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            Image(systemName: systemName)
                .font(.system(size: prominent ? 22 : 17, weight: .semibold))
                .foregroundStyle(onMedia)
                .frame(width: size, height: size)
                .background(mediaScrim.opacity(0.55), in: Circle())
                .overlay(
                    Circle()
                        .stroke(Color.white.opacity(prominent ? 0.35 : 0.2), lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }

    private var scrubberCard: some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            HStack(alignment: .center, spacing: Spacing.sm) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(viewModel.film.title)
                        .font(Typography.titleLarge)
                        .foregroundStyle(Palette.onSurface)
                        .lineLimit(2)
                    Text(viewModel.currentChapterLabel)
                        .font(Typography.labelMedium)
                        .foregroundStyle(Palette.primary)
                        .monospacedDigit()
                }
                Spacer(minLength: Spacing.sm)
                Image(systemName: "waveform")
                    .font(Typography.titleLarge)
                    .foregroundStyle(Palette.accent)
                    .accessibilityHidden(true)
            }

            HStack(spacing: Spacing.sm) {
                Text(viewModel.currentTimeText)
                    .font(Typography.labelSmall)
                    .foregroundStyle(Palette.onSurface)
                    .monospacedDigit()

                GeometryReader { bar in
                    ZStack(alignment: .leading) {
                        Capsule()
                            .fill(Palette.outlineVariant.opacity(0.35))
                        Capsule()
                            .fill(Palette.accent)
                            .frame(width: bar.size.width * viewModel.progress)
                    }
                }
                .frame(height: 6)
                .accessibilityElement()
                .accessibilityLabel("Playback progress")
                .accessibilityValue("\(Int(viewModel.progress * 100)) percent")

                Text(viewModel.totalTimeText)
                    .font(Typography.labelSmall)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .monospacedDigit()
            }
            .padding(.top, Spacing.xs)
        }
        .padding(Spacing.md)
        .background(
            RoundedRectangle(cornerRadius: CornerRadius.md)
                .fill(Palette.surfaceContainerLow)
        )
        .overlay(
            RoundedRectangle(cornerRadius: CornerRadius.md)
                .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
        )
    }

    private var chaptersSection: some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            HStack {
                Text("Live Chapters")
                    .font(Typography.titleLarge)
                    .foregroundStyle(Palette.onSurface)
                Spacer(minLength: Spacing.sm)
                Text("\(viewModel.chapters.count) \(viewModel.chapters.count == 1 ? "CHAPTER" : "CHAPTERS")")
                    .font(Typography.labelSmall)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .monospacedDigit()
            }

            if viewModel.chapters.isEmpty {
                Text("No live chapters available for this film.")
                    .font(Typography.bodyMedium)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .padding(.vertical, Spacing.md)
            } else {
                VStack(spacing: Spacing.sm) {
                    ForEach(Array(viewModel.chapters.enumerated()), id: \.element.id) { index, chapter in
                        chapterRow(chapter: chapter, index: index)
                    }
                }
            }
        }
    }

    private func chapterRow(chapter: Chapter, index: Int) -> some View {
        let isActive = index == viewModel.activeChapterIndex
        return Button {
            withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.2)) {
                viewModel.selectChapter(at: index)
            }
        } label: {
            HStack(spacing: Spacing.md) {
                VStack(alignment: .leading, spacing: Spacing.xs) {
                    Text("\(chapter.number) · \(chapter.time)")
                        .font(Typography.labelSmall)
                        .foregroundStyle(
                            isActive ? Palette.inverseOnSurface.opacity(0.8) : Palette.primary
                        )
                        .monospacedDigit()
                    Text(chapter.title)
                        .font(Typography.titleMedium)
                        .foregroundStyle(isActive ? Palette.inverseOnSurface : Palette.onSurface)
                        .multilineTextAlignment(.leading)
                }
                Spacer(minLength: Spacing.sm)
                Image(systemName: isActive ? "waveform" : "play.circle")
                    .font(Typography.titleLarge)
                    .foregroundStyle(
                        isActive ? Palette.inverseOnSurface : Palette.onSurfaceVariant
                    )
            }
            .padding(Spacing.md)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: CornerRadius.md)
                    .fill(isActive ? Palette.inverseSurface : Palette.surfaceContainerLow)
            )
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.md)
                    .stroke(
                        isActive ? Color.clear : Palette.outlineVariant.opacity(0.25),
                        lineWidth: 1
                    )
            )
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(chapter.number) \(chapter.title), \(chapter.time)")
        .accessibilityAddTraits(isActive ? .isSelected : [])
    }
}

/// Player do YouTube via página web do próprio backend (`<web>/embed/<id>`), que fornece o Referer https exigido pelo IFrame.
private struct YouTubeEmbedView: UIViewRepresentable {
    let videoID: String

    private static var webBaseURL: URL {
        var base = APIConfiguration.baseURL.absoluteString
        if base.hasSuffix("/api") {
            base.removeLast(4)
        }
        return URL(string: base) ?? APIConfiguration.baseURL
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.isScrollEnabled = false
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        let url = Self.webBaseURL
            .appendingPathComponent("embed")
            .appendingPathComponent(videoID)
        guard webView.url != url else { return }
        webView.load(URLRequest(url: url))
    }
}

#Preview("Player") {
    if let film = PreviewSupport.heroFilm {
        PlayerView(film: film, onDismiss: {})
    }
}
