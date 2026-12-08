import SwiftUI

// MARK: - Luxury Art-Deco Title Screen (Live Metal 3D City Backdrop!)

public struct TitleScreenView: View {
    @ObservedObject var store: GameStore

    public var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color.black.opacity(0.25), Color.black.opacity(0.76)],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            VStack(spacing: 14) {
                Spacer()

                Text("NATIVE iOS · APPLE METAL · 60 FPS")
                    .font(.system(size: 10, weight: .black, design: .monospaced))
                    .tracking(2.5)
                    .foregroundColor(.towerGold)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 5)
                    .background(Color.black.opacity(0.65))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(Color.towerGold.opacity(0.45), lineWidth: 1))

                Text("BATTLE TOWER")
                    .font(.system(size: 44, weight: .black, design: .serif))
                    .foregroundStyle(
                        LinearGradient(colors: [Color(hex: 0xFFF3C4), Color.towerGold, Color(hex: 0xC99028)], startPoint: .top, endPoint: .bottom)
                    )
                    .shadow(color: .black.opacity(0.8), radius: 10, y: 4)

                Text("CITY OF GOLD")
                    .font(.system(size: 13, weight: .bold, design: .rounded))
                    .tracking(5)
                    .foregroundColor(.white.opacity(0.85))

                // Strictly the 7 user-given characters ONLY
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(CanonicalData.npcs) { npc in
                            VStack(spacing: 4) {
                                BundledPortrait(filename: npc.portraitFilename, size: 46, cornerRadius: 12, borderColor: Color(hex: npc.accentHex))
                                Text(npc.name.replacingOccurrences(of: "Gentleman ", with: ""))
                                    .font(.system(size: 9, weight: .bold))
                                    .foregroundColor(.white.opacity(0.85))
                                    .lineLimit(1)
                            }
                            .frame(width: 58)
                        }
                    }
                    .padding(.horizontal, 20)
                }
                .padding(.top, 4)

                HStack(spacing: 12) {
                    if store.hasSavedGame, let existing = store.save {
                        Button {
                            store.continueSavedGame()
                        } label: {
                            HStack(spacing: 6) {
                                Image(systemName: "play.fill")
                                Text("Continue · \(existing.username)")
                            }
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    }

                    Button {
                        SoundManager.shared.playClick()
                        store.screen = .setup
                    } label: {
                        HStack(spacing: 6) {
                            Image(systemName: "sparkles")
                            Text(store.hasSavedGame ? "New Game" : "Enter City of Gold")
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
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.65), lineWidth: 1.2))
                    }
                }
                .padding(.top, 6)

                Text("23 Real-Time Fakémon · Weak Pokédollars (₽) · 1 TB RAM Ancient Sword · Anika Series")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundColor(.white.opacity(0.58))
                    .multilineTextAlignment(.center)
                    .padding(.bottom, 16)
            }
            .padding(.horizontal, 16)
        }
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
                        if step > 1 { step -= 1 } else { store.screen = .title }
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
                            step += 1
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    } else {
                        Button("🚀 Launch Into City of Gold") {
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
