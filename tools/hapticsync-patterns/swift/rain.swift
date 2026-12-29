import CoreHaptics

/// New random drops every time, in the same ranges as rain.ahap.
/// Try 4 drops a second for drizzle and 20 for a downpour.
func rain(seconds: Double = 3, dropsPerSecond: Double = 10) throws -> CHHapticPattern {
    let drops = max(1, Int(seconds * dropsPerSecond))
    let events = (0..<drops).map { _ in
        CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: .random(in: 0.15...0.5)),
            .init(parameterID: .hapticSharpness, value: .random(in: 0.6...1))
        ], relativeTime: .random(in: 0..<seconds))
    }
    return try CHHapticPattern(events: events, parameters: [])
}
