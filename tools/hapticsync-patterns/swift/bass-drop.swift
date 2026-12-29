import CoreHaptics

/// Builds for as long as your music does, then drops.
func bassDrop(buildUp: Double = 0.8, tail: Double = 1.2) throws -> CHHapticPattern {
    func hum(at time: Double, for length: Double, _ intensity: Float, _ sharpness: Float) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticContinuous, parameters: [
            .init(parameterID: .hapticIntensity, value: intensity),
            .init(parameterID: .hapticSharpness, value: sharpness)
        ], relativeTime: time, duration: length)
    }
    let hit = CHHapticEvent(eventType: .hapticTransient, parameters: [
        .init(parameterID: .hapticIntensity, value: 1),
        .init(parameterID: .hapticSharpness, value: 0.1)
    ], relativeTime: buildUp)

    func ramp(from start: Float, to end: Float, at time: Double, over length: Double) -> CHHapticParameterCurve {
        CHHapticParameterCurve(
            parameterID: .hapticIntensityControl,
            controlPoints: [.init(relativeTime: 0, value: start),
                            .init(relativeTime: length, value: end)],
            relativeTime: time)
    }
    return try CHHapticPattern(
        events: [hum(at: 0, for: buildUp, 0.4, 0.1), hit, hum(at: buildUp, for: tail, 1, 0)],
        parameterCurves: [ramp(from: 0, to: 1, at: 0, over: buildUp),
                          ramp(from: 1, to: 0, at: buildUp, over: tail)])
}
