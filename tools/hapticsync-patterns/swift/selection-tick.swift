import CoreHaptics

/// Keeps one player ready, so a tick starts with as little delay as possible.
@MainActor
final class SelectionTicker {
    private var engine: CHHapticEngine?
    private var player: CHHapticPatternPlayer?
    private var lastStep: Int?

    /// Call when the drag begins.
    func begin(at step: Int) {
        lastStep = step
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let url = Bundle.main.url(forResource: "selection-tick",
                                        withExtension: "ahap") else { return }
        do {
            let engine = try CHHapticEngine()
            engine.playsHapticsOnly = true
            try engine.start()
            player = try engine.makePlayer(with: CHHapticPattern(contentsOf: url))
            self.engine = engine
        } catch {
            print("No ticks this time: \(error.localizedDescription)")
        }
    }

    /// Call on every drag update. It ticks only when the step changes.
    func move(to step: Int) {
        guard step != lastStep else { return }
        lastStep = step
        try? player?.start(atTime: CHHapticTimeImmediate)
    }

    /// Call when the drag ends.
    func end() {
        engine?.stop()
        engine = nil
        player = nil
    }
}
