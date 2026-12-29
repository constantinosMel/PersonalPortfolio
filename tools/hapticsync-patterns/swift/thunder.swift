import CoreHaptics

/// Near lightning cracks first. Far lightning only rumbles, and rolls in slowly.
/// `distance`: 0 is overhead, 1 is on the horizon.
func thunder(distance: Float) throws -> CHHapticPattern {
    let distance = min(max(distance, 0), 1)
    var events = [
        CHHapticEvent(eventType: .hapticContinuous, parameters: [
            .init(parameterID: .hapticIntensity, value: 0.9 - 0.5 * distance),
            .init(parameterID: .hapticSharpness, value: 0.05)
        ], relativeTime: 0.05, duration: 2)
    ]
    if distance < 0.5 {
        events.append(CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: 1 - distance),
            .init(parameterID: .hapticSharpness, value: 0.6)
        ], relativeTime: 0))
    }
    let peak = Double(distance) // seconds until the rumble is strongest
    let roll = CHHapticParameterCurve(
        parameterID: .hapticIntensityControl,
        controlPoints: [.init(relativeTime: 0, value: distance < 0.5 ? 1 : 0.2),
                        .init(relativeTime: 0.05 + peak, value: 1),
                        .init(relativeTime: 2.05, value: 0)],
        relativeTime: 0)
    return try CHHapticPattern(events: events, parameterCurves: [roll])
}
