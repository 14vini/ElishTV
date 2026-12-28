//
//  AppChrome.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

enum AppTab: Hashable, CaseIterable {
    case home
    case eras
    case tours
    case search

    var title: String {
        switch self {
        case .home: "Home"
        case .eras: "Eras"
        case .tours: "Tours"
        case .search: "Search"
        }
    }

    var systemImage: String {
        switch self {
        case .home: "house"
        case .eras: "sparkles"
        case .tours: "sportscourt"
        case .search: "magnifyingglass"
        }
    }
}

/// Sticky header compartilhado pelas abas do app, no estilo Stitch.
struct AppTopBar: View {
    private let onSurprise: (() -> Void)?
    private let onOpenSettings: (() -> Void)?

    init(onSurprise: (() -> Void)? = nil, onOpenSettings: (() -> Void)? = nil) {
        self.onSurprise = onSurprise
        self.onOpenSettings = onOpenSettings
    }

    var body: some View {
        HStack(spacing: Spacing.sm) {
            HStack(spacing: Spacing.xs) {
                Image(systemName: "tv.fill")
                    .font(.title3)
                Text(Brand.storeName)
                    .font(Typography.headline)
                    .tracking(-0.3)
            }
            .foregroundStyle(Palette.onSurface)
            .accessibilityElement(children: .combine)
            .accessibilityLabel(Brand.storeName)

            Spacer(minLength: Spacing.sm)

            if let onSurprise {
                Button(action: onSurprise) {
                    HStack(spacing: Spacing.xs) {
                        Image(systemName: "shuffle")
                            .font(Typography.bodyMedium)
                        Text("Surprise")
                            .font(Typography.labelMedium)
                    }
                    .padding(.horizontal, Spacing.sm)
                    .padding(.vertical, 6)
                    .background(Palette.surfaceContainerHigh)
                    .clipShape(Capsule())
                    .overlay(
                        Capsule()
                            .stroke(Palette.outlineVariant.opacity(0.3), lineWidth: 1)
                    )
                }
                .buttonStyle(.plain)
                .foregroundStyle(Palette.onSurface)
                .accessibilityLabel("Surprise Me")
            }

            if let onOpenSettings {
                Button(action: onOpenSettings) {
                    Text(Brand.initials)
                        .font(Typography.labelMedium)
                        .foregroundStyle(Palette.onPrimary)
                        .frame(width: 32, height: 32)
                        .background(Palette.primary)
                        .clipShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Server settings")
            } else {
                Text(Brand.initials)
                    .font(Typography.labelMedium)
                    .foregroundStyle(Palette.onPrimary)
                    .frame(width: 32, height: 32)
                    .background(Palette.primary)
                    .clipShape(Circle())
                    .accessibilityLabel("Account profile")
            }
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, Spacing.sm)
        .background(Palette.surface.opacity(0.85))
        .background(.ultraThinMaterial)
        .overlay(alignment: .bottom) {
            Rectangle()
                .fill(Palette.outlineVariant.opacity(0.2))
                .frame(height: 0.5)
        }
    }
}

#Preview("App Top Bar") {
    AppTopBar(onSurprise: {}, onOpenSettings: {})
        .background(Palette.background)
        .preferredColorScheme(.dark)
}
