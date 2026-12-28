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
    @ViewBuilder var content: Content
    var scrollProgress: (CGFloat) -> Void
    var onScrollPhaseChange: (ScrollPhase) -> Void = { _ in }

    @State private var progress: CGFloat = 0
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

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
                                .backgroundExtensionEffect()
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
