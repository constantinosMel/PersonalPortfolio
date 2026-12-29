import CoreHaptics

/// A burst for any fire rate. The defaults match machine-gun.ahap:
/// 10 shots, 0.08 s apart, each a little weaker than the one before.
func burst(shots: Int = 10, roundsPerMinute: Double = 750) throws -> CHHapticPattern {
    let shots = max(shots, 1)
    let events = (0..<shots).map { shot in
        let progress = shots > 1 ? Float(shot) / Float(shots - 1) : 0
        return CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: 1 - 0.1 * progress),
            .init(parameterID: .hapticSharpness, value: 0.8 - 0.1 * progress)
        ], relativeTime: Double(shot) * 60 / roundsPerMinute)
    }
    return try CHHapticPattern(events: events, parameters: [])
}
