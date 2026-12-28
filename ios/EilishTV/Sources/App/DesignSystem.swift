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

/// Gradiente com dither ordenado (matriz de Bayer 4×4) tingido pela cor de acento da era.
/// Produz um stipple real que se dissolve do canto superior-esquerdo para o inferior-direito.
struct EraDitherGradient: View {
    var accent: Color
    var intensity: Double = 0.35
    var cellSize: CGFloat = 3

    private static let bayer: [[Double]] = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5]
    ]

    var body: some View {
        Canvas(opaque: false, rendersAsynchronously: false) { context, size in
            guard size.width > 0, size.height > 0, cellSize > 0, intensity > 0 else { return }
            let cell = cellSize
            let columns = Int(ceil(size.width / cell))
            let rows = Int(ceil(size.height / cell))
            let dotSize = cell * 0.8
            let clampedIntensity = min(max(intensity, 0), 1)
            // Precomputa os tons do stipple para evitar criar uma cor por célula.
            let tones = (0..<4).map { step in
                accent.opacity(clampedIntensity * (0.55 + 0.15 * Double(step)))
            }

            for row in 0..<rows {
                let y = CGFloat(row) * cell
                let vertical = y / size.height
                for column in 0..<columns {
                    let x = CGFloat(column) * cell
                    let horizontal = x / size.width
                    let strength = 1 - (horizontal * 0.55 + vertical * 0.45)
                    let threshold = (Self.bayer[row % 4][column % 4] + 0.5) / 16
                    guard strength > threshold else { continue }
                    let tone = min(3, Int(strength * 4))
                    let dot = CGRect(x: x, y: y, width: dotSize, height: dotSize)
                    context.fill(Path(dot), with: .color(tones[tone]))
                }
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

/// Fundo ambiente da tela inteira: base adaptativa + dois glows radiais + dither da era ativa.
struct EraAmbientBackground: View {
    var eraId: String?
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        let accent = EraTheme.accent(for: eraId)
        let isDark = colorScheme == .dark
        let primaryOpacity = isDark ? 0.28 : 0.20
        let secondaryOpacity = isDark ? 0.16 : 0.10

        ZStack {
            Palette.background

            RadialGradient(
                colors: [accent.opacity(primaryOpacity), accent.opacity(0)],
                center: .top,
                startRadius: 0,
                endRadius: 520
            )
            .ignoresSafeArea()

            RadialGradient(
                colors: [accent.opacity(secondaryOpacity), accent.opacity(0)],
                center: .topTrailing,
                startRadius: 0,
                endRadius: 360
            )
            .ignoresSafeArea()

            EraDitherGradient(accent: accent, intensity: isDark ? 0.22 : 0.16, cellSize: 4)
                .ignoresSafeArea()
        }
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
