//
//  FilmDetailView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct FilmDetailView: View {
    @StateObject private var viewModel: FilmDetailViewModel
    private let onDismiss: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(slug: String, container: AppContainer, onDismiss: @escaping () -> Void) {
        _viewModel = StateObject(wrappedValue: FilmDetailViewModel(slug: slug, container: container))
        self.onDismiss = onDismiss
    }

    var body: some View {
        VStack(spacing: 0) {
            topBar

            switch viewModel.state {
            case .idle, .loading:
                ProgressView()
                    .tint(Palette.primary)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            case .failed(let message):
                ErrorStateView(message: message, retry: viewModel.retry)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            case .loaded(let film):
                ScrollView {
                    VStack(alignment: .leading, spacing: Spacing.section) {
                        heroSection(film)
                        if !film.chapters.isEmpty {
                            chaptersSection(film.chapters)
                        }
                        if !film.cast.isEmpty {
                            castSection(film.cast)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, Spacing.md)
                    .padding(.top, Spacing.md)
                    .padding(.bottom, Spacing.xl)
                }
            }
        }
        .background(Palette.background.ignoresSafeArea())
        .task { await viewModel.load() }
        .overlay(alignment: .bottom) { toastOverlay }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: viewModel.toastMessage)
    }

    private var topBar: some View {
        HStack(spacing: Spacing.sm) {
            Button { onDismiss() } label: {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "chevron.left")
                        .font(Typography.titleLarge)
                    Text("Home")
                        .font(Typography.labelLarge)
                }
                .foregroundStyle(Palette.primary)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Home")

            Spacer(minLength: 0)

            Text(viewModel.film?.type ?? "")
                .font(Typography.titleMedium)
                .foregroundStyle(Palette.onSurface)
                .lineLimit(1)

            Spacer(minLength: 0)

            ShareLink(
                item: viewModel.film?.title ?? Brand.storeName,
                subject: Text(viewModel.film?.title ?? Brand.storeName),
                message: Text("Watch \(viewModel.film?.title ?? Brand.storeName) on \(Brand.storeName)")
            ) {
                Image(systemName: "square.and.arrow.up")
                    .font(Typography.titleMedium)
                    .foregroundStyle(Palette.onSurface)
                    .frame(width: 36, height: 36)
                    .background(Palette.surfaceContainerHigh, in: Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Share film")
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, Spacing.sm)
        .background(Palette.background.opacity(0.85))
        .overlay(alignment: .bottom) {
            Rectangle()
                .fill(Palette.outlineVariant.opacity(0.2))
                .frame(height: 1)
        }
    }

    private func heroSection(_ film: Film) -> some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            GeometryReader { proxy in
                let width = proxy.size.width
                ZStack(alignment: .bottomLeading) {
                    RemoteImage(url: film.iconURL, contentMode: .fill)
                        .frame(width: width, height: 320)

                LinearGradient(
                    colors: [
                        Palette.background.opacity(0.05),
                        Palette.background.opacity(0.5),
                        Palette.background.opacity(0.98)
                    ],
                    startPoint: .top,
                    endPoint: .bottom
                )

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text(film.title)
                        .font(Typography.displayLarge)
                        .foregroundStyle(Palette.onSurface)
                        .fixedSize(horizontal: false, vertical: true)
                    Text("\(film.type) · \(String(film.year)) · \(film.duration)")
                        .font(Typography.labelMedium)
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .monospacedDigit()
                }
                .frame(width: width - Spacing.md * 2, alignment: .leading)
                .padding(Spacing.md)
                }
                .frame(width: width, height: 320)
                .clipShape(RoundedRectangle(cornerRadius: CornerRadius.lg))
                .overlay(
                    RoundedRectangle(cornerRadius: CornerRadius.lg)
                        .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
                )
            }
            .frame(height: 320)

            if !film.formats.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: Spacing.sm) {
                        ForEach(film.formats, id: \.self) { format in
                            BadgeView(format)
                        }
                    }
                }
            }

            Text(film.description)
                .font(Typography.bodyMedium)
                .foregroundStyle(Palette.onSurfaceVariant)

            actionButtons
        }
    }

    private var actionButtons: some View {
        HStack(spacing: Spacing.sm) {
            Button { viewModel.playFilm() } label: {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "play.fill")
                    Text("Play Film")
                }
                .font(Typography.labelLarge)
                .foregroundStyle(Palette.inverseOnSurface)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .background(Palette.inverseSurface, in: Capsule())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Play Film")

            Button { viewModel.playTrailer() } label: {
                Text("Trailer")
                    .font(Typography.labelLarge)
                    .foregroundStyle(Palette.onSurface)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, 14)
                    .background(Palette.surfaceContainerHigh, in: Capsule())
                    .overlay(
                        Capsule()
                            .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                    )
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Trailer")

            Button { viewModel.toggleUpNext() } label: {
                Image(systemName: viewModel.isInUpNext ? "check" : "plus")
                    .font(Typography.titleLarge)
                    .foregroundStyle(Palette.onSurface)
                    .frame(width: 44, height: 44)
                    .background(Palette.surfaceContainerHigh, in: Circle())
                    .overlay(
                        Circle()
                            .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                    )
            }
            .buttonStyle(.plain)
            .accessibilityLabel(viewModel.isInUpNext ? "Added to Up Next" : "Add to Up Next")
            .accessibilityHint(
                viewModel.isInUpNext ? "Remove this film from Up Next" : "Add this film to Up Next"
            )
        }
    }

    private func chaptersSection(_ chapters: [Chapter]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Setlist Chapters")

            ForEach(chapters) { chapter in
                Button { viewModel.playChapter(chapter) } label: {
                    HStack(spacing: Spacing.md) {
                        VStack(alignment: .leading, spacing: Spacing.xs) {
                            Text("\(chapter.number) · \(chapter.time)")
                                .font(Typography.labelSmall)
                                .foregroundStyle(Palette.primary)
                                .monospacedDigit()
                            Text(chapter.title)
                                .font(Typography.titleMedium)
                                .foregroundStyle(Palette.onSurface)
                            Text(chapter.description)
                                .font(Typography.bodyMedium)
                                .foregroundStyle(Palette.onSurfaceVariant)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        Spacer(minLength: 0)
                        Image(systemName: "play.circle")
                            .font(.title2)
                            .foregroundStyle(Palette.onSurfaceVariant)
                    }
                    .padding(Spacing.md)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(
                        RoundedRectangle(cornerRadius: CornerRadius.md)
                            .fill(Palette.surfaceContainerLow)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: CornerRadius.md)
                            .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
                    )
                }
                .buttonStyle(.plain)
                .accessibilityLabel("\(chapter.number) \(chapter.title), \(chapter.time)")
            }
        }
    }

    private func castSection(_ cast: [Credit]) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            SectionHeader(title: "Cast & Crew")

            ForEach(cast) { credit in
                HStack(alignment: .firstTextBaseline, spacing: Spacing.sm) {
                    Text(credit.name)
                        .font(Typography.titleMedium)
                        .foregroundStyle(Palette.onSurface)
                    Spacer(minLength: Spacing.sm)
                    Text(credit.role)
                        .font(Typography.bodyMedium)
                        .foregroundStyle(Palette.onSurfaceVariant)
                        .multilineTextAlignment(.trailing)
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
        }
    }

    private var toastOverlay: some View {
        Group {
            if let message = viewModel.toastMessage {
                Text(message)
                    .font(Typography.labelMedium)
                    .foregroundStyle(Palette.onSurface)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, Spacing.sm)
                    .background(Palette.surfaceContainerHighest, in: Capsule())
                    .overlay(
                        Capsule()
                            .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
                    )
                    .padding(.bottom, Spacing.section)
                    .transition(.opacity)
            }
        }
    }
}

#Preview("Film Detail") {
    FilmDetailView(
        slug: PreviewSupport.heroSlug,
        container: PreviewSupport.container,
        onDismiss: {}
    )
    .preferredColorScheme(.dark)
}
