import CoreHaptics

/// One coin is two notes, like coin.ahap. Each coin after it in a streak
/// adds a note, up to six.
func coinPickup(streak: Int) throws -> CHHapticPattern {
    let notes = min(max(streak, 1), 5) + 1
    let events = (0..<notes).map { note in
        let progress = Float(note) / Float(notes - 1)
        return CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: 0.6 + 0.3 * progress),
            .init(parameterID: .hapticSharpness, value: 1)
        ], relativeTime: Double(note) * 0.07)
    }
    return try CHHapticPattern(events: events, parameters: [])
}
