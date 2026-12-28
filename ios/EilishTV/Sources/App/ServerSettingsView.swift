//
//  ServerSettingsView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct ServerSettingsView: View {
    @State private var url: String
    @State private var testResult: String?
    @State private var isTesting = false
    private let onSave: () -> Void
    @Environment(\.dismiss) private var dismiss

    init(onSave: @escaping () -> Void) {
        _url = State(initialValue: APIConfiguration.configuredBaseURL)
        self.onSave = onSave
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("http://192.168.x.x:3000/api", text: $url)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .keyboardType(.URL)

                    Button {
                        Task { await testConnection() }
                    } label: {
                        HStack {
                            Text("Testar conexão")
                            Spacer()
                            if isTesting {
                                ProgressView()
                            }
                        }
                    }
                    .disabled(isTesting || url.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)

                    if let testResult {
                        Text(testResult)
                            .font(Typography.labelMedium)
                            .foregroundStyle(testResult.hasPrefix("OK") ? Palette.primary : .red)
                    }
                } header: {
                    Text("API Base URL")
                } footer: {
                    Text("No iPhone, use o IP do Mac na mesma Wi-Fi (padrão atual: \(APIConfiguration.deviceFallbackBaseURL)). Se o IP mudar, edite aqui e toque em Save.")
                }

                Section {
                    Button("Restaurar padrão") {
                        APIConfiguration.setOverride(nil)
                        onSave()
                        dismiss()
                    }
                    .foregroundStyle(Palette.primary)
                }
            }
            .navigationTitle("Server")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        APIConfiguration.setOverride(url)
                        onSave()
                        dismiss()
                    }
                    .disabled(url.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Palette.background)
            .preferredColorScheme(.dark)
        }
    }

    private func testConnection() async {
        let sanitized = url.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        guard let endpoint = URL(string: sanitized + "/films") else {
            testResult = "URL inválida"
            return
        }
        isTesting = true
        defer { isTesting = false }
        do {
            let (_, response) = try await URLSession.shared.data(from: endpoint)
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            testResult = status == 200 ? "OK · servidor respondeu 200" : "Erro HTTP \(status)"
        } catch {
            testResult = "Falha: \(error.localizedDescription)"
        }
    }
}

#Preview("Server Settings") {
    ServerSettingsView(onSave: {})
}
