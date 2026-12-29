import CoreHaptics

@MainActor
final class HapticPlayer {
    static let shared = HapticPlayer()

    // Keep the engine: if it's released, the haptic stops.
    private var engine: CHHapticEngine?

    /// Plays an .ahap file from the app bundle.
    func play(_ name: String) {
        guard let url = Bundle.main.url(forResource: name,
                                        withExtension: "ahap") else {
            print("\(name).ahap isn't in the app bundle")
            return
        }
        run { try $0.playPattern(from: url) }
    }

    /// Plays a pattern made in code.
    func play(_ pattern: CHHapticPattern) {
        run { engine in
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: CHHapticTimeImmediate)
        }
    }

    private func run(_ play: (CHHapticEngine) throws -> Void) {
        // iPad, Mac and the Simulator can't play haptics.
        let hardware = CHHapticEngine.capabilitiesForHardware()
        guard hardware.supportsHaptics else { return }
        do {
            let engine = try self.engine ?? CHHapticEngine()
            self.engine = engine
            engine.playsHapticsOnly = true
            engine.isAutoShutdownEnabled = true
            try engine.start() // also restarts it after a reset or shutdown
            try play(engine)
        } catch {
            engine = nil // start fresh next time
            print("Couldn't play the haptic: \(error.localizedDescription)")
        }
    }
}
