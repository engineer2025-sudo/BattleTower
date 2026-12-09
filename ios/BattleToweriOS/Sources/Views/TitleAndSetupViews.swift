import SwiftUI

// MARK: - Ambient Golden Ember Field (Metal-cheap SwiftUI Canvas)

private struct EmberSeed {
    var x: CGFloat
    var startY: CGFloat
    var size: CGFloat
    var riseSpeed: CGFloat
    var swayAmplitude: CGFloat
    var swaySpeed: CGFloat
    var phase: CGFloat
    var brightness: CGFloat

    static func makeBatch(_ count: Int, width: CGFloat, height: CGFloat) -> [EmberSeed] {
        (0..<count).map { _ in
            EmberSeed(
                x: .random(in: 0...max(1, width)),
                startY: .random(in: 0...max(1, height)),
                size: .random(in: 1.1...3.4),
                riseSpeed: .random(in: 26...74),
                swayAmplitude: .random(in: 10...42),
                swaySpeed: .random(in: 0.7...1.6),
                phase: .random(in: 0...(2 * .pi)),
                brightness: .random(in: 0.55...1.0)
            )
        }
    }
}

public struct GoldEmberField: View {
    public init() {}

    public var body: some View {
        GeometryReader { geo in
            let w = max(1, geo.size.width)
            let h = max(1, geo.size.height)
            let seeds = EmberSeed.makeBatch(70, width: w, height: h)
            TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { timeline in
                let t = timeline.date.timeIntervalSinceReferenceDate
                Canvas { context, size in
                    for ember in seeds {
                        let travel = (ember.startY + CGFloat(t) * ember.riseSpeed)
                            .truncatingRemainder(dividingBy: size.height + 60)
                        let y = size.height + 30 - travel
                        let x = ember.x + sin(CGFloat(t) * ember.swaySpeed + ember.phase) * ember.swayAmplitude
                        let radius = ember.size * (1.4 + 0.35 * sin(CGFloat(t) * 2.0 + ember.phase * 3))
                        let center = CGPoint(x: x, y: y)
                        let alpha = ember.brightness * (0.62 + 0.38 * sin(CGFloat(t) * 2.6 + ember.phase * 2))
                        let glow = Gradient(colors: [
                            Color(red: 1.0, green: 0.95, blue: 0.72).opacity(Double(alpha)),
                            Color(red: 0.96, green: 0.81, blue: 0.42).opacity(Double(alpha * 0.45)),
                            Color.clear,
                        ])
                        context.fill(
                            Path(ellipseIn: CGRect(x: center.x - radius * 3.2, y: center.y - radius * 3.2, width: radius * 6.4, height: radius * 6.4)),
                            with: .radialGradient(glow, center: center, startRadius: 0, endRadius: radius * 3.2)
                        )
                    }
                }
            }
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
    }
}

// MARK: - Seamless Scrolling Live Wire Ticker

public struct GoldLiveWireTicker: View {
    public init() {}

    private let unit = "✦ 23 REAL-TIME FAKÉMON  ✦ CARR'S 12-CHECKPOINT STREET CIRCUIT  ✦ EL DORADO GRAND CASINO  ✦ LA BOUTIQUE COUTURE  ✦ THE ANIKA SERIES · 6 EPISODES  ✦ ANCIENT SWORD = 1 TB RAM  ✦ ₽10,000 = $1  ✦ 10-FLOOR BATTLE TOWER  ✦ 3 LIVES · LEVEL 0 = BAN  "
    @State private var unitWidth: CGFloat = 0

    public var body: some View {
        HStack(spacing: 0) {
            Text("LIVE WIRE")
                .font(.system(size: 9, weight: .black, design: .monospaced))
                .tracking(2)
                .foregroundColor(Color.towerGold)
                .padding(.horizontal, 10)
                .padding(.vertical, 3)
                .background(Color.towerGold.opacity(0.14))
                .clipShape(Capsule())
                .padding(.leading, 12)

            ZStack(alignment: .leading) {
                Text(unit)
                    .fixedSize()
                    .opacity(0)
                    .background(
                        GeometryReader { g in
                            Color.clear.onAppear { unitWidth = max(1, g.size.width) }
                        }
                    )

                if unitWidth > 1 {
                    TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { timeline in
                        let t = timeline.date.timeIntervalSinceReferenceDate
                        let offset = CGFloat(t * 44).truncatingRemainder(dividingBy: unitWidth)
                        HStack(spacing: 0) {
                            Text(unit).fixedSize()
                            Text(unit).fixedSize()
                        }
                        .offset(x: -offset)
                    }
                }
            }
            .mask(LinearGradient(colors: [.clear, .black, .black, .clear], startPoint: .leading, endPoint: .trailing))
            .frame(height: 22)
            .clipped()
            .padding(.trailing, 12)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.black.opacity(0.72))
        .overlay(Rectangle().fill(Color.towerGold.opacity(0.28)).frame(height: 1), alignment: .top)
    }
}

// MARK: - Luxury Art-Deco Title Screen (Live Metal 3D City Backdrop!)

public struct TitleScreenView: View {
    @ObservedObject var store: GameStore
    @State private var pulseStart = false

    public init(store: GameStore) {
        self.store = store
    }

    public var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color.black.opacity(0.30), Color.black.opacity(0.10), Color.black.opacity(0.82)],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            GoldEmberField()

            VStack(spacing: 0) {
                // Top edition bar
                HStack {
                    HStack(spacing: 8) {
                        Image(systemName: "crown.fill")
                            .font(.system(size: 13))
                            .foregroundColor(.towerGold)
                        VStack(alignment: .leading, spacing: 1) {
                            Text("BATTLE TOWER")
                                .font(.system(size: 9, weight: .black, design: .monospaced))
                                .tracking(2.6)
                                .foregroundColor(.towerGold)
                            Text("City of Gold · Special Edition")
                                .font(.system(size: 8, weight: .semibold))
                                .foregroundColor(.white.opacity(0.55))
                        }
                    }
                    Spacer()
                    Text("APPLE METAL · 60 FPS")
                        .font(.system(size: 8, weight: .black, design: .monospaced))
                        .tracking(1.6)
                        .foregroundColor(.white.opacity(0.62))
                        .padding(.horizontal, 9)
                        .padding(.vertical, 4)
                        .background(Color.black.opacity(0.55))
                        .clipShape(Capsule())
                        .overlay(Capsule().stroke(Color.towerGold.opacity(0.35), lineWidth: 1))
                }
                .padding(.horizontal, 18)
                .padding(.top, 6)

                Spacer()

                // Hero lockup
                VStack(spacing: 10) {
                    Text("WELCOME TO THE CITY OF GOLD")
                        .font(.system(size: 9, weight: .black, design: .monospaced))
                        .tracking(3.2)
                        .foregroundColor(.towerGold)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 6)
                        .background(Color.black.opacity(0.62))
                        .clipShape(Capsule())
                        .overlay(Capsule().stroke(Color.towerGold.opacity(0.45), lineWidth: 1))

                    TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { timeline in
                        let t = timeline.date.timeIntervalSinceReferenceDate
                        let sweep = CGFloat((t.truncatingRemainder(dividingBy: 4.4)) / 4.4)
                        Text("BATTLE TOWER")
                            .font(.system(size: 46, weight: .black, design: .serif))
                            .tracking(4)
                            .foregroundStyle(
                                LinearGradient(
                                    stops: [
                                        .init(color: Color(hex: 0x8A6A1C), location: 0.0),
                                        .init(color: Color.towerGold, location: 0.32),
                                        .init(color: Color(hex: 0xFFF8DC), location: 0.47),
                                        .init(color: .white, location: 0.5),
                                        .init(color: Color(hex: 0xFFF8DC), location: 0.53),
                                        .init(color: Color.towerGold, location: 0.68),
                                        .init(color: Color(hex: 0x8A6A1C), location: 1.0),
                                    ],
                                    startPoint: UnitPoint(x: sweep * 2.6 - 1.3, y: 0.4),
                                    endPoint: UnitPoint(x: sweep * 2.6 - 0.3, y: 0.6)
                                )
                            )
                            .shadow(color: .black.opacity(0.85), radius: 12, y: 5)
                            .minimumScaleFactor(0.6)
                            .lineLimit(1)
                    }

                    Text("— C I T Y   O F   G O L D —")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .tracking(5)
                        .foregroundColor(.white.opacity(0.85))

                    Text("Bond with your Vice · Roll 1–100 · Ascend 10 gilded floors")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundColor(.amber.opacity(0.85))
                        .multilineTextAlignment(.center)
                }

                Spacer()

                // NPC cast strip — strictly the 7 user-given characters
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(CanonicalData.npcs) { npc in
                            VStack(spacing: 4) {
                                BundledPortrait(filename: npc.portraitFilename, size: 44, cornerRadius: 12, borderColor: Color(hex: npc.accentHex))
                                Text(npc.name.replacingOccurrences(of: "Gentleman ", with: ""))
                                    .font(.system(size: 8, weight: .bold))
                                    .foregroundColor(.white.opacity(0.85))
                                    .lineLimit(1)
                            }
                            .frame(width: 56)
                        }
                    }
                    .padding(.horizontal, 18)
                }

                // CTA cluster
                VStack(spacing: 10) {
                    HStack(spacing: 12) {
                        if store.hasSavedGame, let existing = store.save {
                            Button {
                                SoundManager.shared.playClick()
                                store.continueSavedGame()
                            } label: {
                                HStack(spacing: 7) {
                                    Image(systemName: "play.fill")
                                    Text("Continue · \(existing.username)")
                                        .lineLimit(1)
                                        .minimumScaleFactor(0.7)
                                }
                                .font(.system(size: 13, weight: .black, design: .rounded))
                            }
                            .buttonStyle(GoldGradientButtonStyle())
                        }

                        Button {
                            SoundManager.shared.playClick()
                            store.screen = .setup
                        } label: {
                            HStack(spacing: 7) {
                                Image(systemName: "sparkles")
                                Text(store.hasSavedGame ? "New Legend" : "Enter City of Gold")
                            }
                            .font(.system(size: 13, weight: .black, design: .rounded))
                            .foregroundColor(store.hasSavedGame ? .towerGold : .black)
                            .padding(.horizontal, 18)
                            .padding(.vertical, 11)
                            .background(
                                store.hasSavedGame
                                    ? AnyShapeStyle(Color.black.opacity(0.75))
                                    : AnyShapeStyle(LinearGradient(colors: [Color(hex: 0xFFE69A), Color(hex: 0xE5B242)], startPoint: .top, endPoint: .bottom))
                            )
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(Color.towerGold.opacity(0.65), lineWidth: 1.2))
                        }
                    }

                    if store.hasSavedGame, let existing = store.save {
                        Text("Saved · \(existing.username) · ₽\(existing.pokedollars.formatted()) · Tower \(existing.highestTowerFloor)/10 · \(existing.lives)/3 Lives")
                            .font(.system(size: 9, weight: .semibold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.6))
                    }

                    Text("◉  PRESS TO START")
                        .font(.system(size: 10, weight: .black, design: .monospaced))
                        .tracking(3)
                        .foregroundColor(.towerGold)
                        .opacity(pulseStart ? 1.0 : 0.25)
                        .onAppear {
                            withAnimation(.easeInOut(duration: 1.15).repeatForever(autoreverses: true)) {
                                pulseStart = true
                            }
                        }
                }
                .padding(.top, 12)
                .padding(.bottom, 10)

                // Version + live wire ticker
                VStack(spacing: 0) {
                    GoldLiveWireTicker()
                    HStack {
                        Text("v5.3 · BUILD 53")
                            .font(.system(size: 7, weight: .bold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.4))
                        Spacer()
                        Text("23 FAKÉMON · 6 CLASSES · 17 WEAPONS")
                            .font(.system(size: 7, weight: .bold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.4))
                    }
                    .padding(.horizontal, 14)
                    .padding(.vertical, 4)
                    .background(Color.black)
                }
            }
            .padding(.horizontal, 0)
        }
        .onAppear { SoundManager.shared.playBundledTheme(file: "score-a-newcomer", ext: "wav") }
        .onDisappear { SoundManager.shared.stopBundledTheme() }
    }
}

// MARK: - 3-Step Startup Wizard (Username, 23 Fakémon, Random Roll 1-100 OR Form 1-10!)

public struct SetupWizardView: View {
    @ObservedObject var store: GameStore

    @State private var step: Int = 1
    @State private var username: String = ""
    @State private var selectedID: FakemonID = .taybel
    @State private var showAll23: Bool = false
    @State private var levelMode: Int = 0 // 0 = Random Roll (1-100), 1 = Choose Form (1-10)
    @State private var rolledLevel: Int = Int.random(in: 18...78)
    @State private var chosenForm: Int = 5 // 1...10 (10 = Lv. 100!)

    private var finalLevel: Int {
        levelMode == 0 ? rolledLevel : BattleEngine.levelForForm(chosenForm)
    }

    public var body: some View {
        ZStack {
            Color(hex: 0x090710, opacity: 0.90).ignoresSafeArea()

            VStack(spacing: 12) {
                // Header
                HStack {
                    Button {
                        if step > 1 {
                            SoundManager.shared.playClick()
                            withAnimation(.spring(response: 0.42, dampingFraction: 0.8)) { step -= 1 }
                        } else {
                            store.screen = .title
                        }
                    } label: {
                        Image(systemName: "chevron.left")
                            .font(.headline)
                            .foregroundColor(.white)
                            .padding(8)
                            .background(Color.white.opacity(0.12))
                            .clipShape(Circle())
                    }
                    Spacer()
                    Text("CHALLENGER SETUP · STEP \(step)/3")
                        .font(.system(size: 11, weight: .black, design: .monospaced))
                        .foregroundColor(.towerGold)
                    Spacer()
                    Color.clear.frame(width: 34, height: 34)
                }
                .padding(.horizontal, 16)
                .padding(.top, 10)

                // Animated 3-phase progress rail
                HStack(spacing: 6) {
                    ForEach(["IDENTITY", "VICE", "POWER"], id: \.self) { label in
                        let index = ["IDENTITY", "VICE", "POWER"].firstIndex(of: label)! + 1
                        let reached = step >= index
                        let cleared = step > index
                        Button {
                            if index <= step {
                                SoundManager.shared.playClick()
                                withAnimation(.spring(response: 0.42, dampingFraction: 0.8)) { step = index }
                            }
                        } label: {
                            VStack(spacing: 4) {
                                HStack(spacing: 5) {
                                    Image(systemName: cleared ? "checkmark.circle.fill" : (reached ? "circle.inset.filled" : "circle"))
                                        .font(.system(size: 10, weight: .bold))
                                    Text(label)
                                        .font(.system(size: 8, weight: .black, design: .monospaced))
                                        .tracking(1.4)
                                }
                                .foregroundColor(reached ? .towerGold : .white.opacity(0.35))
                                GeometryReader { g in
                                    ZStack(alignment: .leading) {
                                        Capsule().fill(Color.white.opacity(0.12)).frame(height: 3)
                                        Capsule().fill(LinearGradient(colors: [Color(hex: 0xFFE69A), Color.towerGold], startPoint: .leading, endPoint: .trailing))
                                            .frame(width: reached ? g.size.width : 0, height: 3)
                                    }
                                }
                                .frame(height: 3)
                            }
                            .frame(maxWidth: .infinity)
                        }
                        .disabled(index > step)
                    }
                }
                .padding(.horizontal, 18)
                .animation(.spring(response: 0.42, dampingFraction: 0.8), value: step)

                ScrollView {
                    VStack(spacing: 16) {
                        if step == 1 {
                            stepUsername
                        } else if step == 2 {
                            stepChooseVice
                        } else {
                            stepChooseLevel
                        }
                    }
                    .padding(.horizontal, 18)
                    .padding(.vertical, 6)
                }

                // Footer action
                HStack {
                    Spacer()
                    if step < 3 {
                        Button("Next Step →") {
                            SoundManager.shared.playClick()
                            withAnimation(.spring(response: 0.42, dampingFraction: 0.8)) { step += 1 }
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    } else {
                        Button("🚀 Launch Into City of Gold") {
                            SoundManager.shared.playJackpot()
                            let method = levelMode == 0 ? "Random Roll (Lv.\(rolledLevel))" : "Form \(chosenForm)/10 (Lv.\(finalLevel))"
                            store.startNewGame(
                                username: username,
                                starterID: selectedID,
                                level: finalLevel,
                                methodLabel: method
                            )
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    }
                }
                .padding(.horizontal, 18)
                .padding(.bottom, 14)
            }
        }
    }

    private var stepUsername: some View {
        VStack(spacing: 14) {
            Text("Choose Your Username")
                .font(.system(size: 24, weight: .black, design: .serif))
                .foregroundColor(.white)
            Text("Start with 3 canonical lives & ₽250,000 Pokédollars ($25.00 USD).")
                .font(.caption)
                .foregroundColor(.white.opacity(0.65))

            TextField("Enter username (e.g. Akshaj)", text: $username)
                .textFieldStyle(.plain)
                .font(.system(size: 18, weight: .bold))
                .foregroundColor(.white)
                .padding(14)
                .background(Color.white.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: 14))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.5), lineWidth: 1.2))
                .frame(maxWidth: 420)

            HStack(spacing: 8) {
                ForEach(CanonicalData.suggestedPlayerNames, id: \.self) { name in
                    Button(name) {
                        SoundManager.shared.playClick()
                        username = name
                    }
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(.towerGold)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(Color.towerGold.opacity(0.14))
                    .clipShape(Capsule())
                }
            }
        }
    }

    private var stepChooseVice: some View {
        let list = showAll23
            ? CanonicalData.fakemons
            : FakemonID.featuredStarters.map { CanonicalData.species($0) }

        return VStack(spacing: 12) {
            Text("Pick Your Starter Vice")
                .font(.system(size: 22, weight: .black, design: .serif))
                .foregroundColor(.white)

            Picker("Roster", selection: $showAll23) {
                Text("Featured Picks (6)").tag(false)
                Text("All Real-Time Fakémon (23)").tag(true)
            }
            .pickerStyle(.segmented)
            .frame(maxWidth: 380)

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 10)], spacing: 10) {
                ForEach(list) { sp in
                    let isSel = sp.id == selectedID
                    Button {
                        SoundManager.shared.playClick()
                        selectedID = sp.id
                    } label: {
                        HStack(spacing: 10) {
                            FakemonAvatar(speciesID: sp.id, size: 46)
                            VStack(alignment: .leading, spacing: 3) {
                                Text(sp.name)
                                    .font(.system(size: 12, weight: .black))
                                    .foregroundColor(.white)
                                    .lineLimit(1)
                                HStack(spacing: 4) {
                                    ForEach(sp.types) { t in TypePill(type: t) }
                                }
                                Text("HP \(sp.baseStats.hp) · ATK \(sp.baseStats.atk)")
                                    .font(.system(size: 9, design: .monospaced))
                                    .foregroundColor(.white.opacity(0.6))
                            }
                            Spacer(minLength: 0)
                        }
                        .padding(8)
                        .background(isSel ? Color.towerGold.opacity(0.22) : Color.white.opacity(0.06))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                        .overlay(
                            RoundedRectangle(cornerRadius: 14)
                                .stroke(isSel ? Color.towerGold : Color.white.opacity(0.12), lineWidth: isSel ? 2 : 1)
                        )
                    }
                }
            }
        }
    }

    private var stepChooseLevel: some View {
        let tier = BattleEngine.levelTierLabel(finalLevel)
        let sp = CanonicalData.species(selectedID)
        let st = BattleEngine.computeStats(speciesID: selectedID, level: finalLevel)

        return VStack(spacing: 14) {
            Text("Set Starting Level")
                .font(.system(size: 22, weight: .black, design: .serif))
                .foregroundColor(.white)

            Picker("Mode", selection: $levelMode) {
                Text("🎲 Random Roll (1–100)").tag(0)
                Text("⚡ Choose Form (1–10)").tag(1)
            }
            .pickerStyle(.segmented)
            .frame(maxWidth: 400)

            if levelMode == 0 {
                VStack(spacing: 10) {
                    Text("LV. \(rolledLevel)")
                        .font(.system(size: 46, weight: .black, design: .monospaced))
                        .foregroundColor(Color(hex: tier.hex))
                    Text(tier.title)
                        .font(.system(size: 11, weight: .black, design: .monospaced))
                        .foregroundColor(Color(hex: tier.hex))
                    Button("🎲 Re-Roll Random Number (1–100)") {
                        SoundManager.shared.playJackpot()
                        rolledLevel = Int.random(in: 1...100)
                    }
                    .buttonStyle(GoldGradientButtonStyle())
                }
            } else {
                VStack(spacing: 10) {
                    Text("FORM \(chosenForm) / 10  →  LV. \(finalLevel)")
                        .font(.system(size: 22, weight: .black, design: .monospaced))
                        .foregroundColor(Color(hex: tier.hex))
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 5), spacing: 8) {
                        ForEach(1...10, id: \.self) { f in
                            Button {
                                SoundManager.shared.playClick()
                                chosenForm = f
                            } label: {
                                VStack(spacing: 2) {
                                    Text("\(f)")
                                        .font(.system(size: 16, weight: .black, design: .monospaced))
                                    Text("Lv.\(f * 10)")
                                        .font(.system(size: 9, design: .monospaced))
                                }
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 9)
                                .foregroundColor(chosenForm == f ? .black : .white)
                                .background(chosenForm == f ? Color.towerGold : Color.white.opacity(0.08))
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                            }
                        }
                    }
                    .frame(maxWidth: 440)
                }
            }

            // Summary Card
            GlassCard {
                HStack(spacing: 14) {
                    FakemonAvatar(speciesID: selectedID, size: 54)
                    VStack(alignment: .leading, spacing: 3) {
                        Text("\(username.trimmingCharacters(in: .whitespaces).isEmpty ? "Akshaj" : username) · \(sp.name)")
                            .font(.system(size: 14, weight: .black))
                            .foregroundColor(.white)
                        Text("HP \(st.maxHP) · ATK \(st.atk) · DEF \(st.def) · SPD \(st.spd)")
                            .font(.system(size: 11, design: .monospaced))
                            .foregroundColor(.towerGold)
                        Text("Wallet: ₽250,000 ($25.00 USD) · 3 Lives · Single Ace LOCKED-IN")
                            .font(.system(size: 10))
                            .foregroundColor(.white.opacity(0.65))
                    }
                    Spacer()
                }
                .padding(12)
            }
            .frame(maxWidth: 460)
        }
    }
}
