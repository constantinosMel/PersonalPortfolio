import CoreHaptics

/// A kick on every beat and a hi-hat halfway to the next.
/// The defaults match four-on-the-floor.ahap: one bar at 120 BPM.
func fourOnTheFloor(bpm: Double = 120, beats: Int = 4) throws -> CHHapticPattern {
    let beat = 60 / bpm
    func hit(at time: Double, _ intensity: Float, _ sharpness: Float) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: intensity),
            .init(parameterID: .hapticSharpness, value: sharpness)
        ], relativeTime: time)
    }
    let events = (0..<beats).flatMap { index in
        let start = Double(index) * beat
        return [hit(at: start, 1, 0.2), hit(at: start + beat / 2, 0.3, 1)]
    }
    return try CHHapticPattern(events: events, parameters: [])
}
