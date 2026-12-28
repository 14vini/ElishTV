//
//  EilishTVApp.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI
import UIKit

struct FilmRoute: Identifiable {
    let slug: String
    var id: String { slug }
}

@main @MainActor
struct EilishTVApp: App {
    @State private var container = AppContainer()
    @State private var selectedTab: AppTab = .home
    @State private var selectedFilm: FilmRoute?
    @State private var showServerSettings = false
    @State private var serverConfigVersion = 0

    init() {
        // Mantém a TabView nativa, mas com a barra inferior opaca (sem o vidro/blur
        // do iOS 26): o efeito liquid glass fica restrito à toolbar do topo.
        let opaqueBackground = UIColor { traits in
            traits.userInterfaceStyle == .dark ? UIColor(hex: 0x10131B) : UIColor(hex: 0xF9F9FF)
        }
        let appearance = UITabBarAppearance()
        appearance.configureWithOpaqueBackground()
        appearance.backgroundColor = opaqueBackground
        UITabBar.appearance().standardAppearance = appearance
        UITabBar.appearance().scrollEdgeAppearance = appearance
        UITabBar.appearance().backgroundColor = opaqueBackground
    }

    var body: some Scene {
        WindowGroup {
            TabView(selection: $selectedTab) {
                NavigationStack {
                    HomeView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) },
                        onOpenEras: { selectedTab = .eras },
                        onOpenSettings: { showServerSettings = true }
                    )
                }
                .tabItem {
                    Label(AppTab.home.title, systemImage: AppTab.home.systemImage)
                }
                .tag(AppTab.home)

                NavigationStack {
                    ErasView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) },
                        onOpenSettings: { showServerSettings = true }
                    )
                }
                .tabItem {
                    Label(AppTab.eras.title, systemImage: AppTab.eras.systemImage)
                }
                .tag(AppTab.eras)

                NavigationStack {
                    ToursView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) },
                        onOpenSettings: { showServerSettings = true }
                    )
                }
                .tabItem {
                    Label(AppTab.tours.title, systemImage: AppTab.tours.systemImage)
                }
                .tag(AppTab.tours)

                NavigationStack {
                    SearchView(
                        container: container,
                        onSelectFilm: { selectedFilm = FilmRoute(slug: $0) },
                        onOpenSettings: { showServerSettings = true }
                    )
                }
                .tabItem {
                    Label(AppTab.search.title, systemImage: AppTab.search.systemImage)
                }
                .tag(AppTab.search)
            }
            .id(serverConfigVersion)
            .tint(Palette.primary)
            .fullScreenCover(item: $selectedFilm) { route in
                FilmDetailView(slug: route.slug, container: container) {
                    selectedFilm = nil
                }
            }
            .sheet(isPresented: $showServerSettings) {
                ServerSettingsView {
                    serverConfigVersion += 1
                }
            }
            .background(Palette.background)
        }
    }
}
