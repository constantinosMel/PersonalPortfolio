import AVFoundation

final class PhotoCapture: NSObject, AVCapturePhotoCaptureDelegate {
    /// The whole capture has finished, so a vibration can't blur the photo.
    func photoOutput(_ output: AVCapturePhotoOutput,
                     didFinishCaptureFor resolvedSettings: AVCaptureResolvedPhotoSettings,
                     error: Error?) {
        guard error == nil else { return }
        Task { @MainActor in
            HapticPlayer.shared.play("camera-shutter")
        }
    }
}
