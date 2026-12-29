import CoreHaptics

/// A roll that builds evenly from 30% to full strength.
/// The defaults give the same 24 taps as drum-roll.ahap.
func drumRoll(taps: Int = 24, interval: Double = 0.05) throws -> CHHapticPattern {
    let last = max(taps, 2) - 1
    let events = (0...last).map { tap in
        let progress = Float(tap) / Float(last)
        return CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: 0.3 + 0.7 * progress),
            .init(parameterID: .hapticSharpness, value: 0.6 + 0.1 * progress)
        ], relativeTime: Double(tap) * interval)
    }
    return try CHHapticPattern(events: events, parameters: [])
}
