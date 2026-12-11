import SwiftUI

// MARK: - 1. Native Tactical Battle Overlay

public struct BattleOverlayView: View {
    @ObservedObject var store: GameStore

    public var body: some View {
        guard let b = store.battle, let s = store.save else { return AnyView(EmptyView()) }
        let pIdx = min(s.activeViceIndex, s.squad.count - 1)
        let pVice = s.squad[pIdx]
        let eVice = b.enemyTeam[b.enemyIndex]
        let pSp = CanonicalData.species(pVice.speciesID)
        let eSp = CanonicalData.species(eVice.speciesID)
        let isAceLocked = (s.activeClass == .ace && s.aceViceID == pVice.id)

        return AnyView(
            ZStack {
                LinearGradient(
                    colors: [Color(hex: 0x160C28, opacity: 0.94), Color(hex: 0x0A0810, opacity: 0.96)],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .ignoresSafeArea()

                VStack(spacing: 10) {
                    // Header
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(b.title.uppercased())
                                .font(.system(size: 11, weight: .black, design: .monospaced))
                                .foregroundColor(.towerGold)
                            Text("Range: \(b.distance.rawValue) · Reward \(PokeCurrency.formatCompact(b.rewardPoke))")
                                .font(.system(size: 10))
                                .foregroundColor(.white.opacity(0.68))
                        }
                        Spacer()
                        if b.finishedWon == nil {
                            Button("Run") { store.fleeBattle() }
                                .font(.system(size: 11, weight: .bold))
                                .padding(.horizontal, 12).padding(.vertical, 6)
                                .background(Color.white.opacity(0.12)).foregroundColor(.white)
                                .clipShape(Capsule())
                        }
                    }

                    // Fighters Row
                    HStack(spacing: 12) {
                        fighterCard(
                            label: isAceLocked ? "YOU · ★ LOCKED-IN (2.25×)" : "YOU",
                            vice: pVice, species: pSp, status: b.playerStatus, accent: .towerCyan
                        )
                        fighterCard(
                            label: "\(b.opponentName.uppercased()) (\(b.enemyIndex + 1)/\(b.enemyTeam.count))",
                            vice: eVice, species: eSp, status: b.enemyStatus, accent: .towerPink
                        )
                    }

                    // Distance Selector (Synergizes with Weapon Range!)
                    HStack(spacing: 8) {
                        Text("DISTANCE:")
                            .font(.system(size: 9, weight: .black, design: .monospaced))
                            .foregroundColor(.white.opacity(0.6))
                        ForEach(BattleDistance.allCases) { d in
                            Button(d.rawValue) { store.setBattleDistance(d) }
                                .font(.system(size: 10, weight: .black))
                                .padding(.horizontal, 10).padding(.vertical, 4)
                                .background(b.distance == d ? Color.towerGold : Color.white.opacity(0.1))
                                .foregroundColor(b.distance == d ? .black : .white)
                                .clipShape(Capsule())
                        }
                        Spacer()
                        if let wid = s.equippedWeapon, let wep = CanonicalData.weapon(wid) {
                            let mult = BattleEngine.distanceWeaponMultiplier(distance: b.distance, weaponID: wid)
                            Text("\(wep.name) \(String(format: "%.2f×", mult))")
                                .font(.system(size: 9, weight: .bold, design: .monospaced))
                                .foregroundColor(mult > 1.05 ? .towerEmerald : .white.opacity(0.6))
                        }
                    }

                    // Battle Log
                    ScrollView {
                        VStack(alignment: .leading, spacing: 3) {
                            ForEach(Array(b.log.suffix(4).enumerated()), id: \.offset) { _, line in
                                Text(line)
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundColor(.white.opacity(0.9))
                                    .frame(maxWidth: .infinity, alignment: .leading)
                            }
                        }
                        .padding(10)
                    }
                    .frame(maxHeight: 82)
                    .background(Color.black.opacity(0.5))
                    .clipShape(RoundedRectangle(cornerRadius: 12))

                    if let won = b.finishedWon {
                        GlassCard(borderColor: won ? .towerGold : .red) {
                            VStack(spacing: 8) {
                                Text(won ? "👑 VICTORY!" : "💔 DEFEAT")
                                    .font(.system(size: 22, weight: .black, design: .serif))
                                    .foregroundColor(won ? .towerGold : .pink)
                                Text(won ? b.winQuote : b.loseQuote)
                                    .font(.system(size: 12))
                                    .foregroundColor(.white.opacity(0.85))
                                    .multilineTextAlignment(.center)
                                Button("Return to City of Gold") { store.closeFinishedBattle() }
                                    .buttonStyle(GoldGradientButtonStyle())
                            }
                            .padding(14)
                            .frame(maxWidth: .infinity)
                        }
                    } else {
                        // 4 Move Buttons with live Type Effectiveness badges!
                        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                            ForEach(pSp.moves) { mv in
                                let eff = mv.power > 0 ? PokemonTypeChart.multiplier(attack: mv.type, against: eSp.types) : 1.0
                                Button {
                                    store.performBattleMove(mv)
                                } label: {
                                    VStack(alignment: .leading, spacing: 3) {
                                        HStack {
                                            Text(mv.name)
                                                .font(.system(size: 12, weight: .black))
                                                .foregroundColor(.white)
                                                .lineLimit(1)
                                            Spacer()
                                            TypePill(type: mv.type)
                                        }
                                        HStack {
                                            Text(mv.power > 0 ? "PWR \(mv.power)" : "HEAL \(Int(mv.healFraction * 100))%")
                                                .font(.system(size: 9, design: .monospaced))
                                                .foregroundColor(.white.opacity(0.75))
                                            Spacer()
                                            if mv.power > 0 && eff != 1.0 {
                                                Text(eff == 0 ? "IMMUNE" : String(format: "%.2g×", eff))
                                                    .font(.system(size: 9, weight: .black, design: .monospaced))
                                                    .foregroundColor(eff >= 2 ? .towerEmerald : .pink)
                                            }
                                        }
                                    }
                                    .padding(10)
                                    .background(Color(hex: mv.type.hexColor, opacity: 0.24))
                                    .clipShape(RoundedRectangle(cornerRadius: 12))
                                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(hex: mv.type.hexColor, opacity: 0.65), lineWidth: 1.2))
                                }
                                .disabled(b.isBusy)
                            }
                        }

                        // Quick Bag Row (Heal + Wild Capture Orbs!)
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 8) {
                                bagButton("🧪 Potion", count: s.inventory["aether-potion"] ?? 0) {
                                    store.useBattleHealItem("aether-potion")
                                }
                                bagButton("✨ Elixir", count: s.inventory["gold-elixir"] ?? 0) {
                                    store.useBattleHealItem("gold-elixir")
                                }
                                if b.isWild {
                                    bagButton("🟠 Orb", count: s.inventory["pokedollar-orb"] ?? 0) {
                                        store.throwCaptureOrb("pokedollar-orb")
                                    }
                                    bagButton("👑 24K Orb", count: s.inventory["sovereign-orb"] ?? 0) {
                                        store.throwCaptureOrb("sovereign-orb")
                                    }
                                }
                            }
                        }
                    }
                }
                .padding(14)
            }
        )
    }

    private func fighterCard(label: String, vice: OwnedVice, species: FakemonSpecies, status: StatusState, accent: Color) -> some View {
        let ratio = max(0, min(1, Double(vice.currentHP) / max(1, Double(vice.maxHP))))
        return GlassCard(borderColor: accent) {
            VStack(alignment: .leading, spacing: 6) {
                Text(label)
                    .font(.system(size: 8, weight: .black, design: .monospaced))
                    .foregroundColor(accent)
                    .lineLimit(1)
                HStack(spacing: 8) {
                    FakemonAvatar(speciesID: vice.speciesID, stage: vice.evolutionStage, size: 42)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(species.formName(for: vice.evolutionStage))
                            .font(.system(size: 12, weight: .black))
                            .foregroundColor(.white)
                            .lineLimit(1)
                        HStack(spacing: 3) {
                            Text("Lv.\(vice.level)")
                                .font(.system(size: 9, design: .monospaced))
                                .foregroundColor(.towerGold)
                            if status.kind != .none {
                                Text(status.kind.rawValue.uppercased())
                                    .font(.system(size: 7, weight: .black))
                                    .foregroundColor(.black)
                                    .padding(.horizontal, 4)
                                    .background(Color.orange)
                                    .clipShape(Capsule())
                            }
                        }
                    }
                }
                ProgressView(value: ratio)
                    .tint(ratio > 0.5 ? .towerEmerald : (ratio > 0.25 ? .towerGold : .red))
                Text("HP \(vice.currentHP) / \(vice.maxHP)")
                    .font(.system(size: 9, weight: .bold, design: .monospaced))
                    .foregroundColor(.white.opacity(0.75))
            }
            .padding(10)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func bagButton(_ title: String, count: Int, action: @escaping () -> Void) -> some View {
        Button {
            action()
        } label: {
            Text("\(title) (×\(count))")
                .font(.system(size: 10, weight: .black))
                .foregroundColor(count > 0 ? .white : .white.opacity(0.35))
                .padding(.horizontal, 12).padding(.vertical, 7)
                .background(Color.white.opacity(count > 0 ? 0.14 : 0.05))
                .clipShape(Capsule())
        }
        .disabled(count <= 0)
    }
}

// MARK: - 2. THE OWNER Voice Recording Greeting Overlay (plays owner-recording.wav -> vanishes!)

public struct OwnerEncounterView: View {
    @ObservedObject var store: GameStore
    @ObservedObject var sound = SoundManager.shared
    @State private var hasAutoStarted = false
    @State private var finishedPlayback = false

    public var body: some View {
        let username = store.save?.username ?? "Challenger"
        ZStack {
            Color.black.opacity(0.84).ignoresSafeArea()

            GlassCard(borderColor: .towerGold) {
                VStack(spacing: 14) {
                    Text("★ SUPREME ARRIVAL · CITY OF GOLD ★")
                        .font(.system(size: 10, weight: .black, design: .monospaced))
                        .foregroundColor(.towerGold)

                    BundledPortrait(filename: "portrait-the-owner.jpg", size: 96, cornerRadius: 24, borderColor: .towerGold)
                        .shadow(color: .towerGold.opacity(0.65), radius: 16)

                    Text("THE OWNER")
                        .font(.system(size: 26, weight: .black, design: .serif))
                        .foregroundColor(.towerGold)

                    Text("“Welcome, \(username). Listen to my voice message — then watch me vanish into 24K golden stardust.”")
                        .font(.system(size: 13))
                        .foregroundColor(.white.opacity(0.9))
                        .multilineTextAlignment(.center)

                    // Live AVAudioPlayer Waveform Meter!
                    HStack(spacing: 4) {
                        ForEach(0..<16, id: \.self) { i in
                            let wave = sound.ownerIsPlaying
                                ? max(0.18, CGFloat(sound.ownerMeterLevel) * (0.45 + 0.55 * abs(sin(Double(i) * 0.7 + sound.ownerProgress * 22))))
                                : 0.16
                            Capsule()
                                .fill(Color.towerGold)
                                .frame(width: 5, height: 34 * wave)
                                .animation(.linear(duration: 0.05), value: sound.ownerMeterLevel)
                        }
                    }
                    .frame(height: 36)

                    ProgressView(value: sound.ownerProgress)
                        .tint(.towerGold)

                    HStack(spacing: 10) {
                        Button(sound.ownerIsPlaying ? "🔊 Playing..." : "▶ Play Recording (6.4s)") {
                            playClip()
                        }
                        .buttonStyle(GoldGradientButtonStyle(disabled: sound.ownerIsPlaying))
                        .disabled(sound.ownerIsPlaying)

                        Button(finishedPlayback ? "✨ Dissolve & Enter" : "Skip & Vanish") {
                            store.finishOwnerEncounterAndVanish()
                        }
                        .font(.system(size: 12, weight: .bold))
                        .padding(.horizontal, 14).padding(.vertical, 11)
                        .background(Color.white.opacity(0.14))
                        .foregroundColor(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                }
                .padding(22)
            }
            .frame(maxWidth: 420)
            .padding(20)
        }
        .onAppear {
            guard !hasAutoStarted else { return }
            hasAutoStarted = true
            playClip()
        }
    }

    private func playClip() {
        finishedPlayback = false
        // §20 of the Registry Document: THE OWNER's recorded voice is audible ONLY on
        // qualifying §19 registrations (Radiance / Akshaj Iyengar, case-insensitive).
        // Pre-v5.6 legacy saves (ownerVoiceAuthorized == nil) are grandfathered and keep the voice.
        guard store.ownerVoiceAllowed else {
            finishedPlayback = true
            Task { @MainActor in
                try? await Task.sleep(nanoseconds: 750_000_000)
                if store.showOwnerEncounter {
                    store.finishOwnerEncounterAndVanish()
                }
            }
            return
        }
        sound.playOwnerRecording {
            finishedPlayback = true
            Task { @MainActor in
                try? await Task.sleep(nanoseconds: 750_000_000)
                if store.showOwnerEncounter {
                    store.finishOwnerEncounterAndVanish()
                }
            }
        }
    }
}

// MARK: - 3. Anika Live "AKSHAJ!!" Chase & Anika Virus Fake-Death/Revive Overlay

public struct AnikaOverlayView: View {
    @ObservedObject var store: GameStore

    public var body: some View {
        let patchCount = store.save?.inventory["anti-anika-patch"] ?? 0
        let tonicCount = store.save?.inventory["aura-tonic"] ?? 0

        ZStack {
            // Subtle flash frame on fake-death / revive (allows player to keep moving when revived!)
            if store.anikaVirusActive {
                (store.anikaVirusPhase == "dead" ? Color.pink : Color.cyan)
                    .opacity(store.anikaVirusPhase == "dead" ? 0.24 : 0.14)
                    .ignoresSafeArea()
                    .allowsHitTesting(false)
            }

            VStack(spacing: 8) {
                if store.telemetry.anikaChasing {
                    HStack(spacing: 10) {
                        BundledPortrait(filename: "portrait-anika.jpg", size: 36, cornerRadius: 10, borderColor: .towerPink)
                        VStack(alignment: .leading, spacing: 1) {
                            Text("🚨 \(store.telemetry.anikaLine)")
                                .font(.system(size: 13, weight: .black))
                                .foregroundColor(.white)
                            Text("Anika is \(store.telemetry.anikaDistance)m away! Sprint 46m or drive away!")
                                .font(.system(size: 9, weight: .bold))
                                .foregroundColor(.pink.opacity(0.95))
                        }
                    }
                    .padding(.horizontal, 14).padding(.vertical, 8)
                    .background(Color(hex: 0x3B0726, opacity: 0.92))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(Color.towerPink, lineWidth: 2))
                }

                if store.anikaVirusActive {
                    VStack(spacing: 6) {
                        Text(store.anikaVirusPhase == "dead" ? "💀 ANIKA VIRUS · FAKE DEATH (\(store.anikaVirusCycle)/6)" : "✨ ANIKA VIRUS · REVIVED! (\(store.anikaVirusCycle)/6)")
                            .font(.system(size: 12, weight: .black, design: .monospaced))
                            .foregroundColor(store.anikaVirusPhase == "dead" ? .pink : .towerCyan)
                        Text(store.anikaVirusBanner)
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(.white)
                            .multilineTextAlignment(.center)
                        HStack(spacing: 8) {
                            if patchCount > 0 || tonicCount > 0 {
                                Button(patchCount > 0 ? "💉 Cure w/ Patch (×\(patchCount))" : "🥂 Cure w/ Tonic (×\(tonicCount))") {
                                    store.useBestVirusCure()
                                }
                                .font(.system(size: 10, weight: .black))
                                .padding(.horizontal, 12).padding(.vertical, 5)
                                .background(Color.towerEmerald)
                                .foregroundColor(.black)
                                .clipShape(Capsule())
                            }
                            Text("3 Canon Lives SAFE ✓")
                                .font(.system(size: 9, weight: .bold, design: .monospaced))
                                .foregroundColor(.towerGold)
                        }
                    }
                    .padding(12)
                    .background(Color.black.opacity(0.86))
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                    .overlay(RoundedRectangle(cornerRadius: 16).stroke(Color.towerPink, lineWidth: 1.5))
                }
                Spacer()
            }
            .padding(.top, 58)
            .padding(.horizontal, 16)
        }
    }
}

// MARK: - 4. Canonical Ban Overlay (0 Lives or Lv. 0)

public struct BannedOverlayView: View {
    @ObservedObject var store: GameStore

    public var body: some View {
        ZStack {
            Color.black.opacity(0.95).ignoresSafeArea()
            GlassCard(borderColor: .red) {
                VStack(spacing: 14) {
                    Text("⛔ BANNED FROM BATTLE T.O.W.E.R.")
                        .font(.system(size: 20, weight: .black, design: .serif))
                        .foregroundColor(.red)
                    Text(store.save?.banReason ?? "Canonical 3-Lives / Lv. 0 rule triggered.")
                        .font(.system(size: 13))
                        .foregroundColor(.white.opacity(0.85))
                        .multilineTextAlignment(.center)
                    Button("Start Fresh Challenger") {
                        store.resetAfterBan()
                    }
                    .buttonStyle(GoldGradientButtonStyle())
                }
                .padding(24)
            }
            .padding(24)
        }
    }
}
