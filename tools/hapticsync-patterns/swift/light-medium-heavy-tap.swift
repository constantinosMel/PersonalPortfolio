import CoreHaptics

/// A tap for any force: 0 is Light Tap and 1 is Heavy Tap.
func impactTap(force: Float) throws -> CHHapticPattern {
    let force = min(max(force, 0), 1)
    let tap = CHHapticEvent(eventType: .hapticTransient, parameters: [
        .init(parameterID: .hapticIntensity, value: 0.4 + 0.6 * force),
        .init(parameterID: .hapticSharpness, value: 0.5 - 0.2 * force)
    ], relativeTime: 0)
    return try CHHapticPattern(events: [tap], parameters: [])
}
