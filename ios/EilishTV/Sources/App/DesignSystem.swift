//
//  DesignSystem.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI
import UIKit

enum DesignSystem {
    enum Brand {
        static let storeName = "eilish tv+"
        static let tagline = "Complete Visual Archive (2017–2026)"
        static let initials = "BE"
    }
}

typealias Brand = DesignSystem.Brand

enum Palette {
    static let background = adaptive(dark: 0x10131B, light: 0xF9F9FF)
    static let surface = adaptive(dark: 0x10131B, light: 0xF9F9FF)
    static let surfaceLowest = adaptive(dark: 0x0B0E15, light: 0xFFFFFF)
    static let surfaceContainerLow = adaptive(dark: 0x181C23, light: 0xF1F3FE)
    static let surfaceContainer = adaptive(dark: 0x1C2027, light: 0xEBEDF8)
    static let surfaceContainerHigh = adaptive(dark: 0x262A32, light: 0xE5E8F2)
    static let surfaceContainerHighest = adaptive(dark: 0x31353D, light: 0xE0E2ED)
    static let onSurface = adaptive(dark: 0xE0E2ED, light: 0x181C23)
    static let onSurfaceVariant = adaptive(dark: 0xC0C6D6, light: 0x414754)
    static let outline = adaptive(dark: 0x8B91A0, light: 0x717786)
    static let outlineVariant = adaptive(dark: 0x414754, light: 0xC0C6D6)
    static let primary = adaptive(dark: 0xAAC7FF, light: 0x005AB3)
    static let onPrimary = adaptive(dark: 0x003064, light: 0xFFFFFF)
    static let primaryContainer = adaptive(dark: 0x3E90FF, light: 0x0073E0)
    static let inverseSurface = adaptive(dark: 0xE0E2ED, light: 0x2D3038)
    static let inverseOnSurface = adaptive(dark: 0x2D3038, light: 0xEEF0FB)
    static let accent = adaptive(dark: 0x0A84FF, light: 0x0A84FF)

    private static func adaptive(dark: UInt32, light: UInt32) -> Color {
        Color(uiColor: UIColor { traits in
            UIColor(hex: traits.userInterfaceStyle == .dark ? dark : light)
        })
    }
}

/// Cores de acento por era, espelhando `src/lib/catalog.ts`.
enum EraTheme {
    static let defaultAccent: UInt32 = 0x0A84FF

    private static let accents: [String: UInt32] = [
        "hit-me-hard-and-soft": 0x0A84FF,
        "happier-than-ever": 0xFFB691,
        "when-we-all-fall-asleep": 0x8B5CF6,
        "dont-smile-at-me": 0x2DD4BF
    ]

    static func accent(for eraId: String?) -> Color {
        Color(hex: eraId.flatMap { accents[$0] } ?? defaultAccent)
    }
}

/// Estilos semânticos: escalam automaticamente com Dynamic Type.
enum Typography {
    static let displayLarge = Font.system(.largeTitle, design: .serif).weight(.regular)
    static let displayMedium = Font.system(.title, design: .serif)
    static let headline = Font.system(.headline, weight: .semibold)
    static let titleLarge = Font.system(.title3, weight: .semibold)
    static let titleMedium = Font.system(.subheadline, weight: .semibold)
    static let bodyMedium = Font.system(.subheadline)
    static let labelLarge = Font.system(.subheadline, weight: .semibold)
    static let labelMedium = Font.system(.caption, weight: .medium)
    static let labelSmall = Font.system(.caption2, weight: .medium)
}

enum Spacing {
    static let xs: CGFloat = 4
    static let sm: CGFloat = 8
    static let md: CGFloat = 16
    static let lg: CGFloat = 24
    static let xl: CGFloat = 32
    static let section: CGFloat = 40
}

enum CornerRadius {
    static let sm: CGFloat = 6
    static let md: CGFloat = 12
    static let lg: CGFloat = 16
    static let xl: CGFloat = 24
}

extension Color {
    init(hex: UInt32) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: 1
        )
    }
}

extension UIColor {
    convenience init(hex: UInt32) {
        self.init(
            red: CGFloat((hex >> 16) & 0xFF) / 255,
            green: CGFloat((hex >> 8) & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255,
            alpha: 1
        )
    }
}
