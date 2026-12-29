import SwiftUI

struct SaveButton: View {
    let save: () async throws -> Void
    @State private var status = "Save"

    var body: some View {
        Button(status) {
            Task {
                do {
                    try await save()
                    status = "Saved"
                    HapticPlayer.shared.play("success")
                } catch {
                    status = "Couldn't save. Try again"
                    HapticPlayer.shared.play("error")
                }
            }
        }
    }
}
