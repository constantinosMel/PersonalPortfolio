import CoreHaptics

/// Climbs from weak and dull to strong and sharp in even steps.
/// The defaults give the same eight taps as power-up.ahap.
func powerUp(steps: Int = 8, duration: Double = 0.525) throws -> CHHapticPattern {
    let last = max(steps, 2) - 1
    let events = (0...last).map { step in
        let progress = Float(step) / Float(last)
        return CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: 0.3 + 0.7 * progress),
            .init(parameterID: .hapticSharpness, value: 0.2 + 0.8 * progress)
        ], relativeTime: duration * Double(progress))
    }
    return try CHHapticPattern(events: events, parameters: [])
}
