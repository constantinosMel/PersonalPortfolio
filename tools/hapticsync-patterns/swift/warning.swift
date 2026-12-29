import SwiftUI

struct DeleteButton: View {
    let delete: () -> Void
    @State private var isAsking = false

    var body: some View {
        Button("Delete project", role: .destructive) { isAsking = true }
            .confirmationDialog("Delete this project?",
                                isPresented: $isAsking,
                                titleVisibility: .visible) {
                Button("Delete", role: .destructive, action: delete)
            } message: {
                Text("You can't undo this.")
            }
            .onChange(of: isAsking) { _, isAsking in
                if isAsking { HapticPlayer.shared.play("warning") }
            }
    }
}
