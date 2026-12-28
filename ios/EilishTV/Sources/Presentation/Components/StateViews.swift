//
//  StateViews.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

enum LoadingState<Value: Equatable>: Equatable {
    case idle
    case loading
    case loaded(Value)
    case failed(String)
}

struct LoadingContentView: View {
    var body: some View {
        VStack(spacing: Spacing.sm) {
            ProgressView()
                .tint(Palette.primary)
            Text("Loading…")
                .font(Typography.labelMedium)
                .foregroundStyle(Palette.onSurfaceVariant)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, Spacing.xl)
    }
}

struct ErrorStateView: View {
    private let message: String
    private let retry: () -> Void

    init(message: String, retry: @escaping () -> Void) {
        self.message = message
        self.retry = retry
    }

    var body: some View {
        VStack(spacing: Spacing.md) {
            Image(systemName: "exclamationmark.triangle")
                .font(.system(size: 32))
                .foregroundStyle(Palette.outline)

            Text(message)
                .font(Typography.bodyMedium)
                .foregroundStyle(Palette.onSurfaceVariant)
                .multilineTextAlignment(.center)

            Button(action: retry) {
                Text("Try Again")
                    .font(Typography.labelLarge)
                    .foregroundStyle(Palette.onPrimary)
                    .padding(.horizontal, Spacing.lg)
                    .padding(.vertical, Spacing.sm)
                    .background(Palette.primary)
                    .clipShape(Capsule())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Try Again")
        }
        .frame(maxWidth: .infinity)
        .padding(Spacing.xl)
    }
}

struct EmptyStateView: View {
    private let title: String
    private let description: String?

    init(title: String, description: String? = nil) {
        self.title = title
        self.description = description
    }

    var body: some View {
        VStack(spacing: Spacing.sm) {
            Image(systemName: "film")
                .font(.system(size: 32))
                .foregroundStyle(Palette.outlineVariant)

            Text(title)
                .font(Typography.titleLarge)
                .foregroundStyle(Palette.onSurface)
                .multilineTextAlignment(.center)

            if let description {
                Text(description)
                    .font(Typography.bodyMedium)
                    .foregroundStyle(Palette.onSurfaceVariant)
                    .multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(Spacing.xl)
    }
}

#Preview("States") {
    VStack(spacing: Spacing.lg) {
        ErrorStateView(message: "Não foi possível conectar ao servidor.", retry: {})
        EmptyStateView(title: "No titles found", description: "Try another title or era.")
        LoadingContentView()
    }
    .padding()
    .background(Palette.background)
    .preferredColorScheme(.dark)
}
