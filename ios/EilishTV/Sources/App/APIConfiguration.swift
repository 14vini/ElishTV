//
//  APIConfiguration.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Foundation

enum APIConfiguration {
    static let defaultBaseURL = "http://localhost:3000/api"

    static let baseURL: URL = {
        let raw = Bundle.main.object(forInfoDictionaryKey: "API_BASE_URL") as? String
        let trimmed = raw?.trimmingCharacters(in: .whitespacesAndNewlines)
        let value = trimmed?.isEmpty == false ? trimmed : defaultBaseURL
        let sanitized = (value ?? defaultBaseURL).trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return URL(string: sanitized) ?? URL(fileURLWithPath: "/")
    }()
}
