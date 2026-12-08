import AVFoundation
import Foundation
#if canImport(UIKit)
import UIKit
#endif

/// Native iOS Audio + Haptics manager:
///  - Plays THE OWNER's bundled 6.42s `owner-recording.wav` natively via AVAudioPlayer
///    with live playback progress & real-time metering bars.
///  - Synthesizes crisp zero-latency game SFX via AVAudioEngine (PCM tones/sweeps)
///    including Anika's "AKSHAJ!!" alert siren, fake-death oof, revive chime, and Owner chords.
///  - Drives crisp iPhone tactile haptics via UIImpactFeedbackGenerator / UINotificationFeedbackGenerator.
@MainActor
public final class SoundManager: NSObject, ObservableObject {
    public static let shared = SoundManager()

    @Published public var ownerIsPlaying: Bool = false
    @Published public var ownerProgress: Double = 0
    @Published public var ownerDuration: Double = 6.42
    @Published public var ownerMeterLevel: Float = 0

    public var soundEnabled: Bool = true
    public var hapticsEnabled: Bool = true

    private var ownerPlayer: AVAudioPlayer?
    private var meterTimer: Timer?
    private var onOwnerFinished: (() -> Void)?

    private let engine = AVAudioEngine()
    private let playerNode = AVAudioPlayerNode()
    private var engineReady = false
    private let sampleRate: Double = 44_100

    private override init() {
        super.init()
        configureSession()
        setupSynthEngine()
    }

    private func configureSession() {
        #if os(iOS)
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.ambient, mode: .default, options: [.mixWithOthers])
        try? session.setActive(true)
        #endif
    }

    private func setupSynthEngine() {
        guard let format = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: 1) else { return }
        engine.attach(playerNode)
        engine.connect(playerNode, to: engine.mainMixerNode, format: format)
        engine.mainMixerNode.outputVolume = 0.28
        do {
            try engine.start()
            engineReady = true
        } catch {
            engineReady = false
        }
    }

    // MARK: - THE OWNER Bundled Voice Recording (`owner-recording.wav`)

    public func playOwnerRecording(onComplete: @escaping () -> Void) {
        stopOwnerRecording()
        onOwnerFinished = onComplete

        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif

        guard let url = Bundle.main.url(forResource: "owner-recording", withExtension: "wav") else {
            // Fallback simulated timer if previewing outside app bundle
            ownerIsPlaying = true
            ownerDuration = 6.42
            ownerProgress = 0
            let started = Date()
            meterTimer = Timer.scheduledTimer(withTimeInterval: 0.05, repeats: true) { [weak self] t in
                Task { @MainActor in
                    guard let self else { t.invalidate(); return }
                    let el = Date().timeIntervalSince(started)
                    self.ownerProgress = min(1.0, el / 6.42)
                    self.ownerMeterLevel = Float(0.35 + abs(sin(el * 11.0)) * 0.55)
                    if el >= 6.42 {
                        self.stopOwnerRecording()
                        onComplete()
                    }
                }
            }
            return
        }

        do {
            let player = try AVAudioPlayer(contentsOf: url)
            player.delegate = self
            player.isMeteringEnabled = true
            player.volume = 1.0
            player.prepareToPlay()
            ownerDuration = max(0.5, player.duration)
            ownerProgress = 0
            ownerIsPlaying = player.play()
            ownerPlayer = player

            meterTimer = Timer.scheduledTimer(withTimeInterval: 0.04, repeats: true) { [weak self] _ in
                Task { @MainActor in
                    guard let self, let p = self.ownerPlayer, p.isPlaying else { return }
                    p.updateMeters()
                    let db = p.averagePower(forChannel: 0)
                    let norm = max(0.08, min(1.0, (db + 48.0) / 48.0))
                    self.ownerMeterLevel = norm
                    self.ownerProgress = min(1.0, p.currentTime / max(0.1, p.duration))
                }
            }
        } catch {
            ownerIsPlaying = false
            onComplete()
        }
    }

    public func stopOwnerRecording() {
        meterTimer?.invalidate()
        meterTimer = nil
        ownerPlayer?.stop()
        ownerPlayer = nil
        ownerIsPlaying = false
        ownerMeterLevel = 0
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default, options: [.mixWithOthers])
        #endif
    }

    // MARK: - Procedural Synth SFX (Zero-latency PCM)

    private func playToneSweep(startHz: Double, endHz: Double, duration: Double, gain: Float = 0.45, waveform: Int = 0) {
        guard soundEnabled else { return }
        if !engineReady { setupSynthEngine() }
        guard engineReady,
              let format = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: 1) else { return }

        let frameCount = AVAudioFrameCount(max(64, Int(duration * sampleRate)))
        guard let buf = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frameCount) else { return }
        buf.frameLength = frameCount
        guard let ch = buf.floatChannelData?[0] else { return }

        var phase = 0.0
        for i in 0..<Int(frameCount) {
            let t = Double(i) / Double(frameCount)
            let freq = startHz + (endHz - startHz) * t
            phase += 2.0 * Double.pi * freq / sampleRate
            let env = Float(sin(min(1.0, t * 14.0) * Double.pi * 0.5) * pow(1.0 - t, 1.35))
            let raw: Double
            switch waveform {
            case 1: raw = (phase.truncatingRemainder(dividingBy: 2.0 * .pi) < .pi) ? 0.6 : -0.6 // square
            case 2: raw = 2.0 * abs(2.0 * ((phase / (2.0 * .pi)) - floor((phase / (2.0 * .pi)) + 0.5))) - 1.0 // triangle
            default: raw = sin(phase)
            }
            ch[i] = Float(raw) * env * gain
        }

        if !playerNode.isPlaying { playerNode.play() }
        playerNode.scheduleBuffer(buf, completionHandler: nil)
    }

    public func playClick() {
        playToneSweep(startHz: 680, endHz: 940, duration: 0.055, gain: 0.25)
        hapticLight()
    }

    public func playCash() {
        playToneSweep(startHz: 980, endHz: 1480, duration: 0.14, gain: 0.35, waveform: 2)
        hapticSuccess()
    }

    public func playHit(superEffective: Bool = false) {
        if superEffective {
            playToneSweep(startHz: 320, endHz: 95, duration: 0.24, gain: 0.55, waveform: 1)
            hapticHeavy()
        } else {
            playToneSweep(startHz: 220, endHz: 110, duration: 0.14, gain: 0.42, waveform: 2)
            hapticMedium()
        }
    }

    public func playHeal() {
        playToneSweep(startHz: 523, endHz: 1046, duration: 0.28, gain: 0.34)
        hapticSuccess()
    }

    public func playJackpot() {
        playToneSweep(startHz: 587, endHz: 1174, duration: 0.32, gain: 0.44, waveform: 2)
        hapticSuccess()
    }

    public func playAnikaScream() {
        playToneSweep(startHz: 620, endHz: 1290, duration: 0.28, gain: 0.50, waveform: 1)
        hapticWarning()
    }

    public func playAnikaOof() {
        playToneSweep(startHz: 420, endHz: 115, duration: 0.26, gain: 0.48, waveform: 1)
        hapticHeavy()
    }

    public func playAnikaRevive() {
        playToneSweep(startHz: 440, endHz: 990, duration: 0.24, gain: 0.38, waveform: 2)
        hapticLight()
    }

    public func playOwnerAppear() {
        playToneSweep(startHz: 261, endHz: 523, duration: 0.55, gain: 0.45, waveform: 2)
        hapticMedium()
    }

    public func playOwnerVanish() {
        playToneSweep(startHz: 880, endHz: 220, duration: 0.50, gain: 0.40)
        hapticSuccess()
    }

    // MARK: - Tactile iPhone Haptics

    public func hapticLight() {
        #if os(iOS)
        guard hapticsEnabled else { return }
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        #endif
    }

    public func hapticMedium() {
        #if os(iOS)
        guard hapticsEnabled else { return }
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        #endif
    }

    public func hapticHeavy() {
        #if os(iOS)
        guard hapticsEnabled else { return }
        UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
        #endif
    }

    public func hapticSuccess() {
        #if os(iOS)
        guard hapticsEnabled else { return }
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        #endif
    }

    public func hapticWarning() {
        #if os(iOS)
        guard hapticsEnabled else { return }
        UINotificationFeedbackGenerator().notificationOccurred(.warning)
        #endif
    }
}

extension SoundManager: AVAudioPlayerDelegate {
    public nonisolated func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        Task { @MainActor in
            let cb = self.onOwnerFinished
            self.onOwnerFinished = nil
            self.ownerProgress = 1.0
            self.stopOwnerRecording()
            cb?()
        }
    }
}
