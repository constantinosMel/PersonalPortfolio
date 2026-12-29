import CoreHaptics

/// A blast that is weaker and shorter the farther away it is.
/// `distance`: 0 is right here, 1 is as far as it can be felt.
func explosion(distance: Float) throws -> CHHapticPattern {
    let power = 1 - 0.8 * min(max(distance, 0), 1)
    let length = 1.2 * Double(power)

    let blast = CHHapticEvent(eventType: .hapticTransient, parameters: [
        .init(parameterID: .hapticIntensity, value: power),
        .init(parameterID: .hapticSharpness, value: 0.1)
    ], relativeTime: 0)
    let rumble = CHHapticEvent(eventType: .hapticContinuous, parameters: [
        .init(parameterID: .hapticIntensity, value: power),
        .init(parameterID: .hapticSharpness, value: 0)
    ], relativeTime: 0, duration: length)

    // A curve applies to the whole pattern: full strength at 0, silent at the end
    let fade = CHHapticParameterCurve(
        parameterID: .hapticIntensityControl,
        controlPoints: [.init(relativeTime: 0, value: 1),
                        .init(relativeTime: length, value: 0)],
        relativeTime: 0)
    return try CHHapticPattern(events: [blast, rumble], parameterCurves: [fade])
}
