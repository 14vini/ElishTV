//
//  AppleTVCarousel.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

/// Carrossel hero inspirado no Apple TV: páginas empilhadas com crossfade e parallax lateral.
struct AppleTVCarousel<Content: View>: View {
    var movement: CGFloat = 60
    var slideIDs: [String] = []
    var autoAdvance: Bool = false
    var autoAdvanceInterval: Duration = .seconds(6)
    @ViewBuilder var content: Content
    var scrollProgress: (CGFloat) -> Void
    var onScrollPhaseChange: (ScrollPhase) -> Void = { _ in }

    @State private var progress: CGFloat = 0
    @State private var scrollID: String?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private var autoAdvanceKey: String {
        "\(autoAdvance)-\(reduceMotion)-\(slideIDs.joined(separator: ","))"
    }

    var body: some View {
        GeometryReader { geometry in
            let size = geometry.size
            let drift = reduceMotion ? 0 : movement

            ScrollView(.horizontal) {
                    LazyHStack(spacing: 0) {
                        Group(subviews: content) { collection in
                            ForEach(collection) { subview in
                                let index = collection.firstIndex(where: { $0.id == subview.id }) ?? 0
                                let isLast = index == collection.count - 1
                                let fade = isLast ? 0 : max(min(progress - CGFloat(index), 1), 0)

                                subview
                                    .frame(width: size.width, height: size.height)
                                    .clipped()
                                    .safeAreaPadding(.horizontal, drift + 10)
                                    .mask {
                                        Rectangle()
                                            .ignoresSafeArea()
                                    }
                                    .frame(width: size.width, height: size.height)
                                    .compositingGroup()
                                    .opacity(1 - fade)
                                    .visualEffect { [drift] view, proxy in
                                        let minX = proxy.frame(in: .scrollView(axis: .horizontal)).minX
                                        let movementProgress = max(min(minX / size.width, 1), -1)
                                        return view
                                            .offset(x: -minX)
                                            .offset(x: drift * movementProgress)
                                    }
                                    .zIndex(Double(-index))
                            }
                        }
                    }
                    .scrollTargetLayout()
                }
                .scrollTargetBehavior(.paging)
                .scrollIndicators(.hidden)
                .onScrollPhaseChange { _, newPhase in
                    onScrollPhaseChange(newPhase)
                }
                .onScrollGeometryChange(for: CGFloat.self) {
                    $0.contentOffset.x + $0.contentInsets.leading
                } action: { _, newValue in
                    progress = max(newValue / size.width, 0)
                    scrollProgress(progress)
                }
                .scrollPosition(id: $scrollID)
                .task(id: autoAdvanceKey) {
                    await runAutoAdvance()
                }
        }
    }

    private func runAutoAdvance() async {
        guard autoAdvance, !reduceMotion, slideIDs.count > 1 else { return }

        while !Task.isCancelled {
            do {
                try await Task.sleep(for: autoAdvanceInterval)
            } catch {
                break
            }
            if Task.isCancelled { break }

            let current = min(max(Int(progress.rounded()), 0), slideIDs.count - 1)
            let next = (current + 1) % slideIDs.count
            withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.6)) {
                scrollID = slideIDs[next]
            }
        }
    }
}

#Preview("Apple TV Carousel") {
    AppleTVCarousel {
        ForEach(PreviewSupport.heroFilms) { film in
            ZStack(alignment: .bottomLeading) {
                RemoteImage(url: film.iconURL)
                Text(film.title)
                    .font(Typography.displayLarge)
                    .foregroundStyle(Palette.onSurface)
                    .padding(Spacing.lg)
            }
        }
    } scrollProgress: { _ in }
        .frame(height: 420)
        .background(Palette.background)
        .preferredColorScheme(.dark)
}
