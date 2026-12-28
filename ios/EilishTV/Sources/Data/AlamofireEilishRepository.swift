//
//  AlamofireEilishRepository.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import Alamofire
import Foundation

enum RepositoryError: LocalizedError, Sendable {
    case offline
    case notFound
    case server(statusCode: Int)
    case decoding

    var errorDescription: String? {
        switch self {
        case .offline:
            "Não foi possível conectar a \(APIConfiguration.baseURL.absoluteString). Verifique a rede e a URL do servidor."
        case .notFound:
            "O conteúdo solicitado não foi encontrado."
        case .server(let statusCode):
            "O servidor retornou o erro \(statusCode). Tente novamente em instantes."
        case .decoding:
            "Não foi possível interpretar a resposta do servidor."
        }
    }
}

final class AlamofireEilishRepository: EilishRepositoryProtocol, @unchecked Sendable {
    private let baseURL: URL
    private let session: Session

    init(baseURL: URL = APIConfiguration.baseURL, session: Session = .default) {
        self.baseURL = baseURL
        self.session = session
    }

    func fetchFilms(era: String?, type: String?, category: String?, query: String?) async throws -> [Film] {
        let parameters = queryParameters([
            "era": era, "type": type, "category": category, "q": query
        ])
        let response = try decode(
            FilmsResponse.self,
            from: try await fetchData(for: "films", parameters: parameters)
        )
        return response.films.map { $0.toDomain() }
    }

    func fetchFilm(slug: String) async throws -> Film {
        do {
            let response = try decode(
                FilmDetailResponse.self,
                from: try await fetchData(for: "films/\(encodedPathComponent(slug))")
            )
            return response.toDomain()
        } catch RepositoryError.notFound {
            throw DomainError.notFound(slug)
        }
    }

    func fetchEras() async throws -> [Era] {
        try await fetchErasResponse().eras.map { $0.toDomain() }
    }

    func fetchCategories() async throws -> [BrowseCategory] {
        try await fetchErasResponse().categories.map { $0.toDomain() }
    }

    func search(query: String, category: String?) async throws -> [Film] {
        let parameters = queryParameters(["q": query, "category": category])
        let response = try decode(
            SearchResponse.self,
            from: try await fetchData(for: "search", parameters: parameters)
        )
        return response.results.map { $0.toDomain() }
    }

    private func fetchErasResponse() async throws -> ErasResponse {
        try decode(ErasResponse.self, from: try await fetchData(for: "eras"))
    }

    private func fetchData(for path: String, parameters: Parameters = [:]) async throws -> Data {
        let url = baseURL.appendingPathComponent(path)
        do {
            return try await session.request(
                url,
                method: .get,
                parameters: parameters,
                encoding: URLEncoding.queryString
            )
            .validate()
            .serializingData()
            .value
        } catch let error as AFError {
            if case .responseValidationFailed(.unacceptableStatusCode(let statusCode)) = error {
                throw statusCode == 404
                    ? RepositoryError.notFound
                    : RepositoryError.server(statusCode: statusCode)
            }
            throw RepositoryError.offline
        } catch {
            throw RepositoryError.offline
        }
    }

    private func decode<T: Decodable>(_ type: T.Type, from data: Data) throws -> T {
        do {
            return try JSONDecoder().decode(type, from: data)
        } catch {
            throw RepositoryError.decoding
        }
    }

    private func queryParameters(_ values: [String: String?]) -> Parameters {
        values.reduce(into: Parameters()) { result, entry in
            guard let value = entry.value?.trimmingCharacters(in: .whitespacesAndNewlines),
                  !value.isEmpty else { return }
            result[entry.key] = value
        }
    }

    private func encodedPathComponent(_ value: String) -> String {
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: "-_.~"))
        return value.addingPercentEncoding(withAllowedCharacters: allowed) ?? value
    }
}
