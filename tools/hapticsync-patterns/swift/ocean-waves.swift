import CoreHaptics

/// One slow swell that rises and falls, for a breathing exercise.
func breath(rise: Double = 4, fall: Double = 6) throws -> CHHapticPattern {
    let swell = CHHapticEvent(eventType: .hapticContinuous, parameters: [
        .init(parameterID: .hapticIntensity, value: 0.6),
        .init(parameterID: .hapticSharpness, value: 0.1)
    ], relativeTime: 0, duration: rise + fall) // 30 seconds at most
    let shape = CHHapticParameterCurve(
        parameterID: .hapticIntensityControl,
        controlPoints: [.init(relativeTime: 0, value: 0),
                        .init(relativeTime: rise, value: 1),
                        .init(relativeTime: rise + fall, value: 0)],
        relativeTime: 0)
    return try CHHapticPattern(events: [swell], parameterCurves: [shape])
}
