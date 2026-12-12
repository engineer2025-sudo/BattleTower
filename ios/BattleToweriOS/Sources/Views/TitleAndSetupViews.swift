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

// MARK: - Procedural "City of Gold" Skyline (Canvas-drawn, seeded — no external art)

private struct SeededRand {
    var state: UInt64
    init(seed: UInt64) { self.state = seed }
    mutating func next() -> UInt64 {
        state = state &+ 0x9E3779B97F4A7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58476D1CE4E5B9
        z = (z ^ (z >> 27)) &* 0x94D049BB133111EB
        return z ^ (z >> 31)
    }
    mutating func unit() -> CGFloat { CGFloat(next() >> 11) / CGFloat(UInt64(1) << 53) }
    mutating func range(_ a: CGFloat, _ b: CGFloat) -> CGFloat { a + unit() * (b - a) }
}

private struct SkylineWindow {
    var dx: CGFloat          // 0..1 across the building width
    var dy: CGFloat          // 0..1 down the building body
    var phase: CGFloat       // flicker phase
    var speed: CGFloat       // flicker speed
    var lit: Bool
}

private struct SkylineBuilding {
    var x: CGFloat           // 0..1 across canvas width
    var w: CGFloat           // building width as fraction of canvas width
    var h: CGFloat           // building height in points (design space ~844)
    var roof: Int            // 0 flat · 1 stepped · 2 dome · 3 antenna fin
    var windows: [SkylineWindow]
}

private struct SkylineLayer {
    var buildings: [SkylineBuilding]
    var color: Color
    var windowColor: Color
    var seedHeights: Void
}

private enum Skylines {
    private static func layer(seed: UInt64, minH: CGFloat, maxH: CGFloat,
                              minW: CGFloat, maxW: CGFloat, density: CGFloat,
                              color: Color, windowColor: Color) -> SkylineLayer {
        var rng = SeededRand(seed: seed)
        var bs: [SkylineBuilding] = []
        var x: CGFloat = -0.06
        var guardCount = 0
        while x < 1.08 && guardCount < 64 {
            guardCount += 1
            let w = rng.range(minW, maxW)
            let h = rng.range(minH, maxH)
            let roofPool = [0, 0, 0, 1, 1, 2, 3]
            let roof = roofPool[Int(rng.next() % UInt64(roofPool.count))]
            var ws: [SkylineWindow] = []
            let cols = max(1, Int(w * 1100 / 16))
            let rows = max(2, Int(h / 26))
            for c in 0..<cols {
                for r in 0..<rows {
                    if rng.unit() < density {
                        ws.append(SkylineWindow(dx: (CGFloat(c) + 0.5) / CGFloat(cols),
                                                dy: (CGFloat(r) + 0.6) / CGFloat(rows),
                                                phase: rng.range(0, 6.2832),
                                                speed: rng.range(0.35, 1.5),
                                                lit: rng.unit() < 0.78))
                    }
                }
            }
            bs.append(SkylineBuilding(x: x, w: w, h: h, roof: roof, windows: ws))
            x += w + rng.range(0.012, 0.055)
        }
        return SkylineLayer(buildings: bs, color: color, windowColor: windowColor, seedHeights: ())
    }

    static let far = layer(seed: 11, minH: 90, maxH: 220, minW: 0.05, maxW: 0.115,
                           density: 0.16,
                           color: Color(hex: 0x241A38),
                           windowColor: Color(hex: 0x8F7BA8))
    static let mid = layer(seed: 29, minH: 130, maxH: 330, minW: 0.055, maxW: 0.12,
                           density: 0.20,
                           color: Color(hex: 0x1A1330),
                           windowColor: Color(hex: 0xD9B45A))
    static let near = layer(seed: 47, minH: 170, maxH: 420, minW: 0.07, maxW: 0.16,
                            density: 0.24,
                            color: Color(hex: 0x100C20),
                            windowColor: Color(hex: 0xFFD97A))
    static let stars: [(x: CGFloat, y: CGFloat, r: CGFloat, phase: CGFloat, speed: CGFloat)] = {
        var rng = SeededRand(seed: 99)
        return (0..<90).map { _ in
            (rng.unit(), rng.range(0.02, 0.42), rng.range(0.5, 1.5), rng.range(0, 6.2832), rng.range(0.5, 1.8))
        }
    }()
}

public struct ArtDecoCityBackdrop: View {
    public init() {}

    public var body: some View {
        GeometryReader { geo in
            let w = max(1, geo.size.width)
            let h = max(1, geo.size.height)
            let designScale = h / 844
            let horizon = h * 0.78          // skyline baseline
            let sunCenter = CGPoint(x: w / 2, y: h * 0.60)
            let sunRadius = min(w, h) * 0.30

            ZStack {
                // Dusk gradient sky — indigo to amber horizon
                LinearGradient(
                    stops: [
                        .init(color: Color(hex: 0x0B0716), location: 0.0),
                        .init(color: Color(hex: 0x241331), location: 0.30),
                        .init(color: Color(hex: 0x4A2135), location: 0.47),
                        .init(color: Color(hex: 0x8A4030), location: 0.545),
                        .init(color: Color(hex: 0xC96A2E), location: 0.60),
                        .init(color: Color(hex: 0xE9A83F), location: 0.645),
                        .init(color: Color(hex: 0xF5CF7A), location: 0.675),
                        .init(color: Color(hex: 0x7A3A22), location: 0.72),
                        .init(color: Color(hex: 0x1A1024), location: 0.82),
                        .init(color: Color(hex: 0x0B0716), location: 1.0),
                    ],
                    startPoint: .top,
                    endPoint: .bottom
                )

                TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { timeline in
                    let t = timeline.date.timeIntervalSinceReferenceDate
                    Canvas { context, size in
                        let wF = size.width
                        let hF = size.height
                        let horizonF = hF * 0.78

                        // ——— Stars (upper sky only)
                        for star in Skylines.stars {
                            let tw = 0.55 + 0.45 * sin(t * star.speed + star.phase)
                            let r = star.r * (0.7 + 0.5 * tw)
                            let rect = CGRect(x: star.x * wF - r, y: star.y * hF - r, width: r * 2, height: r * 2)
                            context.fill(Path(ellipseIn: rect), with: .color(.white.opacity(Double(0.28 + 0.62 * tw))))
                        }

                        // ——— The giant City of Gold sun, breathing slowly
                        let pulse = 1 + 0.025 * sin(t * 0.45)
                        let sr = sunRadius * pulse
                        var sunCircle = Path()
                        sunCircle.addEllipse(in: CGRect(x: sunCenter.x - sr, y: sunCenter.y - sr, width: sr * 2, height: sr * 2))
                        let sunGrad = Gradient(stops: [
                            .init(color: Color.white, location: 0.0),
                            .init(color: Color(hex: 0xFFF3C4), location: 0.30),
                            .init(color: Color(hex: 0xFFD053), location: 0.55),
                            .init(color: Color(hex: 0xE8923A), location: 0.78),
                            .init(color: Color(hex: 0xE8923A).opacity(0), location: 1.0),
                        ])
                        context.fill(sunCircle, with: .radialGradient(sunGrad, center: sunCenter, startRadius: 0, endRadius: sr))

                        // ——— Skyline layers, far → near
                        func drawLayer(_ layer: SkylineLayer, flickerWindow: Bool) {
                            for b in layer.buildings {
                                let bw = b.w * wF
                                let bx = b.x * wF
                                let bh = b.h * designScale
                                let by = horizonF - bh
                                // body
                                var body = Path()
                                body.addRect(CGRect(x: bx, y: by, width: bw, height: bh))
                                // roof treatments — art-deco silhouettes
                                switch b.roof {
                                case 1: // stepped ziggurat top
                                    let stepW = bw * 0.22
                                    body.addRect(CGRect(x: bx + bw * 0.5 - stepW / 2, y: by - 10 * designScale, width: stepW, height: 10 * designScale))
                                    let stepW2 = bw * 0.12
                                    body.addRect(CGRect(x: bx + bw * 0.5 - stepW2 / 2, y: by - 18 * designScale, width: stepW2, height: 9 * designScale))
                                case 2: // dome
                                    let domeR = bw * 0.32
                                    var dome = Path()
                                    dome.addArc(center: CGPoint(x: bx + bw / 2, y: by), radius: domeR, startAngle: .degrees(180), endAngle: .degrees(360), clockwise: false)
                                    body.addPath(dome)
                                case 3: // antenna fin
                                    let finHalf = bw * 0.05
                                    body.addRect(CGRect(x: bx + bw * 0.5 - finHalf, y: by - 26 * designScale, width: finHalf * 2, height: 14 * designScale))
                                default: break
                                }
                                context.fill(body, with: .color(layer.color))

                                // windows — a city that never sleeps
                                if !b.windows.isEmpty {
                                    for win in b.windows {
                                        let wx = bx + win.dx * bw
                                        let wy = by + win.dy * bh
                                        let ww: CGFloat = 2.0 * designScale + 1.2
                                        let wh: CGFloat = 2.6 * designScale + 1.4
                                        let rect = CGRect(x: wx - ww / 2, y: wy - wh / 2, width: ww, height: wh)
                                        if win.lit {
                                            let a: CGFloat = flickerWindow
                                                ? 0.55 + 0.45 * sin(t * win.speed + win.phase)
                                                : 0.75
                                            context.fill(Path(rect), with: .color(layer.windowColor.opacity(Double(max(0.18, a)))))
                                        } else {
                                            context.fill(Path(rect), with: .color(Color(hex: 0x05030A).opacity(0.7)))
                                        }
                                    }
                                }
                            }
                        }
                        drawLayer(Skylines.far, flickerWindow: false)
                        drawLayer(Skylines.mid, flickerWindow: true)

                        // ——— The Battle Tower itself (center, hero spire)
                        let towerBaseW = wF * 0.185
                        let towerX = wF * 0.5
                        let t1 = 120 * designScale, t2 = 88 * designScale, t3 = 64 * designScale
                        let base1 = horizonF, base2 = horizonF - t1, base3 = horizonF - t1 - t2
                        var tower = Path()
                        tower.addRect(CGRect(x: towerX - towerBaseW / 2, y: base2, width: towerBaseW, height: t1))
                        let w2 = towerBaseW * 0.72
                        tower.addRect(CGRect(x: towerX - w2 / 2, y: base3, width: w2, height: t2))
                        let w3 = towerBaseW * 0.48
                        tower.addRect(CGRect(x: towerX - w3 / 2, y: base3 - t3, width: w3, height: t3))
                        // crown tiers
                        let w4 = towerBaseW * 0.26
                        tower.addRect(CGRect(x: towerX - w4 / 2, y: base3 - t3 - 26 * designScale, width: w4, height: 26 * designScale))
                        context.fill(tower, with: .color(Color(hex: 0x0C0918)))

                        // gold pinstripes on the tower edges
                        var pinstripes = Path()
                        pinstripes.move(to: CGPoint(x: towerX - towerBaseW / 2 + 3, y: base2 + 6))
                        pinstripes.addLine(to: CGPoint(x: towerX - towerBaseW / 2 + 3, y: base1))
                        pinstripes.move(to: CGPoint(x: towerX + towerBaseW / 2 - 3, y: base2 + 6))
                        pinstripes.addLine(to: CGPoint(x: towerX + towerBaseW / 2 - 3, y: base1))
                        pinstripes.move(to: CGPoint(x: towerX - w2 / 2 + 2, y: base3 + 4))
                        pinstripes.addLine(to: CGPoint(x: towerX - w2 / 2 + 2, y: base2))
                        pinstripes.move(to: CGPoint(x: towerX + w2 / 2 - 2, y: base3 + 4))
                        pinstripes.addLine(to: CGPoint(x: towerX + w2 / 2 - 2, y: base2))
                        context.stroke(pinstripes, with: .color(Color.towerGold.opacity(0.5)), style: StrokeStyle(lineWidth: 1.4))

                        // spire + antenna
                        let spireTop = base3 - t3 - 26 * designScale - 88 * designScale
                        var spire = Path()
                        spire.move(to: CGPoint(x: towerX, y: spireTop))
                        spire.addLine(to: CGPoint(x: towerX - w4 * 0.42, y: base3 - t3 - 26 * designScale))
                        spire.addLine(to: CGPoint(x: towerX + w4 * 0.42, y: base3 - t3 - 26 * designScale))
                        spire.closeSubpath()
                        context.fill(spire, with: .color(Color(hex: 0x0C0918)))
                        var antenna = Path()
                        antenna.move(to: CGPoint(x: towerX, y: spireTop))
                        antenna.addLine(to: CGPoint(x: towerX, y: spireTop - 22 * designScale))
                        context.stroke(antenna, with: .color(Color(hex: 0x0C0918)), style: StrokeStyle(lineWidth: 2.4))

                        let tip = CGPoint(x: towerX, y: spireTop - 22 * designScale)

                        // ——— Beacon: rotating searchlight fan from the spire tip
                        let sweep = CGFloat(sin(t * 0.34)) * 0.62
                        for sign in [CGFloat(-1), CGFloat(1)] {
                            let ang = sweep * sign
                            var beam = Path()
                            beam.move(to: tip)
                            let spread: CGFloat = 0.16
                            beam.addLine(to: CGPoint(x: tip.x + sin(ang - spread) * hF * 0.9, y: tip.y - cos(ang - spread) * hF * 0.9))
                            beam.addLine(to: CGPoint(x: tip.x + sin(ang + spread) * hF * 0.9, y: tip.y - cos(ang + spread) * hF * 0.9))
                            beam.closeSubpath()
                            context.blendMode = .plusLighter
                            context.fill(beam, with: .color(Color(hex: 0xFFE98A).opacity(0.16)))
                            context.blendMode = .normal
                        }

                        // tower windows (hero grid, warm gold)
                        let towerWinCols = 3
                        var tierIdx = 0
                        for (tw, tBase, tH) in [(towerBaseW, base2, t1), (w2, base3, t2), (w3, base3 - t3, t3)] as [(CGFloat, CGFloat, CGFloat)] {
                            tierIdx += 1
                            let cols = tierIdx == 1 ? 4 : (tierIdx == 2 ? 3 : 2)
                            let rows = max(2, Int(tH / 26))
                            for c in 0..<cols {
                                for r in 0..<rows {
                                    let rngV = Double((c * 37 + r * 61 + tierIdx * 13) % 97) / 97.0
                                    if rngV < 0.30 { continue } // some dark
                                    let phase = CGFloat(rngV * 6.2832)
                                    let a = 0.6 + 0.4 * sin(t * 0.9 + phase)
                                    let wwx: CGFloat = 5 * designScale
                                    let hwx: CGFloat = 7 * designScale
                                    let wx = towerX - tw / 2 + tw * (CGFloat(c) + 0.5) / CGFloat(cols)
                                    let wy = tBase + tH * (CGFloat(r) + 0.6) / CGFloat(rows)
                                    context.fill(Path(CGRect(x: wx - wwx / 2, y: wy - hwx / 2, width: wwx, height: hwx)),
                                                 with: .color(Color(hex: 0xFFD97A).opacity(Double(max(0.25, a)))))
                                }
                            }
                        }
                        _ = towerWinCols

                        // the beacon orb on the spire tip — white-hot
                        let orbR = 5.2 * designScale * (1 + 0.3 * sin(t * 2.1))
                        var orb = Path()
                        orb.addEllipse(in: CGRect(x: tip.x - orbR, y: tip.y - orbR, width: orbR * 2, height: orbR * 2))
                        context.blendMode = .plusLighter
                        context.fill(orb, with: .color(Color(hex: 0xFFF6C8)))
                        let halo = orbR * 4.4
                        var haloPath = Path()
                        haloPath.addEllipse(in: CGRect(x: tip.x - halo, y: tip.y - halo, width: halo * 2, height: halo * 2))
                        let haloGrad = Gradient(stops: [
                            .init(color: Color(hex: 0xFFE98A).opacity(0.75), location: 0.0),
                            .init(color: Color(hex: 0xFFE98A).opacity(0.0), location: 1.0),
                        ])
                        context.fill(haloPath, with: .radialGradient(haloGrad, center: tip, startRadius: 0, endRadius: halo))
                        context.blendMode = .normal

                        // ——— Flanking rooftop searchlights (slow counter-sweeps)
                        for side in [CGFloat(-1), CGFloat(1)] {
                            let base = CGPoint(x: towerX + side * wF * 0.36, y: horizonF - 120 * designScale)
                            let ang = CGFloat(sin(t * 0.22 + (side > 0 ? 1.7 : 0))) * 0.5
                            var beam = Path()
                            beam.move(to: base)
                            let spread: CGFloat = 0.09
                            beam.addLine(to: CGPoint(x: base.x + sin(ang * side - spread) * hF, y: base.y - abs(cos(ang * side - spread)) * hF))
                            beam.addLine(to: CGPoint(x: base.x + sin(ang * side + spread) * hF, y: base.y - abs(cos(ang * side + spread)) * hF))
                            beam.closeSubpath()
                            context.blendMode = .plusLighter
                            context.fill(beam, with: .color(Color(hex: 0xBFE6FF).opacity(0.10)))
                            context.blendMode = .normal
                        }

                        // ——— Ground haze at the skyline base
                        let hazeH: CGFloat = 60 * designScale
                        let haze = Gradient(stops: [
                            .init(color: Color(hex: 0xE9A83F).opacity(0.0), location: 0.0),
                            .init(color: Color(hex: 0xE9A83F).opacity(0.35), location: 0.55),
                            .init(color: Color(hex: 0xE9A83F).opacity(0.0), location: 1.0),
                        ])
                        var hazeRect = Path()
                        hazeRect.addRect(CGRect(x: 0, y: horizonF - hazeH / 2, width: wF, height: hazeH))
                        context.fill(hazeRect, with: .linearGradient(haze, startPoint: CGPoint(x: 0, y: horizonF - hazeH / 2), endPoint: CGPoint(x: 0, y: horizonF + hazeH / 2)))
                    }
                }

                // Bottom vignette so UI stays readable
                LinearGradient(colors: [.clear, Color.black.opacity(0.28), Color.black.opacity(0.72)], startPoint: .top, endPoint: .bottom)
                    .opacity(0.9)
            }
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
    }
}

// MARK: - Luxury Art-Deco Title Screen (Procedural City of Gold backdrop)

public struct TitleScreenView: View {
    @ObservedObject var store: GameStore
    @State private var pulseStart = false
    @State private var showRegistry = false

    public init(store: GameStore) {
        self.store = store
    }

    public var body: some View {
        ZStack {
            ArtDecoCityBackdrop()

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
                    Text("AUREL PROVINCE · EST. THE FIRST ROLL")
                        .font(.system(size: 7, weight: .bold, design: .monospaced))
                        .tracking(1.4)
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
                        .foregroundColor(Color(hex: 0xFFC46B).opacity(0.95))
                        .multilineTextAlignment(.center)
                }

                Spacer()

                // How to enter — three plaques
                HStack(spacing: 8) {
                    howToPlaque(num: "Ⅰ", title: "REGISTER", detail: "Sign the Registry first")
                    howToPlaque(num: "Ⅱ", title: "ROLL", detail: "1–100 for your Vice")
                    howToPlaque(num: "Ⅲ", title: "ASCEND", detail: "10 gilded floors")
                }
                .padding(.horizontal, 18)
                .padding(.bottom, 10)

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
                        Text("v6.0 · BUILD 60")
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

    private func howToPlaque(num: String, title: String, detail: String) -> some View {
        VStack(spacing: 3) {
            Text(num)
                .font(.system(size: 12, weight: .black, design: .serif))
                .foregroundColor(.towerGold)
            Text(title)
                .font(.system(size: 9, weight: .black, design: .monospaced))
                .tracking(1.4)
                .foregroundColor(.white.opacity(0.92))
            Text(detail)
                .font(.system(size: 6.5, weight: .medium))
                .foregroundColor(.white.opacity(0.5))
                .multilineTextAlignment(.center)
                .lineLimit(2)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 7)
        .padding(.horizontal, 4)
        .background(Color.black.opacity(0.62))
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.towerGold.opacity(0.4), lineWidth: 1))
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

            TextField("Battle Tower username", text: $username)
                .textFieldStyle(.plain)
                .font(.system(size: 17, weight: .bold))
                .foregroundColor(.white)
                .autocorrectionDisabled()
                .padding(12)
                .background(Color.white.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.towerGold.opacity(0.5), lineWidth: 1.2))
                .frame(maxWidth: 430)

            TextField("Legal name (first and last)", text: $legalName)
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
                        .foregroundColor(.white.opacity(0.82))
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
                            .font(.system(size: 7, weight: .semibold, design: .monospaced))
                            .foregroundColor(.white.opacity(0.55))
                        ForEach(legalTermsDocument, id: \.self) { clause in
                            Text(clause)
                                .font(.system(size: 8.5))
                                .fontWeight(.regular)
                                .foregroundColor(.white.opacity(0.78))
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
                        Text("I HAVE READ, UNDERSTOOD AND AGREE TO ALL TWENTY-SIX (26) SECTIONS OF THE REGISTRY DOCUMENT.")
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
                        Text("\(username.trimmingCharacters(in: .whitespaces).isEmpty ? "New Legend" : username) · \(sp.name)")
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
    @State private var partyTwoSignature: String = ""
    @State private var ownerSignature: String = ""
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
                                inPersonSignatureSection(save)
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
        .onAppear {
            if partyTwoSignature.isEmpty { partyTwoSignature = store.save?.partyTwoSignature ?? "" }
            if ownerSignature.isEmpty { ownerSignature = store.save?.ownerSignature ?? "" }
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
                HStack(spacing: 8) {
                    Image(systemName: "folder.fill")
                    Text("FILES → ON MY IPHONE → BATTLE TOWER → \(url.lastPathComponent)")
                        .font(.system(size: 8, weight: .bold, design: .monospaced))
                        .foregroundColor(.black)
                        .lineLimit(2)
                        .minimumScaleFactor(0.7)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 9)
                .background(LinearGradient(colors: [Color(hex: 0xFFE69A), Color(hex: 0xE5B242)], startPoint: .top, endPoint: .bottom))
                .clipShape(RoundedRectangle(cornerRadius: 10))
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

    /// In-person execution blocks for Party 2 (Developer a.k.a. "Senior") and THE OWNER.
    /// Typing here IS the signature (§21); stamping re-issues the Covenant PDF with these applied.
    @ViewBuilder
    private func inPersonSignatureSection(_ save: GameSaveState) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 8) {
                Image(systemName: "signature")
                    .foregroundColor(.towerGold)
                Text("EXECUTION IN PERSON — PARTY 2 & THE OWNER")
                    .font(.system(size: 9, weight: .black, design: .monospaced))
                    .foregroundColor(.towerGold)
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
            }
            Text("Typing a name here IS the signature (§21). Stamping saves it into the Execution Copy and re-issues the PDF — the same file you share via Files → On My iPhone → Battle Tower.")
                .font(.system(size: 8))
                .foregroundColor(.white.opacity(0.55))
                .fixedSize(horizontal: false, vertical: true)

            inPersonSignatureField(
                label: "PARTY 2 · DEVELOPER — ARNAV KOCHAR a.k.a. SENIOR",
                placeholder: "Type Party 2's / the Developer's signature",
                text: $partyTwoSignature,
                stamped: save.partyTwoSignature,
                stampedAt: save.partyTwoSignedAt
            )
            inPersonSignatureField(
                label: "THE OWNER · OPTIONAL COUNTERSIGN",
                placeholder: "Type THE OWNER's countersign",
                text: $ownerSignature,
                stamped: save.ownerSignature,
                stampedAt: save.ownerSignedAt
            )

            Button("Stamp & Re-Issue the Covenant PDF") {
                SoundManager.shared.playClick()
                store.stampCovenantSignatures(partyTwo: partyTwoSignature, owner: ownerSignature)
                notice = "Stamped into the Execution Copy. Files → On My iPhone → Battle Tower."
            }
            .buttonStyle(GoldGradientButtonStyle())
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(hex: 0x14101F))
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.4), lineWidth: 1.2))
    }

    private func inPersonSignatureField(label: String, placeholder: String, text: Binding<String>, stamped: String?, stampedAt: Date?) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(.system(size: 7.5, weight: .black, design: .monospaced))
                .foregroundColor(.white.opacity(0.6))
                .lineLimit(1)
                .minimumScaleFactor(0.7)
            TextField(placeholder, text: text)
                .textFieldStyle(.plain)
                .font(.system(size: 18, weight: .medium, design: .serif).italic())
                .foregroundColor(Color(hex: 0xFFE69A))
                .autocorrectionDisabled()
                .padding(.horizontal, 12)
                .padding(.top, 6)
                .padding(.bottom, 4)
            Rectangle()
                .fill(Color.towerGold.opacity(0.6))
                .frame(height: 1.5)
                .padding(.horizontal, 12)
            HStack {
                Text(stamped != nil ? "STAMPED ✓" : "UNSIGNED")
                    .font(.system(size: 7, weight: .black, design: .monospaced))
                    .foregroundColor(stamped != nil ? Color(hex: 0x52E594) : .white.opacity(0.4))
                if let stamped, let stampedAt {
                    Text("· \(stamped) · \(longDate.string(from: stampedAt))")
                        .font(.system(size: 7, weight: .semibold))
                        .foregroundColor(.white.opacity(0.45))
                        .lineLimit(1)
                        .minimumScaleFactor(0.75)
                }
                Spacer()
            }
            .padding(.horizontal, 12)
            .padding(.bottom, 2)
        }
        .background(Color.white.opacity(0.05))
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(stamped != nil ? Color(hex: 0x52E594).opacity(0.5) : Color.towerGold.opacity(0.3), lineWidth: 1))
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
