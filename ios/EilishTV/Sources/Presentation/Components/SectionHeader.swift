//
//  SectionHeader.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct SectionHeader: View {
    private let title: String
    private let aside: String?
    private let actionTitle: String?
    private let showChevron: Bool
    private let action: (() -> Void)?

    init(
        title: String,
        aside: String? = nil,
        actionTitle: String? = nil,
        showChevron: Bool = false,
        action: (() -> Void)? = nil
    ) {
        self.title = title
        self.aside = aside
        self.actionTitle = actionTitle
        self.showChevron = showChevron
        self.action = action
    }

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: Spacing.sm) {
            Text(title)
                .font(Typography.titleLarge)
                .foregroundStyle(Palette.onSurface)
                .fixedSize(horizontal: false, vertical: true)

            Spacer(minLength: Spacing.sm)

            if let aside {
                Text(aside)
                    .font(Typography.labelMedium)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .lineLimit(1)
            }

            if let actionTitle, let action {
                Button(action: action) {
                    Text(actionTitle)
                        .font(Typography.labelMedium)
                        .foregroundStyle(Palette.primary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(actionTitle)
            }

            if showChevron {
                Button(action: action ?? {}) {
                    Image(systemName: "chevron.right")
                        .font(Typography.labelMedium)
                        .foregroundStyle(Palette.primary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("See All")
            }
        }
    }
}

#Preview("Section Header") {
    SectionHeader(title: "Top 5 on \(Brand.storeName)", aside: "Most Watched")
        .padding()
        .background(Palette.background)
        .preferredColorScheme(.dark)
}
