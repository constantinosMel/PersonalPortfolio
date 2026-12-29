import CoreHaptics

/// One key press per letter, nothing for spaces, and a hard return at the end.
/// Reveal your text at the same speed.
func typing(_ text: String, interval: Double = 0.08) throws -> CHHapticPattern {
    func key(at time: Double, _ intensity: Float, _ sharpness: Float) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: intensity),
            .init(parameterID: .hapticSharpness, value: sharpness)
        ], relativeTime: time)
    }
    var events = text.enumerated().compactMap { index, letter in
        letter.isWhitespace ? nil : key(at: Double(index) * interval,
                                        .random(in: 0.5...0.8),
                                        .random(in: 0.8...1))
    }
    events.append(key(at: Double(text.count) * interval + 0.2, 1, 1))
    return try CHHapticPattern(events: events, parameters: [])
}
