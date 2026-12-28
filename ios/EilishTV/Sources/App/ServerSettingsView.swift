//
//  ServerSettingsView.swift
//  EilishTV
//
//  Created by Kaua Souza
//

import SwiftUI

struct ServerSettingsView: View {
    @State private var url: String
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
                } header: {
                    Text("API Base URL")
                } footer: {
                    Text("No iPhone, use o IP do Mac na mesma rede (ex.: http://192.168.18.185:3000/api). No simulador, localhost funciona.")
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
}

#Preview("Server Settings") {
    ServerSettingsView(onSave: {})
}
