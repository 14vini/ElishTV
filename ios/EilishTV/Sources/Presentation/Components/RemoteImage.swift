//
//  RemoteImage.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct RemoteImage: View {
    private let url: URL?
    private let contentMode: SwiftUI.ContentMode

    init(url: URL?, contentMode: SwiftUI.ContentMode = .fill) {
        self.url = url
        self.contentMode = contentMode
    }

    var body: some View {
        ZStack {
            Palette.surfaceContainer
            if let url {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .empty:
                        ProgressView()
                            .tint(Palette.outline)
                    case .success(let image):
                        image
                            .resizable()
                            .aspectRatio(contentMode: contentMode)
                    case .failure:
                        fallback
                    @unknown default:
                        fallback
                    }
                }
            } else {
                fallback
            }
        }
        .clipped()
        .accessibilityHidden(true)
    }

    private var fallback: some View {
        Image(systemName: "film.stack")
            .font(.title)
            .foregroundStyle(Palette.outlineVariant)
    }
}

#Preview("Remote Image") {
    RemoteImage(url: PreviewSupport.heroFilm?.iconURL)
        .frame(width: 260, height: 146)
        .clipShape(RoundedRectangle(cornerRadius: CornerRadius.md))
        .padding()
        .background(Palette.background)
        .preferredColorScheme(.dark)
}
