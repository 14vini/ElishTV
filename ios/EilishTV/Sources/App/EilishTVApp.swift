//
//  EilishTVApp.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct FilmRoute: Identifiable {
    let slug: String
    var id: String { slug }
}

@main @MainActor
struct EilishTVApp: App {
    @StateObject private var container = AppContainer()
    @State private var selectedTab: AppTab = .home
    @State private var selectedFilm: FilmRoute?

    var body: some Scene {
        WindowGroup {
            TabView(selection: $selectedTab) {
                NavigationStack {
                    HomeView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) },
                        onOpenEras: { selectedTab = .eras }
                    )
                }
                .tabItem {
                    Label(AppTab.home.title, systemImage: AppTab.home.systemImage)
                }
                .tag(AppTab.home)

                NavigationStack {
                    ErasView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) }
                    )
                }
                .tabItem {
                    Label(AppTab.eras.title, systemImage: AppTab.eras.systemImage)
                }
                .tag(AppTab.eras)

                NavigationStack {
                    ToursView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) }
                    )
                }
                .tabItem {
                    Label(AppTab.tours.title, systemImage: AppTab.tours.systemImage)
                }
                .tag(AppTab.tours)

                NavigationStack {
                    SearchView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) }
                    )
                }
                .tabItem {
                    Label(AppTab.search.title, systemImage: AppTab.search.systemImage)
                }
                .tag(AppTab.search)
            }
            .tint(Palette.primary)
            .fullScreenCover(item: $selectedFilm) { route in
                FilmDetailView(slug: route.slug, container: container) {
                    selectedFilm = nil
                }
            }
            .background(Palette.background)
            .preferredColorScheme(.dark)
        }
    }
}
