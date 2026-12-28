//
//  APIConfiguration.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

enum APIConfiguration {
    static let defaultBaseURL = "http://localhost:3000/api"
    /// Fallback para device físico: IP LAN do Mac no momento do build (editável no app).
    static let deviceFallbackBaseURL = "http://192.168.0.104:3000/api"
    private static let overrideKey = "API_BASE_URL_OVERRIDE"

    /// URL configurada no dispositivo tem precedência sobre o build setting `API_BASE_URL`.
    static var configuredBaseURL: String {
        let override = UserDefaults.standard.string(forKey: overrideKey)?
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if let override, !override.isEmpty {
            return override
        }
        let raw = Bundle.main.object(forInfoDictionaryKey: "API_BASE_URL") as? String
        let trimmed = raw?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        #if targetEnvironment(simulator)
        return trimmed.isEmpty ? defaultBaseURL : trimmed
        #else
        // No iPhone, "localhost" aponta para o próprio aparelho: usa o IP LAN do Mac.
        let isLoopback = trimmed.isEmpty
            || trimmed.contains("localhost")
            || trimmed.contains("127.0.0.1")
        return isLoopback ? deviceFallbackBaseURL : trimmed
        #endif
    }

    static var baseURL: URL {
        let sanitized = configuredBaseURL.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return URL(string: sanitized) ?? URL(fileURLWithPath: "/")
    }

    static func setOverride(_ value: String?) {
        let trimmed = value?.trimmingCharacters(in: .whitespacesAndNewlines)
        if let trimmed, !trimmed.isEmpty {
            UserDefaults.standard.set(trimmed, forKey: overrideKey)
        } else {
            UserDefaults.standard.removeObject(forKey: overrideKey)
        }
    }

    static var usesOverride: Bool {
        UserDefaults.standard.string(forKey: overrideKey)?.isEmpty == false
    }
}
