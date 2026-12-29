import CoreHaptics

/// Plays the finisher, and can cut it short if the move is interrupted.
@MainActor
final class ComboFinisher {
    /// When each hit lands, in seconds. Use the same times in your animation.
    static let hits = [0.1, 0.3, 0.5, 1.45]

    private var engine: CHHapticEngine?
    private var player: CHHapticPatternPlayer?

    func start() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let url = Bundle.main.url(forResource: "combo-finisher",
                                        withExtension: "ahap") else { return }
        do {
            let engine = try CHHapticEngine()
            engine.playsHapticsOnly = true
            try engine.start()
            let player = try engine.makePlayer(with: CHHapticPattern(contentsOf: url))
            try player.start(atTime: CHHapticTimeImmediate)
            self.engine = engine
            self.player = player
        } catch {
            print("Couldn't play the finisher: \(error.localizedDescription)")
        }
    }

    /// Call when an enemy breaks the combo, or the scene goes away.
    func cancel() {
        try? player?.stop(atTime: CHHapticTimeImmediate)
        engine?.stop()
        player = nil
        engine = nil
    }
}
