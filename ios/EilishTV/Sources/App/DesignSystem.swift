//
//  DesignSystem.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

enum DesignSystem {
    enum Brand {
        static let storeName = "eilish tv+"
        static let tagline = "Complete Visual Archive (2017–2026)"
        static let initials = "BE"
    }
}

typealias Brand = DesignSystem.Brand

enum Palette {
    static let background = Color(hex: 0x10131B)
    static let surface = Color(hex: 0x10131B)
    static let surfaceLowest = Color(hex: 0x0B0E15)
    static let surfaceContainerLow = Color(hex: 0x181C23)
    static let surfaceContainer = Color(hex: 0x1C2027)
    static let surfaceContainerHigh = Color(hex: 0x262A32)
    static let surfaceContainerHighest = Color(hex: 0x31353D)
    static let onSurface = Color(hex: 0xE0E2ED)
    static let onSurfaceVariant = Color(hex: 0xC0C6D6)
    static let outline = Color(hex: 0x8B91A0)
    static let outlineVariant = Color(hex: 0x414754)
    static let primary = Color(hex: 0xAAC7FF)
    static let onPrimary = Color(hex: 0x003064)
    static let primaryContainer = Color(hex: 0x3E90FF)
    static let inverseSurface = Color(hex: 0xE0E2ED)
    static let inverseOnSurface = Color(hex: 0x2D3038)
    static let accent = Color(hex: 0x0A84FF)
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
