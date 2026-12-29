import CoreHaptics

/// Repeats the vibration until you stop it.
@MainActor
final class RingingHaptic {
    private var engine: CHHapticEngine?
    private var player: CHHapticAdvancedPatternPlayer?

    func start() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let url = Bundle.main.url(forResource: "phone-vibrate",
                                        withExtension: "ahap") else { return }
        do {
            let engine = try CHHapticEngine()
            engine.playsHapticsOnly = true
            try engine.start()
            let player = try engine.makeAdvancedPlayer(with: CHHapticPattern(contentsOf: url))
            // The third buzz ends at 2.0 s. Looping at 2.4 s keeps the 0.4 s gap.
            player.loopEnd = 2.4
            player.loopEnabled = true
            try player.start(atTime: CHHapticTimeImmediate)
            self.engine = engine
            self.player = player
        } catch {
            print("Couldn't start vibrating: \(error.localizedDescription)")
        }
    }

    /// Call when it's answered, declined or off screen.
    func stop() {
        try? player?.stop(atTime: CHHapticTimeImmediate)
        engine?.stop()
        player = nil
        engine = nil
    }
}
