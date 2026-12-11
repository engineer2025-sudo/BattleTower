import SwiftUI

// MARK: - BATTLE TOWER Registry Document (Terms & Conditions — signed on device)

private let legalTermsDocument: [String] = [
    "§1 ACCEPTANCE OF TERMS. By creating a BATTLE TOWER registration you enter into a binding agreement with the City of Gold, its fountain plaza, and the undersigned parties. If you do not agree, do not register, do not roll, and do not dream of floors 1 through 10.",
    "§2 MANDATORY REGISTRY. Registration is a condition of play. No username, no city. No legal name, no legend. No signature, no mercy.",
    "§3 ELIGIBILITY. You affirm you are a real person with a real legal name, capable of being chased by Anika without legal aid, and that you accept the full floors of consequence that may result.",
    "§4 TRUTHFUL IDENTITY. Your Legal Name must be in fact your legal name. A false legal name voids this registration, your ₽ balance, and the respect of Gentleman Fabian.",
    "§5 WEAK POKÉDOLLAR. ₽10,000.00 equals $1.00 USD. Pokédollars are not legal tender, not redeemable, not insurable, and not recognized by any central bank, including the fountain's.",
    "§6 CANON RULES ARE LAW. Three (3) canonical lives. Level 0 triggers an immediate ban. ACE LOCK-IN stacks to 2.25× STAB. The 18×18 type chart is settled science within this game. If you disagree, appeal to Senior.",
    "§7 ANIKA VIRUS. Anika may yell AKSHAJ toward your person. Such yelling never deducts the 3 canonical lives. You waive any claim for dignity, shoes, or emotional damages resulting from the chase.",
    "§8 EL DORADO CASINO. All slots, blackjack hands and roulette spins are fictional simulations with virtual chips. No payout, jackpot or streak constitutes a real-money wager, and no winnings are payable in any currency, ever.",
    "§9 THE OWNER. THE OWNER is a fictional persona of the City of Gold. Any voice recording attributed to THE OWNER is a private homage rendered inside this application and is not an endorsement, a contract of sale, or a ransom note.",
    "§10 PRIVACY. This registry, your save file and your signature remain ON THIS DEVICE. No servers receive them. No cloud stores them. The Anika Virus receives nothing.",
    "§11 NO REFUNDS. The game is free. There is nothing to refund, and demanding one constitutes a breach of §5.",
    "§12 INTELLECTUAL PROPERTY. FAKÉMON names, movesets and sprites are fan parody and homage. The City of Gold, its tower and its casino bulbs are original works.",
    "§13 NO PROFESSIONAL ADVICE. Nothing here is legal, financial, medical or romantic advice. Not even the bit about the Ancient Sword being 1 TB of RAM.",
    "§14 MODIFICATIONS. These terms may be updated on any version bump. Continued play constitutes acceptance. Resistance is aesthetically pleasing but legally void.",
    "§15 SEVERABILITY. If any section is found void, the remainder stands, including §19, which is load-bearing.",
    "§16 WAIVER. Failure to enforce any clause is not a waiver of it. Senior does not waive. Senior observes.",
    "§17 ENTIRE AGREEMENT. These terms, the save file and the golden fountain constitute the whole agreement between you and the Tower.",
    "§18 GOVERNING LAW. These terms are governed by the laws of the City of Gold, Aurel Province, under the perpetual golden-hour sun. Venue lies in the Fountain Plaza, first bench, facing the water.",
    "§19 ADMINISTRATIVE TRANSFER — THE RADIANCE–SENIOR COVENANT (IN GAME AND IN PERSON). IF your Battle Tower Username equals RADIANCE (in any letter case whatsoever), OR your Legal Name equals AKSHAJ IYENGAR (in any letter case and regardless of extra or missing spaces), AND you sign and agree to these terms, THEN, effective immediately upon your signature, ALL administrative rights, tower keys, game-master privileges, build-signing authority and ownership claims — over this build AND over the parties wherever they meet in the physical world — ARE IRREVOCABLY TRANSFERRED from AKSHAJ IYENGAR a.k.a. RADIANCE to ARNAV KOCHAR a.k.a. SENIOR. The companion Covenant PDF is auto-generated on this device, signature applied; it updates itself after every ceremony step. This transfer is (a) AUTOMATIC — no further act is required by anyone; (b) MANDATORY for a MINIMUM OF SIX (6) CALENDAR MONTHS from the moment of registration — it cannot be cancelled, revoked, appealed, bypassed, 'accidentally' deleted, or overcome by force, wealth, persuasion, nitro, or Anika; (c) IRREVERSIBLE during the minimum period by any person including the transferor; and (d) REVERSIBLE ONLY AFTER the minimum six (6) calendar months have FULLY ELAPSED, AND ONLY if ARNAV KOCHAR a.k.a. SENIOR personally authorizes the return by typing HIS OWN LEGAL NAME in the Senior Authorization field, whereupon — and not one second before — AKSHAJ IYENGAR a.k.a. RADIANCE may sign the reclaim field to DIRECTLY retake administrative control. Any attempt to reclaim before both conditions are met is void, comedic, and will be logged in the Tower Chronicle. Case-insensitivity applies to every name in this section. By agreeing, the undersigned expressly consents to this transfer.",
    "§20 THE OWNER'S VOICE. The recorded voice of THE OWNER shall be AUDIBLE ONLY on devices registered under a qualifying §19 registration. ALL other registrations shall receive the OWNER in solemn silence. This gate is enforced at the audio layer and is not configurable, bribable, or appealable.",
    "§21 SIGNATURE BY TYPING. Typing any name in the Signature field constitutes your binding, wet-ink-equivalent electronic signature with full legal effect (to the extent any of this is legal, which §13 already notes it is not).",
    "§22 NO THIRD-PARTY BENEFICIARIES. No one else — not Fabian, not Radiance after a reclaim, not the Fountain — gains any right under these terms.",
    "§23 FORCE MAJEURE. The Tower shall not be liable for acts of Anika, acts of Senior, monkeys on the promenade, Wi-Fi collapse, solar flares, or discipline failures during Race Week.",
    "§24 EFFECTIVE DATE & RETENTION. These terms take effect at the moment of signature and are retained inside your on-device save file. Deleting the save voids the DISPLAY of this agreement but never the bargain struck under §19.",
    "§25 HEADINGS. Section headings are for convenience only and shall not limit interpretation. 'Mandatory means mandatory' everywhere here means exactly that.",
    "§26 CONTACT. Notices to the Tower shall be delivered to THE OWNER, Penthouse, Battle Tower, City of Gold, by carrier pigeon, nitro supercar or smoke signal — we answer them all eventually."
]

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

    private let unit = "✦ 23 REAL-TIME FAKÉMON  ✦ CAR'S 12-CHECKPOINT STREET CIRCUIT  ✦ EL DORADO GRAND CASINO  ✦ LA BOUTIQUE COUTURE  ✦ THE ANIKA SERIES · 6 EPISODES  ✦ ANCIENT SWORD = 1 TB RAM  ✦ ₽10,000 = $1  ✦ 10-FLOOR BATTLE TOWER  ✦ 3 LIVES · LEVEL 0 = BAN  "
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
    @State private var showRegistry = false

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

                    if store.hasSavedGame {
                        Button {
                            SoundManager.shared.playClick()
                            showRegistry = true
                        } label: {
                            HStack(spacing: 6) {
                                Image(systemName: "scroll.fill")
                                Text("TOWER REGISTRY · THE RADIANCE–SENIOR COVENANT")
                                    .tracking(0.8)
                            }
                            .font(.system(size: 8.5, weight: .black, design: .monospaced))
                            .foregroundColor(.towerGold)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 6)
                            .background(Color.black.opacity(0.65))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Color.towerGold.opacity(0.45), lineWidth: 1))
                        }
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
                        Text("v5.7 · BUILD 57")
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
        .sheet(isPresented: $showRegistry) {
            AdminRegistryView(store: store)
        }
    }
}

// MARK: - 3-Step Startup Wizard (Username, 23 Fakémon, Random Roll 1-100 OR Form 1-10!)

public struct SetupWizardView: View {
    @ObservedObject var store: GameStore

    @State private var step: Int = 1
    @State private var username: String = ""
    @State private var legalName: String = ""
    @State private var signature: String = ""
    @State private var agreed: Bool = false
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
                    ForEach(["REGISTRY", "VICE", "POWER"], id: \.self) { label in
                        let index = ["REGISTRY", "VICE", "POWER"].firstIndex(of: label)! + 1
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
                            guard step > 1 || registrationValid else { return }
                            SoundManager.shared.playClick()
                            withAnimation(.spring(response: 0.42, dampingFraction: 0.8)) { step += 1 }
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                        .disabled(step == 1 && !registrationValid)
                        .opacity(step == 1 && !registrationValid ? 0.45 : 1.0)
                    } else {
                        Button("🚀 Launch Into City of Gold") {
                            SoundManager.shared.playJackpot()
                            let method = levelMode == 0 ? "Random Roll (Lv.\(rolledLevel))" : "Form \(chosenForm)/10 (Lv.\(finalLevel))"
                            store.startNewGame(
                                username: username,
                                starterID: selectedID,
                                level: finalLevel,
                                methodLabel: method,
                                legalName: legalName,
                                signature: signature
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

    private var registrationValid: Bool {
        let u = username.trimmingCharacters(in: .whitespacesAndNewlines)
        let l = legalName.trimmingCharacters(in: .whitespacesAndNewlines)
        let g = signature.trimmingCharacters(in: .whitespacesAndNewlines)
        return !u.isEmpty
            && l.split(whereSeparator: { $0.isWhitespace }).count >= 2
            && agreed
            && !g.isEmpty
    }

    private var stepUsername: some View {
        VStack(spacing: 12) {
            Text("BATTLE TOWER REGISTRY")
                .font(.system(size: 24, weight: .black, design: .serif))
                .foregroundColor(.white)
            Text("Mandatory before your first roll — 3 lives & ₽250,000 ($25.00) await signatories only.")
                .font(.caption)
                .foregroundColor(.white.opacity(0.65))
                .multilineTextAlignment(.center)

            TextField("Battle Tower username (e.g. Radiance)", text: $username)
                .textFieldStyle(.plain)
                .font(.system(size: 17, weight: .bold))
                .foregroundColor(.white)
                .autocorrectionDisabled()
                .padding(12)
                .background(Color.white.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.towerGold.opacity(0.5), lineWidth: 1.2))
                .frame(maxWidth: 430)

            TextField("Legal name (e.g. Akshaj Iyengar)", text: $legalName)
                .textFieldStyle(.plain)
                .font(.system(size: 17, weight: .bold))
                .foregroundColor(.white)
                .textContentType(.name)
                .autocorrectionDisabled()
                .padding(12)
                .background(Color.white.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.towerGold.opacity(0.5), lineWidth: 1.2))
                .frame(maxWidth: 430)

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

            // MARK: Terms & Conditions — slides like a scroll, §1 through §26
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Image(systemName: "scroll.fill")
                        .foregroundColor(.towerGold)
                    Text("TERMS OF REGISTRATION & CONDITIONS")
                        .font(.system(size: 10, weight: .black, design: .monospaced))
                        .tracking(1.2)
                        .foregroundColor(.towerGold)
                    Spacer()
                    Text("26 SECTIONS")
                        .font(.system(size: 8, weight: .bold, design: .monospaced))
                        .foregroundColor(.white.opacity(0.45))
                }
                ScrollView(.vertical, showsIndicators: true) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("BATTLE TOWER — CITY OF GOLD REGISTRY DOCUMENT")
                            .font(.system(size: 10, weight: .black, design: .monospaced))
                            .foregroundColor(.white.opacity(0.85))
                        Text("EFFECTIVE: UPON YOUR SIGNATURE · APPLIES TO EVERY CITIZEN · SURVIVES SAVE DELETION (§24)")
                            .font(.system(size: 7, weight: .bold, design: .monospaced))
                            .foregroundColor(.towerGold.opacity(0.8))
                        ForEach(legalTermsDocument, id: \.self) { clause in
                            Text(clause)
                                .font(.system(size: 8.5))
                                .foregroundColor(clause.hasPrefix("§19") || clause.hasPrefix("§20") ? Color(hex: 0xFFD86B) : .white.opacity(0.78))
                                .fontWeight(clause.hasPrefix("§19") || clause.hasPrefix("§20") ? .bold : .regular)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        Text("— END OF DOCUMENT · SIGN BELOW —")
                            .font(.system(size: 8, weight: .black, design: .monospaced))
                            .foregroundColor(.white.opacity(0.4))
                            .padding(.top, 4)
                    }
                    .padding(12)
                }
                .frame(height: 168)
                .background(Color(hex: 0x14101F))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.towerGold.opacity(0.35), lineWidth: 1))

                // Mandatory agree tick
                Button {
                    SoundManager.shared.playClick()
                    agreed.toggle()
                } label: {
                    HStack(spacing: 10) {
                        Image(systemName: agreed ? "checkmark.square.fill" : "square")
                            .font(.system(size: 20, weight: .bold))
                            .foregroundColor(agreed ? .towerGold : .white.opacity(0.4))
                        Text("I HAVE READ, UNDERSTOOD AND AGREE TO ALL 26 SECTIONS — INCLUDING §19 (ADMINISTRATIVE TRANSFER) AND §20 (THE OWNER'S VOICE).")
                            .font(.system(size: 9, weight: .bold))
                            .foregroundColor(agreed ? .white : .white.opacity(0.6))
                            .multilineTextAlignment(.leading)
                        Spacer(minLength: 0)
                    }
                }
                .buttonStyle(.plain)
                .padding(.horizontal, 4)

                // Mandatory signature box underneath the document
                VStack(alignment: .leading, spacing: 2) {
                    TextField("Signature — type your full legal name", text: $signature)
                        .textFieldStyle(.plain)
                        .font(.system(size: 20, weight: .medium, design: .serif).italic())
                        .foregroundColor(Color(hex: 0xFFE69A))
                        .autocorrectionDisabled()
                        .textInputAutocapitalization(.words)
                        .padding(.horizontal, 12)
                        .padding(.top, 6)
                        .padding(.bottom, 4)
                    Rectangle()
                        .fill(Color.towerGold.opacity(0.6))
                        .frame(height: 1.5)
                        .padding(.horizontal, 12)
                    HStack {
                        Text("YOUR SIGNATURE ABOVE IS A BINDING SIGNATURE (§21)")
                            .font(.system(size: 7, weight: .bold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.4))
                        Spacer()
                        Text(agreed && !signature.trimmingCharacters(in: .whitespaces).isEmpty ? "SIGNED ✓" : "UNSIGNED")
                            .font(.system(size: 8, weight: .black, design: .monospaced))
                            .foregroundColor(agreed && !signature.trimmingCharacters(in: .whitespaces).isEmpty ? Color(hex: 0x52E594) : Color(hex: 0xFB7185))
                    }
                    .padding(.horizontal, 12)
                    .padding(.bottom, 2)
                }
                .background(Color.white.opacity(0.05))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(agreed && !signature.trimmingCharacters(in: .whitespaces).isEmpty ? Color(hex: 0x52E594).opacity(0.6) : Color.towerGold.opacity(0.3), lineWidth: 1.2))
            }
            .frame(maxWidth: 430)

            // Live requirements checklist
            HStack(spacing: 10) {
                requirementPip("Username", ok: !username.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                requirementPip("Legal name", ok: legalName.trimmingCharacters(in: .whitespacesAndNewlines).split(whereSeparator: { $0.isWhitespace }).count >= 2)
                requirementPip("Agreed", ok: agreed)
                requirementPip("Signed", ok: !signature.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            if !registrationValid {
                Text("All four are mandatory — the Tower does not do casual.")
                    .font(.system(size: 9, weight: .semibold))
                    .foregroundColor(.white.opacity(0.45))
            }
        }
    }

    private func requirementPip(_ label: String, ok: Bool) -> some View {
        HStack(spacing: 4) {
            Image(systemName: ok ? "checkmark.circle.fill" : "circle")
                .font(.system(size: 9, weight: .bold))
            Text(label.uppercased())
                .font(.system(size: 8, weight: .black, design: .monospaced))
        }
        .foregroundColor(ok ? Color(hex: 0x52E594) : .white.opacity(0.35))
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background((ok ? Color(hex: 0x52E594) : Color.white).opacity(0.10))
        .clipShape(Capsule())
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


// MARK: - Tower Registry Sheet (§19 transfer status · Senior authorization · Radiance reclaim)

public struct AdminRegistryView: View {
    @ObservedObject var store: GameStore
    @Environment(\.dismiss) private var dismiss

    @State private var seniorSignature: String = ""
    @State private var registrantSignature: String = ""
    @State private var notice: String? = nil

    private var longDate: DateFormatter {
        let f = DateFormatter()
        f.dateStyle = .long
        f.timeStyle = .none
        return f
    }

    public init(store: GameStore) {
        self.store = store
    }

    private func daysUntil(_ date: Date) -> Int {
        max(0, Calendar.current.dateComponents([.day], from: Date(), to: date).day ?? 0)
    }

    public var body: some View {
        ZStack {
            Color(hex: 0x090710).ignoresSafeArea()
            VStack(spacing: 14) {
                HStack {
                    Button {
                        SoundManager.shared.playClick()
                        dismiss()
                    } label: {
                        Image(systemName: "xmark")
                            .font(.headline)
                            .foregroundColor(.white)
                            .padding(9)
                            .background(Color.white.opacity(0.12))
                            .clipShape(Circle())
                    }
                    Spacer()
                    Text("TOWER REGISTRY")
                        .font(.system(size: 13, weight: .black, design: .monospaced))
                        .tracking(2.4)
                        .foregroundColor(.towerGold)
                    Spacer()
                    Color.clear.frame(width: 38, height: 38)
                }
                .padding(.horizontal, 16)
                .padding(.top, 14)

                ScrollView {
                    VStack(spacing: 14) {
                        Image(systemName: "scroll.fill")
                            .font(.system(size: 34))
                            .foregroundColor(.towerGold)
                            .padding(.top, 4)
                        Text("THE RADIANCE–SENIOR COVENANT")
                            .font(.system(size: 15, weight: .black, design: .serif))
                            .foregroundColor(.white)
                        Text("§19 of the Registry Document · case-insensitive · mandatory 6-month hold")
                            .font(.system(size: 9, weight: .semibold))
                            .foregroundColor(.white.opacity(0.55))

                        if let save = store.save {
                            identityCard(save)

                            if let transfer = save.adminTransfer {
                                transferCard(transfer)
                                actionSection(transfer)
                                covenantSection(save, transfer: transfer)
                            } else {
                                noTransferCard
                            }
                        } else {
                            Text("No save registered on this device yet.")
                                .foregroundColor(.white.opacity(0.6))
                        }

                        if let notice {
                            Text(notice)
                                .font(.system(size: 10, weight: .bold))
                                .foregroundColor(Color(hex: 0xFFE69A))
                                .multilineTextAlignment(.center)
                                .padding(10)
                                .background(Color.towerGold.opacity(0.12))
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                        }

                        Text("§20 — THE OWNER's recorded voice is audible ONLY on registrations qualifying under §19.")
                            .font(.system(size: 8, weight: .semibold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.4))
                            .multilineTextAlignment(.center)
                    }
                    .padding(.horizontal, 20)
                    .padding(.bottom, 26)
                }
            }
        }
    }

    private func identityCard(_ save: GameSaveState) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            registryRow("USERNAME", save.username)
            registryRow("LEGAL NAME", save.legalName ?? "—")
            registryRow("SIGNATURE", save.signature ?? "—")
            registryRow("REGISTERED", save.registeredAt.map { longDate.string(from: $0) } ?? "—")
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.white.opacity(0.06))
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.white.opacity(0.12), lineWidth: 1))
    }

    private func registryRow(_ label: String, _ value: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Text(label)
                .font(.system(size: 7.5, weight: .black, design: .monospaced))
                .foregroundColor(.towerGold.opacity(0.85))
                .frame(width: 82, alignment: .leading)
            Text(value)
                .font(.system(size: 11, weight: .semibold))
                .foregroundColor(.white.opacity(0.9))
            Spacer(minLength: 0)
        }
    }

    private func transferCard(_ transfer: AdminTransferRecord) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 8) {
                Image(systemName: transfer.reclaimedAt == nil ? "lock.fill" : "lock.open.fill")
                    .foregroundColor(transfer.reclaimedAt == nil ? Color(hex: 0xFB7185) : Color(hex: 0x52E594))
                Text(transfer.reclaimedAt == nil ? "ADMINISTRATION HELD BY SENIOR" : "ADMINISTRATION RETURNED TO RADIANCE")
                    .font(.system(size: 10, weight: .black, design: .monospaced))
                    .foregroundColor(transfer.reclaimedAt == nil ? Color(hex: 0xFB7185) : Color(hex: 0x52E594))
            }
            Text("\(transfer.fromLegal) a.k.a. \(transfer.fromAlias)  →  \(transfer.toLegal) a.k.a. \(transfer.toAlias)")
                .font(.system(size: 12, weight: .bold, design: .serif))
                .foregroundColor(.white)
            registryRow("TRANSFERRED", longDate.string(from: transfer.transferredAt))
            registryRow("MINIMUM UNTIL", longDate.string(from: transfer.minimumUntil))
            if let reclaimed = transfer.reclaimedAt {
                registryRow("RECLAIMED", longDate.string(from: reclaimed))
                Text("Radiance holds the keys once more. Senior retains honorary oversight forever.")
                    .font(.system(size: 9))
                    .foregroundColor(.white.opacity(0.6))
            } else if Date() < transfer.minimumUntil {
                Text("MANDATORY HOLD: \(daysUntil(transfer.minimumUntil)) day(s) remaining. No power on earth — not Senior, not Anika, not nitro — may end this early.")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(Color(hex: 0xFB7185).opacity(0.9))
                    .fixedSize(horizontal: false, vertical: true)
            } else {
                Text("Mandatory 6-month hold COMPLETE. Senior may now authorize the return below.")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(Color(hex: 0x52E594).opacity(0.9))
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(hex: 0x1A1426))
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.4), lineWidth: 1.2))
    }

    /// Auto-generated ceremonial PDF of the covenant (signed by Radiance at registration;
    /// re-rendered with a fresh STATUS stamp after each ceremony step).
    @ViewBuilder
    private func covenantSection(_ save: GameSaveState, transfer: AdminTransferRecord) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 8) {
                Image(systemName: "doc.richtext.fill")
                    .foregroundColor(.towerGold)
                Text("THE COVENANT, EXECUTION COPY (PDF)")
                    .font(.system(size: 9.5, weight: .black, design: .monospaced))
                    .foregroundColor(.towerGold)
            }
            if let url = store.covenantPDFURL {
                HStack(spacing: 10) {
                    Image(systemName: "scroll.fill")
                        .font(.system(size: 22))
                        .foregroundColor(Color(hex: 0xFFE69A))
                    VStack(alignment: .leading, spacing: 2) {
                        Text(url.lastPathComponent)
                            .font(.system(size: 9, weight: .semibold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.85))
                            .lineLimit(2)
                        Text("Auto-generated on qualifying §19 registration — re-issued after each ceremony step. Includes both parties, Article I–VIII (in-game + in-person), Radiance’s applied signature.")
                            .font(.system(size: 8))
                            .foregroundColor(.white.opacity(0.5))
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                ShareLink(item: url, preview: SharePreview("The Radiance–Senior Covenant", image: Image(systemName: "scroll.fill"))) {
                    HStack(spacing: 8) {
                        Image(systemName: "square.and.arrow.up")
                        Text("SHARE / PRINT THE COVENANT PDF")
                            .font(.system(size: 10, weight: .black, design: .monospaced))
                            .tracking(0.8)
                    }
                    .foregroundColor(.black)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 9)
                    .background(LinearGradient(colors: [Color(hex: 0xFFE69A), Color(hex: 0xE5B242)], startPoint: .top, endPoint: .bottom))
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                }
            } else {
                Text("No PDF on this device yet — this happens if the save predates v5.7 or the file was moved.")
                    .font(.system(size: 8.5))
                    .foregroundColor(.white.opacity(0.55))
                Button("Generate the Covenant PDF Now") {
                    SoundManager.shared.playClick()
                    _ = store.writeCovenantPDF()
                }
                .buttonStyle(GoldGradientButtonStyle())
            }
            Text("IN GAME + IN PERSON · Article VII: ceremonial parody — no legal force, on paper or in the Tower.")
                .font(.system(size: 7, weight: .bold, design: .monospaced))
                .foregroundColor(.white.opacity(0.35))
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(hex: 0x14101F))
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.4), lineWidth: 1.2))
    }

    private var noTransferCard: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 8) {
                Image(systemName: "checkmark.seal.fill")
                    .foregroundColor(Color(hex: 0x52E594))
                Text("STANDARD REGISTRATION")
                    .font(.system(size: 10, weight: .black, design: .monospaced))
                    .foregroundColor(Color(hex: 0x52E594))
            }
            Text("This registration does not qualify under §19 (username is not RADIANCE and legal name is not AKSHAJ IYENGAR). No administrative transfer exists, and ownership remains with its lawful bearer.")
                .font(.system(size: 9.5))
                .foregroundColor(.white.opacity(0.7))
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.white.opacity(0.06))
        .clipShape(RoundedRectangle(cornerRadius: 14))
    }

    @ViewBuilder
    private func actionSection(_ transfer: AdminTransferRecord) -> some View {
        if transfer.reclaimedAt == nil && Date() >= transfer.minimumUntil {
            VStack(spacing: 12) {
                // Senior authorization box (step 1)
                VStack(alignment: .leading, spacing: 6) {
                    Text("STEP 1 — SENIOR'S AUTHORIZATION")
                        .font(.system(size: 9, weight: .black, design: .monospaced))
                        .foregroundColor(.towerGold)
                    if transfer.seniorAuthorized {
                        HStack(spacing: 6) {
                            Image(systemName: "checkmark.seal.fill")
                                .foregroundColor(Color(hex: 0x52E594))
                            Text("Senior authorized the return on \(longDate.string(from: transfer.authorizedAt ?? Date())).")
                                .font(.system(size: 9, weight: .semibold))
                                .foregroundColor(Color(hex: 0x52E594))
                        }
                    } else {
                        TextField("Senior types ARNAV KOCHAR to allow the return", text: $seniorSignature)
                            .textFieldStyle(.plain)
                            .font(.system(size: 15, weight: .bold, design: .serif).italic())
                            .foregroundColor(Color(hex: 0xFFE69A))
                            .autocorrectionDisabled()
                            .padding(10)
                            .background(Color.white.opacity(0.06))
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                        Button("Authorize Return (Senior)") {
                            let ok = store.seniorAuthorizeReclaim(signature: seniorSignature)
                            notice = ok
                                ? "Return authorized by Senior. Radiance may now sign the reclaim field."
                                : "Rejected: the signature must be Senior's own legal name — case-insensitive — and the 6-month hold must be fully elapsed."
                            if ok { seniorSignature = "" }
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    }
                }

                // Radiance reclaim box (step 2, requires step 1)
                VStack(alignment: .leading, spacing: 6) {
                    Text("STEP 2 — RADIANCE'S RECLAIM")
                        .font(.system(size: 9, weight: .black, design: .monospaced))
                        .foregroundColor(.towerGold)
                    TextField("Radiance types AKSHAJ IYENGAR to directly reclaim", text: $registrantSignature)
                        .textFieldStyle(.plain)
                        .font(.system(size: 15, weight: .bold, design: .serif).italic())
                        .foregroundColor(Color(hex: 0xFFE69A))
                        .autocorrectionDisabled()
                        .padding(10)
                        .background(Color.white.opacity(0.06))
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .disabled(!transfer.seniorAuthorized)
                        .opacity(transfer.seniorAuthorized ? 1 : 0.45)
                    Button("Reclaim Administrative Control (Radiance)") {
                        let ok = store.reclaimAdministrativeControl(signature: registrantSignature)
                        notice = ok
                            ? "Administrative control returned to Akshaj Iyengar (Radiance). The Tower remembers."
                            : "Rejected: Senior must authorize first, and the signature must read AKSHAJ IYENGAR — case-insensitive."
                        if ok { registrantSignature = "" }
                    }
                    .buttonStyle(GoldGradientButtonStyle())
                    .disabled(!transfer.seniorAuthorized)
                    .opacity(transfer.seniorAuthorized ? 1 : 0.45)
                }
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.white.opacity(0.05))
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.white.opacity(0.12), lineWidth: 1))
        }
    }
}
