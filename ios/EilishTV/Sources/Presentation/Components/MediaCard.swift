//
//  MediaCard.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct MediaCard: View {
    private let film: Film
    private let rank: Int?
    private let meta: String?
    private let showProgress: Bool

    init(film: Film, rank: Int? = nil, meta: String? = nil, showProgress: Bool = false) {
        self.film = film
        self.rank = rank
        self.meta = meta
        self.showProgress = showProgress
    }

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            ZStack {
                RemoteImage(url: film.iconURL)

                if rank != nil {
                    LinearGradient(
                        colors: [Palette.surface.opacity(0.85), Palette.surface.opacity(0)],
                        startPoint: .bottom,
                        endPoint: .top
                    )
                    .allowsHitTesting(false)

                    Text(String(rank ?? 0))
                        .font(Typography.displayMedium)
                        .monospacedDigit()
                        .foregroundStyle(Palette.onSurface)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
                        .padding(.leading, Spacing.sm)
                        .padding(.bottom, showProgress ? 10 : Spacing.xs)
                }

                if showProgress {
                    GeometryReader { proxy in
                        ZStack(alignment: .leading) {
                            Capsule()
                                .fill(Palette.surfaceContainerHighest.opacity(0.8))
                            Capsule()
                                .fill(Palette.accent)
                                .frame(width: proxy.size.width * progressFraction)
                        }
                        .frame(height: 4)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
                }
            }
            .aspectRatio(16 / 9, contentMode: .fit)
            .frame(maxWidth: .infinity)
            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.md))
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.md)
                    .stroke(Palette.outlineVariant.opacity(0.25), lineWidth: 1)
            )

            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(film.title)
                    .font(Typography.titleMedium)
                    .foregroundStyle(Palette.onSurface)
                    .lineLimit(2)
                    .fixedSize(horizontal: false, vertical: true)

                Text(resolvedMeta)
                    .font(Typography.labelMedium)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .lineLimit(1)
            }
        }
    }

    private var progressFraction: CGFloat {
        min(max(CGFloat(film.progress ?? 0), 0), 1)
    }

    private var resolvedMeta: String {
        if let meta {
            return meta
        }
        if showProgress, let remaining = film.remaining {
            return "\(film.type) · \(remaining)"
        }
        return "\(film.type) · \(film.year)"
    }
}

#Preview("Media Card") {
    Group {
        if let film = PreviewSupport.heroFilm {
            MediaCard(film: film, rank: 1)
        }
    }
    .padding()
    .frame(width: 260)
    .background(Palette.background)
    .preferredColorScheme(.dark)
}
