import AVFoundation
import Foundation
#if canImport(UIKit)
import UIKit
#endif

/// Native iOS Audio + Haptics manager:
///  - Plays THE OWNER's bundled 6.42s `owner-recording.wav` natively via AVAudioPlayer
///    with live playback progress & real-time metering bars.
///  - Synthesizes crisp zero-latency game SFX via AVAudioEngine (PCM tones/sweeps)
///  - Streams the original Heroic Gold title soundtrack — a synthesized 4-bar orchestral-gold loop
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
        try? session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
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
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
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

    /// Turbo whoosh for the V12 nitro flame — square riser + low cone-roar stack.
    public func playNitro() {
        playToneSweep(startHz: 160, endHz: 690, duration: 0.34, gain: 0.46, waveform: 1)
        playToneSweep(startHz: 82, endHz: 196, duration: 0.30, gain: 0.34)
        hapticMedium()
    }

    /// Low ignition rumble when the supercar rouses.
    public func playEngineIgnite() {
        playToneSweep(startHz: 52, endHz: 158, duration: 0.28, gain: 0.50, waveform: 1)
        hapticHeavy()
    }

    /// Bright two-tone gate chime for Clearing a race checkpoint.
    public func playCheckpoint() {
        playToneSweep(startHz: 784, endHz: 1175, duration: 0.15, gain: 0.36, waveform: 2)
        hapticSuccess()
    }

    public func playOwnerAppear() {
        playToneSweep(startHz: 261, endHz: 523, duration: 0.55, gain: 0.45, waveform: 2)
        hapticMedium()
    }

    public func playOwnerVanish() {
        playToneSweep(startHz: 880, endHz: 220, duration: 0.50, gain: 0.40)
        hapticSuccess()
    }


    // MARK: - Heroic Gold Theme (original title soundtrack via AVAudioEngine)

    private var themeNode: AVAudioPlayerNode?
    @Published public var themePlaying: Bool = false

    /// Plays the original sweeping "Heroic Gold" title theme, synthesized live on-device.
    /// Runs on its own player node so SFX stay crisp on top of the score.
    public func playHeroicGoldTheme() {
        guard soundEnabled else { return }
        stopHeroicGoldTheme()
        if themeNode == nil {
            guard let format = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: 1) else { return }
            let node = AVAudioPlayerNode()
            engine.attach(node)
            engine.connect(node, to: engine.mainMixerNode, format: format)
            themeNode = node
        }
        guard let node = themeNode else { return }
        if !engine.isRunning {
            try? engine.start()
        }
        let buffer = makeHeroicGoldBuffer()
        if !node.isPlaying { node.play() }
        node.scheduleBuffer(buffer, at: nil, options: .loops, completionHandler: nil)
        themePlaying = true
    }

    public func stopHeroicGoldTheme() {
        themeNode?.stop()
        themePlaying = false
    }

    // MARK: - Bundled CC0 OpenGameArt Score (see CREDITS.md)

    private var bundledThemePlayer: AVAudioPlayer?

    /// Loops a bundled CC0 track from the app bundle (falls back to the Heroic Gold synth if missing).
    public func playBundledTheme(file: String, ext: String) {
        stopBundledTheme()
        guard let url = Bundle.main.url(forResource: file, withExtension: ext) else {
            playHeroicGoldTheme()
            return
        }
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif
        do {
            let player = try AVAudioPlayer(contentsOf: url)
            player.numberOfLoops = -1
            player.volume = 0.55
            player.prepareToPlay()
            player.play()
            bundledThemePlayer = player
            themePlaying = true
        } catch {
            playHeroicGoldTheme()
        }
    }

    public func stopBundledTheme() {
        bundledThemePlayer?.stop()
        bundledThemePlayer = nil
        stopHeroicGoldTheme()
        #if os(iOS)
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif
    }

    private func heroicMidiToFreq(_ midi: Double) -> Double {
        440.0 * pow(2.0, (midi - 69.0) / 12.0)
    }

    /// Renders a 4-bar original orchestral-gold loop (D - G - Bm - A, 96 BPM).
    private func makeHeroicGoldBuffer() -> AVAudioPCMBuffer {
        let bpm = 96.0
        let secPerStep = 60.0 / bpm / 4.0 // 16th notes
        let totalSeconds = 10.0 // 4 bars of 2.5s
        let format = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: 1)!
        let frameCount = AVAudioFrameCount(totalSeconds * sampleRate)
        let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frameCount)!
        buffer.frameLength = frameCount
        let ch = buffer.floatChannelData![0]
        memset(ch, 0, Int(frameCount) * MemoryLayout<Float>.size)

        func tone(midi: Double, start: Double, duration: Double, wave: Int, gain: Float, sweepTo: Double? = nil) {
            let f0 = heroicMidiToFreq(midi)
            let startIdx = Int(start * sampleRate)
            let endIdx = min(Int((start + duration) * sampleRate), Int(frameCount))
            var phase = 0.0
            for i in max(0, startIdx)..<endIdx {
                let t = Double(i - startIdx) / sampleRate
                let env = Float(min(1.0, t * 36.0) * pow(max(0.0, 1.0 - t / duration), 1.22))
                let f = sweepTo.map { f0 + ($0 - f0) * (t / duration) } ?? f0
                phase += 2.0 * Double.pi * f / sampleRate
                let raw: Double
                switch wave {
                case 1: raw = (phase.truncatingRemainder(dividingBy: 2.0 * .pi) < .pi) ? 0.55 : -0.55
                case 2: raw = 2.0 * abs(2.0 * ((phase / (2.0 * .pi)) - floor((phase / (2.0 * .pi)) + 0.5))) - 1.0
                default: raw = sin(phase)
                }
                ch[i] += Float(raw) * env * gain
            }
        }

        func drum(start: Double, kind: Int) {
            let startIdx = Int(start * sampleRate)
            switch kind {
            case 0: // kick
                var phase = 0.0
                for i in startIdx..<min(startIdx + Int(0.17 * sampleRate), Int(frameCount)) {
                    let t = Double(i - startIdx) / sampleRate
                    let f = 112.0 + (40.0 - 112.0) * (t / 0.17)
                    phase += 2.0 * Double.pi * f / sampleRate
                    let env = Float(exp(-t * 26.0))
                    ch[i] += Float(sin(phase)) * env * 0.85
                }
            case 1: // snare (noise burst + body tone)
                var seed: UInt64 = UInt64(startIdx) &* 2654435761 &+ 1013904223
                for i in startIdx..<min(startIdx + Int(0.13 * sampleRate), Int(frameCount)) {
                    let t = Double(i - startIdx) / sampleRate
                    seed ^= seed << 13; seed ^= seed >> 7; seed ^= seed << 17
                    let noise = Float((seed % 100000) & 1) * 2.0 - 1.0
                    let env = Float(exp(-t * 34.0))
                    ch[i] += noise * env * 0.30
                }
                tone(midi: 57, start: start, duration: 0.09, wave: 0, gain: 0.22)
            default: // hat
                var seed: UInt64 = UInt64(startIdx) &* 1103515245 &+ 12345
                for i in startIdx..<min(startIdx + Int(0.038 * sampleRate), Int(frameCount)) {
                    let t = Double(i - startIdx) / sampleRate
                    seed ^= seed << 13; seed ^= seed >> 7; seed ^= seed << 17
                    let noise = Float((seed % 100000) & 1) * 2.0 - 1.0
                    let env = Float(exp(-t * 120.0))
                    ch[i] += noise * env * 0.11
                }
            }
        }

        let barChords: [[Double]] = [[50, 54, 57], [55, 59, 62], [59, 62, 66], [57, 61, 64]]
        let barRoots: [Double] = [38, 43, 47, 45]
        let bassOffsets = [0, 3, 6, 8, 11, 14]
        let secPerBar = 16.0 * secPerStep

        for bar in 0..<4 {
            let barStart = Double(bar) * secPerBar
            // Lush pad (triangle stack + octave shimmer)
            for (idx, m) in barChords[bar].enumerated() {
                tone(midi: m, start: barStart, duration: secPerBar * 0.92, wave: 2, gain: 0.16 - Float(idx) * 0.03)
                tone(midi: m + 12, start: barStart, duration: secPerBar * 0.88, wave: 2, gain: 0.07)
            }
            // Syncopated bass pulse
            for (i, off) in bassOffsets.enumerated() {
                let lift: Double = i == 3 ? 12.0 : (i == bassOffsets.count - 1 ? 7.0 : 0.0)
                tone(midi: barRoots[bar] + lift, start: barStart + Double(off) * secPerStep, duration: 0.34, wave: 0, gain: 0.42)
            }
        }

        // Heroic lead motif (original phrase)
        let lead: [(Int, Double)] = [
            (2, 74), (6, 78), (8, 81), (12, 78), (14, 76),
            (18, 79), (22, 83), (24, 81), (27, 79), (30, 74),
            (34, 74), (38, 81), (40, 83), (44, 81), (46, 79),
            (48, 83), (50, 81), (53, 78), (55, 76), (58, 74),
        ]
        for (step, midi) in lead {
            tone(midi: midi, start: Double(step) * secPerStep, duration: 0.46, wave: 1, gain: 0.16)
        }

        // Drums: kick on halves, snare backbeat, hats on eighths
        for s in stride(from: 0, to: 64, by: 8) { drum(start: Double(s) * secPerStep, kind: 0) }
        for s in stride(from: 4, to: 64, by: 8) { drum(start: Double(s) * secPerStep, kind: 1) }
        for s in stride(from: 0, to: 64, by: 2) { drum(start: Double(s) * secPerStep, kind: 2) }

        // Gentle loop seam fades
        let fadeIn = Int(0.06 * sampleRate)
        let fadeOut = Int(0.5 * sampleRate)
        for i in 0..<fadeIn { ch[i] *= Float(i) / Float(fadeIn) }
        for i in 0..<fadeOut {
            let idx = Int(frameCount) - 1 - i
            if idx >= 0 { ch[idx] *= Float(i) / Float(fadeOut) }
        }
        return buffer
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
