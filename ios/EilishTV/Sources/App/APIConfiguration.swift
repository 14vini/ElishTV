//
//  APIConfiguration.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

enum APIConfiguration {
    static let defaultBaseURL = "http://localhost:3000/api"

    /// Valor efetivo usado pelo repositório (build setting `API_BASE_URL` injetado no Info.plist).
    static var configuredBaseURL: String {
        let raw = Bundle.main.object(forInfoDictionaryKey: "API_BASE_URL") as? String
        let trimmed = raw?.trimmingCharacters(in: .whitespacesAndNewlines)
        return (trimmed?.isEmpty == false ? trimmed : defaultBaseURL) ?? defaultBaseURL
    }

    static var baseURL: URL {
        let sanitized = configuredBaseURL.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return URL(string: sanitized) ?? URL(fileURLWithPath: "/")
    }
}
