import CoreHaptics

/// One tap per star earned. Three stars play the same taps as level-complete.ahap.
func levelComplete(stars: Int) throws -> CHHapticPattern {
    let taps: [(time: Double, intensity: Float, sharpness: Float)] = [
        (0.00, 0.27, 0.22),
        (0.12, 0.43, 0.44),
        (0.25, 0.66, 0.69)
    ]
    let events = taps.prefix(min(max(stars, 1), 3)).map { tap in
        CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: tap.intensity),
            .init(parameterID: .hapticSharpness, value: tap.sharpness)
        ], relativeTime: tap.time)
    }
    return try CHHapticPattern(events: events, parameters: [])
}
