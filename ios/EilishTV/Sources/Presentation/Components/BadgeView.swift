//
//  BadgeView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct BadgeView: View {
    private let text: String

    init(_ text: String) {
        self.text = text
    }

    var body: some View {
        Text(text)
            .font(Typography.labelSmall)
            .foregroundStyle(Palette.onSurface)
            .textCase(.uppercase)
            .padding(.horizontal, Spacing.sm)
            .padding(.vertical, Spacing.xs)
            .background(Palette.surfaceContainerHigh.opacity(0.9))
            .clipShape(RoundedRectangle(cornerRadius: CornerRadius.sm))
            .overlay(
                RoundedRectangle(cornerRadius: CornerRadius.sm)
                    .stroke(Palette.outlineVariant.opacity(0.4), lineWidth: 1)
            )
    }
}

#Preview("Badge") {
    BadgeView("NEW CONCERT FILM")
        .padding()
        .background(Palette.background)
        .preferredColorScheme(.dark)
}
