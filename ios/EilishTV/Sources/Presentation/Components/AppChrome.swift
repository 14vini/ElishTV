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

/// Header compartilhado: barra flutuante em liquid glass, estilo Apple Music.
struct AppTopBar: View {
    private let onSurprise: (() -> Void)?
    private let onOpenSettings: (() -> Void)?

    init(onSurprise: (() -> Void)? = nil, onOpenSettings: (() -> Void)? = nil) {
        self.onSurprise = onSurprise
        self.onOpenSettings = onOpenSettings
    }

    var body: some View {
        FloatingTopBar(onSurprise: onSurprise, onOpenSettings: onOpenSettings)
    }
}

/// Toolbar flutuante em liquid glass sobre o conteúdo: logo, ação surpresa e perfil.
struct FloatingTopBar: View {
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
                    .foregroundStyle(Palette.onSurface)
                    .padding(.horizontal, Spacing.sm)
                    .padding(.vertical, 6)
                    .background(Palette.surfaceContainerHigh.opacity(0.45), in: Capsule())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Surprise Me")
            }

            if let onOpenSettings {
                Button(action: onOpenSettings) {
                    profileBadge
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Server settings")
            } else {
                profileBadge
                    .accessibilityLabel("Account profile")
            }
        }
        .liquidGlassToolbar()
    }

    private var profileBadge: some View {
        Text(Brand.initials)
            .font(Typography.labelMedium)
            .foregroundStyle(Palette.onPrimary)
            .frame(width: 32, height: 32)
            .background(Palette.primary)
            .clipShape(Circle())
    }
}

/// Material liquid glass reutilizável pelas barras de todas as telas.
private struct LiquidGlassCapsule: ViewModifier {
    func body(content: Content) -> some View {
        content
            .glassEffect(.regular.interactive(), in: .capsule)
            .overlay(
                Capsule()
                    .strokeBorder(Palette.onSurface.opacity(0.16), lineWidth: 0.8)
            )
    }
}

private struct LiquidGlassToolbar: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(.horizontal, Spacing.sm)
            .padding(.vertical, 6)
            .modifier(LiquidGlassCapsule())
            .padding(.horizontal, Spacing.md)
            .padding(.top, Spacing.xs)
    }
}

extension View {
    func liquidGlassCapsule() -> some View {
        modifier(LiquidGlassCapsule())
    }

    func liquidGlassToolbar() -> some View {
        modifier(LiquidGlassToolbar())
    }
}

#Preview("App Top Bar") {
    AppTopBar(onSurprise: {}, onOpenSettings: {})
        .background(Palette.background)
        .preferredColorScheme(.dark)
}

#Preview("Floating Top Bar") {
    ZStack(alignment: .top) {
        RemoteImage(url: PreviewSupport.heroFilm?.iconURL)
        FloatingTopBar(onSurprise: {}, onOpenSettings: {})
    }
    .frame(height: 260)
    .background(Palette.background)
    .preferredColorScheme(.dark)
}
