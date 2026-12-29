import SwiftUI

/// Swings left and right three times, once per tap in error.ahap.
struct Shake: GeometryEffect {
    var animatableData: CGFloat

    func effectValue(size: CGSize) -> ProjectionTransform {
        let x = 8 * sin(animatableData * 3 * 2 * .pi)
        return ProjectionTransform(CGAffineTransform(translationX: x, y: 0))
    }
}

struct PasscodeField: View {
    let isCorrect: (String) -> Bool
    @State private var code = ""
    @State private var failures = 0

    var body: some View {
        VStack {
            SecureField("Passcode", text: $code)
                .modifier(Shake(animatableData: CGFloat(failures)))
                .onSubmit(check)
            if failures > 0 { Text("Wrong passcode") }
        }
    }

    private func check() {
        guard !isCorrect(code) else { return }
        HapticPlayer.shared.play("error")
        // Three swings of 0.1 s, like the taps at 0, 0.1 and 0.2 s
        withAnimation(.linear(duration: 0.3)) { failures += 1 }
    }
}
