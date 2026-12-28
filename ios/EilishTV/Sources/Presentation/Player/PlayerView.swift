//
//  PlayerView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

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

    init(film: Film, initialChapter: Chapter? = nil, onDismiss: @escaping () -> Void) {
        _viewModel = StateObject(
            wrappedValue: PlayerViewModel(film: film, initialChapter: initialChapter)
        )
        self.onDismiss = onDismiss
    }

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                videoStage
                scrubberCard
                chaptersSection
            }
            .padding(.horizontal, Spacing.md)
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
        .scrollEdgeEffectHidden(true, for: .bottom)
        .background(EraAmbientBackground(eraId: viewModel.film.eraId))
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
        .shadow(color: Palette.accent.opacity(0.18), radius: 22, y: 12)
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

#Preview("Player") {
    if let film = PreviewSupport.heroFilm {
        PlayerView(film: film, onDismiss: {})
    }
}
