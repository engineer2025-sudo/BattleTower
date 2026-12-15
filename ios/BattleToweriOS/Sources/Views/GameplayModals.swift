import SwiftUI

// MARK: - Root Sheet Router

public struct ActiveSheetRouter: View {
    public let sheet: ActiveSheet
    @ObservedObject var store: GameStore

    public var body: some View {
        NavigationStack {
            Group {
                switch sheet {
                case .phone: PhoneMenuView(store: store)
                case .dialogue(let npcID): DialogueSheetView(npcID: npcID, store: store)
                case .boutique: BoutiqueSheetView(store: store)
                case .mart: MartSheetView(store: store)
                case .casino: CasinoSheetView(store: store)
                case .tower: TowerSheetView(store: store)
                case .squad: SquadSheetView(store: store)
                case .anikaSeries: AnikaSeriesSheetView(store: store)
                case .codex: CodexSheetView(store: store)
                case .graphics: GraphicsSheetView(store: store)
                }
            }
            .background(Color.towerBg.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button {
                        SoundManager.shared.playClick()
                        store.activeSheet = nil
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .font(.title3)
                            .foregroundColor(.white.opacity(0.75))
                    }
                }
            }
        }
        .preferredColorScheme(.dark)
        .onAppear {
            if case .casino = sheet { SoundManager.shared.playBundledTheme(file: "score-a-chill-fever", ext: "mp3") }
        }
        .onDisappear {
            if case .casino = sheet { SoundManager.shared.stopBundledTheme() }
        }
    }
}

// MARK: - 1. AurumOS Phone Quick Launcher

private struct PhoneMenuView: View {
    @ObservedObject var store: GameStore

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                if let s = store.save {
                    GlassCard {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("AURUM OS · \(s.username.uppercased())")
                                    .font(.system(size: 11, weight: .black, design: .monospaced))
                                    .foregroundColor(.towerGold)
                                Text(PokeCurrency.format(s.pokedollars))
                                    .font(.system(size: 14, weight: .black, design: .monospaced))
                                    .foregroundColor(.white)
                                Text("Dex \(s.dexCaught.count)/23 · Pokédollars only")
                                    .font(.system(size: 10))
                                    .foregroundColor(.white.opacity(0.6))
                            }
                            Spacer()
                        }
                        .padding(14)
                    }
                }

                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                    tile("🏛️ Battle Tower", "10 Floors · ₽25M", .towerGold) { store.activeSheet = .tower }
                    tile("⚔️ Vice Mart", "1 TB RAM Sword", .towerEmerald) { store.activeSheet = .mart }
                    tile("👗 La Boutique", "Radiance · 5 Tees", .towerPink) { store.activeSheet = .boutique }
                    tile("🎰 El Dorado", "Slots · 21 · Wheel", .red) { store.activeSheet = .casino }
                    tile("🐉 Squad & Evo", "Ace 2.25× STAB", .towerCyan) { store.activeSheet = .squad }
                    tile("📘 T.O.W.E.R. Codex", "Classes & Exam", .purple) { store.activeSheet = .codex }
                    tile("🎬 Anika Series", "6 Episodes · ₽54M", .towerPink) { store.activeSheet = .anikaSeries }
                    tile("🏁 Car's Race", "12-Gate Prix", .orange) {
                        store.activeSheet = nil
                        store.onSceneStartRace?()
                    }
                    tile("👑 Summon OWNER", "Play Voice Clip", .towerGold) { store.triggerOwnerSummon() }
                    tile("🚨 Call Anika", "Yells AKSHAJ!!", .pink) {
                        store.activeSheet = nil
                        store.onSceneStartAnikaChase?(true)
                    }
                    tile("💚 Free Heal", "Cure Anika Virus", .towerEmerald) {
                        store.healSquadAndCure(source: "AurumOS Tele-Clinic")
                    }
                    tile("⚡ 60 FPS Studio", "Metal & Thermal", .cyan) { store.activeSheet = .graphics }
                }

                // Quick Talk to any of the 7 user-given NPCs
                VStack(alignment: .leading, spacing: 8) {
                    Text("CITY CONTACTS (7 CANONICAL NPCs)")
                        .font(.system(size: 10, weight: .black, design: .monospaced))
                        .foregroundColor(.white.opacity(0.6))
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(CanonicalData.npcs) { npc in
                                Button {
                                    if npc.id == .theOwner {
                                        store.triggerOwnerSummon()
                                    } else {
                                        store.activeSheet = .dialogue(npc.id)
                                    }
                                } label: {
                                    VStack(spacing: 4) {
                                        BundledPortrait(filename: npc.portraitFilename, size: 52, cornerRadius: 14, borderColor: Color(hex: npc.accentHex))
                                        Text(npc.name.replacingOccurrences(of: "Gentleman ", with: ""))
                                            .font(.system(size: 10, weight: .bold))
                                            .foregroundColor(.white)
                                            .lineLimit(1)
                                    }
                                    .frame(width: 72)
                                }
                            }
                        }
                    }
                }
                .padding(.top, 4)
            }
            .padding(16)
        }
        .navigationTitle("AurumOS Phone")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func tile(_ title: String, _ sub: String, _ color: Color, action: @escaping () -> Void) -> some View {
        Button {
            SoundManager.shared.playClick()
            action()
        } label: {
            HStack(spacing: 8) {
                phoneTileIcon(for: title)
                VStack(alignment: .leading, spacing: 3) {
                    Text(title.replacingOccurrences(of: #"^[^ ]+\s+"#, with: "", options: .regularExpression))
                        .font(.system(size: 13, weight: .black))
                        .foregroundColor(.white)
                    Text(sub).font(.system(size: 10, weight: .semibold)).foregroundColor(color)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(12)
            .background(color.opacity(0.14))
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(color.opacity(0.45), lineWidth: 1))
        }
    }

    private func phoneTileIcon(for title: String) -> OpenSourceUIIcon {
        switch title {
        case let t where t.contains("Battle Tower"):
            return OpenSourceUIIcon("structure_tower", subdirectory: "board64", size: 24, tint: .towerGold, fallbackSystemName: "building.columns")
        case let t where t.contains("Vice Mart"):
            return OpenSourceUIIcon("shoppingCart", subdirectory: "gameWhite2x", size: 24, tint: .towerEmerald, fallbackSystemName: "cart")
        case let t where t.contains("La Boutique"):
            return OpenSourceUIIcon("tag_1", subdirectory: "board64", size: 24, tint: .towerPink, fallbackSystemName: "tag")
        case let t where t.contains("El Dorado"):
            return OpenSourceUIIcon("spinner", subdirectory: "board64", size: 24, tint: .towerGold, fallbackSystemName: "circle")
        case let t where t.contains("Squad"):
            return OpenSourceUIIcon("character", subdirectory: "board64", size: 24, tint: .towerCyan, fallbackSystemName: "person.3")
        case let t where t.contains("Codex"):
            return OpenSourceUIIcon("book_open", subdirectory: "board64", size: 24, tint: .purple, fallbackSystemName: "book")
        case let t where t.contains("Anika Series"):
            return OpenSourceUIIcon("movie", subdirectory: "gameWhite2x", size: 24, tint: .towerPink, fallbackSystemName: "film")
        case let t where t.contains("Car's Race"):
            return OpenSourceUIIcon("flag_triangle", subdirectory: "board64", size: 24, tint: .orange, fallbackSystemName: "flag")
        case let t where t.contains("Summon OWNER"):
            return OpenSourceUIIcon("crown_a", subdirectory: "board64", size: 24, tint: .towerGold, fallbackSystemName: "crown")
        case let t where t.contains("Call Anika"):
            return OpenSourceUIIcon("skull", subdirectory: "board64", size: 24, tint: .towerPink, fallbackSystemName: "exclamationmark.triangle")
        case let t where t.contains("Free Heal"):
            return OpenSourceUIIcon("flask_full", subdirectory: "board64", size: 24, tint: .towerEmerald, fallbackSystemName: "cross.case")
        case let t where t.contains("60 FPS Studio"):
            return OpenSourceUIIcon("gear", subdirectory: "gameWhite2x", size: 24, tint: .cyan, fallbackSystemName: "gearshape")
        default:
            return OpenSourceUIIcon("gamepad", subdirectory: "gameWhite2x", size: 24, tint: .white, fallbackSystemName: "gamecontroller")
        }
    }
}

// MARK: - 2. Character Dialogue (with Funny Dialogue Line Cycler!)

private struct DialogueSheetView: View {
    let npcID: NpcID
    @ObservedObject var store: GameStore
    @State private var quipIndex: Int? = nil
    @State private var tipIndex: Int? = nil

    var body: some View {
        let npc = CanonicalData.npc(npcID)
        let elegance = store.save.map { CanonicalData.eleganceScore(for: $0.outfit) } ?? 0
        let canClaimFabian = npcID == .fabian && elegance >= TowerCanonRules.fabianEleganceThreshold && store.save?.impressedFabian == false

        let speech: String = {
            if let q = quipIndex, npc.funnyQuips.indices.contains(q) { return npc.funnyQuips[q] }
            if let t = tipIndex, npc.tips.indices.contains(t) { return npc.tips[t] }
            if canClaimFabian {
                return "By Jove! An Elegance Score of \(elegance)%! Radiance truly outdid herself. Accept this absurd duffel bag of ₽3,500,000 Pokédollars!"
            }
            return npc.greeting
        }()

        ScrollView {
            VStack(spacing: 14) {
                HStack(spacing: 14) {
                    BundledPortrait(filename: npc.portraitFilename, size: 84, cornerRadius: 20, borderColor: Color(hex: npc.accentHex))
                    VStack(alignment: .leading, spacing: 4) {
                        Text(npc.name)
                            .font(.system(size: 24, weight: .black, design: .serif))
                            .foregroundColor(.white)
                        Text(npc.role)
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(Color(hex: npc.accentHex))
                        if npc.canBattle {
                            Text("Duel Lv.\(npc.recommendedLevel) · Reward \(PokeCurrency.formatCompact(npc.rewardPoke))")
                                .font(.system(size: 10, design: .monospaced))
                                .foregroundColor(.white.opacity(0.65))
                        }
                    }
                    Spacer()
                }

                GlassCard(borderColor: Color(hex: npc.accentHex)) {
                    Text("“\(speech)”")
                        .font(.system(size: 15, weight: .medium))
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(16)
                }

                if canClaimFabian {
                    Button("🎩 Claim Fabian's ₽3,500,000 Style Gift!") {
                        store.claimFabianEleganceGift()
                    }
                    .buttonStyle(GoldGradientButtonStyle())
                }

                VStack(spacing: 9) {
                    if npc.canBattle {
                        Button {
                            store.startNpcBattle(npcID)
                        } label: {
                            HStack {
                                Image(systemName: "bolt.fill")
                                Text("Challenge \(npc.name) · Win \(PokeCurrency.formatCompact(npc.rewardPoke))")
                            }
                            .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    }

                    // Contextual shortcut
                    switch npc.shortcut {
                    case .anikaChase:
                        Button("🏃 Say \"I'm NOT Akshaj!\" (Start Live Chase!)") {
                            store.activeSheet = nil
                            store.onSceneStartAnikaChase?(false)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(12)
                        .background(Color.pink.opacity(0.32))
                        .foregroundColor(.white)
                        .font(.system(size: 13, weight: .black))
                        .clipShape(RoundedRectangle(cornerRadius: 14))

                        Button("🎬 Open The Anika Series (₽54,000,000)") {
                            store.activeSheet = .anikaSeries
                        }
                        .frame(maxWidth: .infinity)
                        .padding(11)
                        .background(Color.towerGold.opacity(0.18))
                        .foregroundColor(.towerGold)
                        .font(.system(size: 12, weight: .bold))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    case .ownerGreet:
                        Button("👑 Play THE OWNER's Voice Recording") {
                            store.triggerOwnerSummon()
                        }
                        .buttonStyle(GoldGradientButtonStyle())
                    case .boutique:
                        shortcutBtn("👗 Browse La Boutique") { store.activeSheet = .boutique }
                    case .casino:
                        shortcutBtn("🎰 Enter El Dorado Casino") { store.activeSheet = .casino }
                    case .mart:
                        shortcutBtn("⚔️ Open Vice Mart & Ancient Armory") { store.activeSheet = .mart }
                        shortcutBtn("💚 Free Heal & Cure Anika Virus") { store.healSquadAndCure(source: "Lord Context (L)'s Clinic") }
                    case .tower:
                        shortcutBtn("🏛️ Open 10-Floor Battle Tower") { store.activeSheet = .tower }
                    case .race:
                        shortcutBtn("🏁 Start Car's 12-Gate Supercar Race") {
                            store.activeSheet = nil
                            store.onSceneStartRace?()
                        }
                    }

                    HStack(spacing: 10) {
                        Button("😂 Funny Line (\(quipIndex == nil ? 1 : ((quipIndex! + 1) % max(1, npc.funnyQuips.count)) + 1)/\(npc.funnyQuips.count))") {
                            SoundManager.shared.playClick()
                            tipIndex = nil
                            quipIndex = quipIndex == nil ? 0 : (quipIndex! + 1) % max(1, npc.funnyQuips.count)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(10)
                        .background(Color.white.opacity(0.09))
                        .foregroundColor(.towerGold)
                        .font(.system(size: 12, weight: .bold))
                        .clipShape(RoundedRectangle(cornerRadius: 12))

                        Button("💡 Ask Tip") {
                            SoundManager.shared.playClick()
                            quipIndex = nil
                            tipIndex = tipIndex == nil ? 0 : (tipIndex! + 1) % max(1, npc.tips.count)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(10)
                        .background(Color.white.opacity(0.09))
                        .foregroundColor(.white)
                        .font(.system(size: 12, weight: .bold))
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    }
                }
            }
            .padding(16)
        }
        .navigationTitle(npc.name)
        .navigationBarTitleDisplayMode(.inline)
    }

    private func shortcutBtn(_ label: String, action: @escaping () -> Void) -> some View {
        Button {
            SoundManager.shared.playClick()
            action()
        } label: {
            Text(label)
                .font(.system(size: 13, weight: .bold))
                .foregroundColor(.white)
                .frame(maxWidth: .infinity)
                .padding(11)
                .background(Color.white.opacity(0.11))
                .clipShape(RoundedRectangle(cornerRadius: 14))
        }
    }
}

// MARK: - 3. Vice Mart & Ancient Armory (Lord Context (L) + 1 TB RAM Sword!)

private struct MartSheetView: View {
    @ObservedObject var store: GameStore
    @State private var tab = 0 // 0=Weapons, 1=Supplies, 2=Adopt 23 Fakémon

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        let ownedSpecies = Set((s.squad + s.vault).map(\.speciesID))

        return AnyView(
            VStack(spacing: 8) {
                // Weak Pokédollar Ticker
                HStack {
                    Text("₽ INFLATES FOREVER")
                    Spacer()
                    Text("Ancient Sword = 1 TB RAM (₽85M)")
                }
                .font(.system(size: 9, weight: .bold, design: .monospaced))
                .foregroundColor(.towerGold)
                .padding(.horizontal, 14)
                .padding(.vertical, 6)
                .background(Color.towerGold.opacity(0.12))

                HStack {
                    Text("Wallet: \(PokeCurrency.format(s.pokedollars))")
                        .font(.system(size: 11, weight: .black, design: .monospaced))
                        .foregroundColor(.white)
                    Spacer()
                    Button("💚 Free Heal") {
                        store.healSquadAndCure(source: "Lord Context's Mart")
                    }
                    .font(.system(size: 10, weight: .black))
                    .foregroundColor(.towerEmerald)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .background(Color.towerEmerald.opacity(0.18))
                    .clipShape(Capsule())
                }
                .padding(.horizontal, 14)

                Picker("Tab", selection: $tab) {
                    Text("⚔️ Weapons (20)").tag(0)
                    Text("💉 Supplies").tag(1)
                    Text("🐉 Adopt (23)").tag(2)
                }
                .pickerStyle(.segmented)
                .padding(.horizontal, 14)

                ScrollView {
                    LazyVStack(spacing: 10) {
                        if tab == 0 {
                            ForEach(CanonicalData.weapons) { w in
                                let owned = s.ownedWeapons.contains(w.id)
                                let equipped = s.equippedWeapon == w.id
                                let isRam = w.id == .ancientSword
                                GlassCard(borderColor: isRam ? .towerGold : (w.isAncientSeries ? .orange : .white.opacity(0.3))) {
                                    HStack(spacing: 12) {
                                        weaponIcon(for: w)
                                        VStack(alignment: .leading, spacing: 3) {
                                            HStack(spacing: 6) {
                                                Text(w.name)
                                                    .font(.system(size: 14, weight: .black))
                                                    .foregroundColor(.white)
                                                if isRam {
                                                    Text("1 TB RAM")
                                                        .font(.system(size: 8, weight: .black, design: .monospaced))
                                                        .foregroundColor(.black)
                                                        .padding(.horizontal, 5)
                                                        .padding(.vertical, 1.5)
                                                        .background(Color.towerGold)
                                                        .clipShape(Capsule())
                                                }
                                            }
                                            Text("+\(w.atkBonus) ATK · +\(w.defBonus) DEF · \(w.rangeTag.rawValue) · +\(Int(w.critBonus * 100))% CRIT")
                                                .font(.system(size: 10, design: .monospaced))
                                                .foregroundColor(.towerGold)
                                            Text(w.description)
                                                .font(.system(size: 11))
                                                .foregroundColor(.white.opacity(0.7))
                                            Text(w.priceNote.map { "\(PokeCurrency.format(w.pricePoke))  \($0)" } ?? PokeCurrency.format(w.pricePoke))
                                                .font(.system(size: 10, weight: .bold, design: .monospaced))
                                                .foregroundColor(.towerEmerald)
                                        }
                                        Spacer()
                                        if owned {
                                            Button(equipped ? "Equipped" : "Equip") {
                                                store.equipWeapon(w.id)
                                            }
                                            .font(.system(size: 11, weight: .black))
                                            .padding(.horizontal, 12)
                                            .padding(.vertical, 8)
                                            .background(equipped ? Color.towerEmerald.opacity(0.28) : Color.white.opacity(0.18))
                                            .foregroundColor(equipped ? .towerEmerald : .white)
                                            .clipShape(RoundedRectangle(cornerRadius: 10))
                                            .disabled(equipped)
                                        } else {
                                            Button("Buy") { store.buyWeapon(w) }
                                                .buttonStyle(GoldGradientButtonStyle(disabled: s.pokedollars < w.pricePoke))
                                                .disabled(s.pokedollars < w.pricePoke)
                                        }
                                    }
                                    .padding(12)
                                }
                            }
                        } else if tab == 1 {
                            ForEach(CanonicalData.shopItems) { item in
                                let qty = s.inventory[item.id] ?? 0
                                GlassCard(borderColor: item.id == "anti-anika-patch" ? .towerPink : .towerEmerald) {
                                    HStack {
                                        martItemIcon(for: item)
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text("\(item.name)  (Bag: \(qty))")
                                                .font(.system(size: 13, weight: .black))
                                                .foregroundColor(.white)
                                            Text(item.description)
                                                .font(.system(size: 11))
                                                .foregroundColor(.white.opacity(0.68))
                                            Text(PokeCurrency.format(item.pricePoke))
                                                .font(.system(size: 10, weight: .bold, design: .monospaced))
                                                .foregroundColor(.towerGold)
                                        }
                                        Spacer()
                                        Button("Buy") { store.buyItem(item) }
                                            .buttonStyle(GoldGradientButtonStyle(disabled: s.pokedollars < item.pricePoke))
                                            .disabled(s.pokedollars < item.pricePoke)
                                    }
                                    .padding(12)
                                }
                            }
                        } else {
                            ForEach(CanonicalData.fakemons) { sp in
                                let owned = ownedSpecies.contains(sp.id)
                                GlassCard {
                                    HStack(spacing: 12) {
                                        FakemonAvatar(speciesID: sp.id, size: 48)
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text(sp.name).font(.system(size: 13, weight: .black)).foregroundColor(.white)
                                            HStack(spacing: 4) { ForEach(sp.types) { t in TypePill(type: t) } }
                                            Text(PokeCurrency.format(sp.adoptPoke))
                                                .font(.system(size: 10, design: .monospaced))
                                                .foregroundColor(.towerGold)
                                        }
                                        Spacer()
                                        if owned {
                                            Text("In Dex ✓")
                                                .font(.system(size: 11, weight: .bold))
                                                .foregroundColor(.towerEmerald)
                                        } else {
                                            Button("Adopt") { store.adoptFakemon(sp) }
                                                .buttonStyle(GoldGradientButtonStyle(disabled: s.pokedollars < sp.adoptPoke))
                                                .disabled(s.pokedollars < sp.adoptPoke)
                                        }
                                    }
                                    .padding(10)
                                }
                            }
                        }
                    }
                    .padding(14)
                }
            }
            .navigationTitle("Lord Context (L)'s Mart")
            .navigationBarTitleDisplayMode(.inline)
        )
    }

    private func martItemIcon(for item: ShopItemDef) -> OpenSourceUIIcon {
        switch item.id {
        case "anti-anika-patch":
            return OpenSourceUIIcon("skull", subdirectory: "board64", size: 28, tint: .towerPink, fallbackSystemName: "cross.case")
        case "aether-potion":
            return OpenSourceUIIcon("flask_half", subdirectory: "board64", size: 28, tint: .towerEmerald, fallbackSystemName: "flask")
        case "gold-elixir":
            return OpenSourceUIIcon("flask_full", subdirectory: "board64", size: 28, tint: .towerGold, fallbackSystemName: "flask.fill")
        case "pokedollar-orb":
            return OpenSourceUIIcon("target", subdirectory: "gameWhite2x", size: 28, tint: .orange, fallbackSystemName: "target")
        case "sovereign-orb":
            return OpenSourceUIIcon("crown_b", subdirectory: "board64", size: 28, tint: .towerGold, fallbackSystemName: "crown")
        case "evolution-prism", "solar-shard":
            return OpenSourceUIIcon("d20", subdirectory: "board64", size: 28, tint: .purple, fallbackSystemName: "diamond")
        case "ancient-shard":
            return OpenSourceUIIcon("resource_iron", subdirectory: "board64", size: 28, tint: .orange, fallbackSystemName: "cube")
        case "martial-scroll":
            return OpenSourceUIIcon("notepad_write", subdirectory: "board64", size: 28, tint: .white, fallbackSystemName: "scroll")
        case "glowing-diamond":
            return OpenSourceUIIcon("d20_outline", subdirectory: "board64", size: 28, tint: .towerCyan, fallbackSystemName: "diamond.fill")
        case "dark-arrow":
            return OpenSourceUIIcon("arrow_diagonal", subdirectory: "board64", size: 28, tint: .purple, fallbackSystemName: "arrow.up.right")
        case "weapon-scythe-token":
            return OpenSourceUIIcon("dice_sword", subdirectory: "board64", size: 28, tint: .towerPink, fallbackSystemName: "seal")
        case "aura-tonic":
            return OpenSourceUIIcon("flask_full", subdirectory: "board64", size: 28, tint: .towerCyan, fallbackSystemName: "sparkles")
        default:
            return OpenSourceUIIcon("shoppingCart", subdirectory: "gameWhite2x", size: 28, tint: .towerEmerald, fallbackSystemName: "cart")
        }
    }

    private func weaponIcon(for weapon: WeaponDef) -> OpenSourceUIIcon {
        if weapon.id == .ancientShield {
            return OpenSourceUIIcon("shield", subdirectory: "board64", size: 24, tint: .towerGold, fallbackSystemName: "shield")
        }
        if weapon.id == .scythe {
            return OpenSourceUIIcon("dice_sword", subdirectory: "board64", size: 24, tint: .towerPink, fallbackSystemName: "wand.and.stars")
        }
        switch weapon.category {
        case "Thrown", "Firearm":
            return OpenSourceUIIcon("target", subdirectory: "gameWhite2x", size: 24, tint: .towerGold, fallbackSystemName: "scope")
        case "Reaper":
            return OpenSourceUIIcon("dice_sword", subdirectory: "board64", size: 24, tint: .towerPink, fallbackSystemName: "wand.and.stars")
        case "Heavy":
            return OpenSourceUIIcon("cards_skull", subdirectory: "board64", size: 24, tint: .white, fallbackSystemName: "hammer")
        default:
            return OpenSourceUIIcon("sword", subdirectory: "board64", size: 24, tint: weapon.isAncientSeries ? .towerGold : .white, fallbackSystemName: "sword")
        }
    }
}

// MARK: - 4. La Boutique (Radiance + 5 Canonical T-Shirts!)

private struct BoutiqueSheetView: View {
    @ObservedObject var store: GameStore
    @State private var slot: WardrobeSlot = .top

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        let elegance = CanonicalData.eleganceScore(for: s.outfit)
        let filtered = CanonicalData.wardrobeItems.filter { $0.slot == slot }

        return AnyView(
            VStack(spacing: 10) {
                HStack(spacing: 12) {
                    BundledPortrait(filename: "portrait-radiance.jpg", size: 48, borderColor: .towerPink)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Elegance Score: \(elegance)%")
                            .font(.system(size: 14, weight: .black))
                            .foregroundColor(.towerGold)
                        Text(elegance >= 55 ? "★ Fabian's ₽3,500,000 Gift Unlocked!" : "Reach 55% for Fabian's ₽3.5M style gift!")
                            .font(.system(size: 10))
                            .foregroundColor(.towerPink)
                    }
                    Spacer()
                    Text(PokeCurrency.formatCompact(s.pokedollars))
                        .font(.system(size: 12, weight: .black, design: .monospaced))
                        .foregroundColor(.towerGold)
                }
                .padding(.horizontal, 16)

                Picker("Slot", selection: $slot) {
                    ForEach(WardrobeSlot.allCases) { sl in Text(sl.rawValue).tag(sl) }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal, 16)

                ScrollView {
                    LazyVStack(spacing: 10) {
                        ForEach(filtered) { item in
                            let owned = s.ownedWardrobe.contains(item.id)
                            let equipped = (s.outfit.topID == item.id || s.outfit.headwearID == item.id || s.outfit.accessoryID == item.id)
                            GlassCard(borderColor: item.isCanonicalTShirt ? .towerPink : .towerGold) {
                                HStack(spacing: 12) {
                                    RoundedRectangle(cornerRadius: 10)
                                        .fill(Color(hex: item.colorHex))
                                        .frame(width: 42, height: 42)
                                        .overlay(RoundedRectangle(cornerRadius: 10).stroke(.white.opacity(0.4), lineWidth: 1))
                                    VStack(alignment: .leading, spacing: 2) {
                                        HStack(spacing: 5) {
                                            Text(item.name).font(.system(size: 13, weight: .black)).foregroundColor(.white)
                                            if item.isCanonicalTShirt {
                                                Text("TEE")
                                                    .font(.system(size: 8, weight: .black))
                                                    .foregroundColor(.black)
                                                    .padding(.horizontal, 5)
                                                    .background(Color.towerPink)
                                                    .clipShape(Capsule())
                                            }
                                        }
                                        Text("+\(item.elegance)% Elegance · \(item.description)")
                                            .font(.system(size: 10))
                                            .foregroundColor(.white.opacity(0.68))
                                        if !owned {
                                            Text(PokeCurrency.format(item.pricePoke))
                                                .font(.system(size: 10, design: .monospaced))
                                                .foregroundColor(.towerGold)
                                        }
                                    }
                                    Spacer()
                                    Button(equipped ? "Wearing" : (owned ? "Wear" : "Buy")) {
                                        store.buyOrEquipWardrobe(item)
                                    }
                                    .buttonStyle(GoldGradientButtonStyle(disabled: !owned && s.pokedollars < item.pricePoke))
                                    .disabled(equipped || (!owned && s.pokedollars < item.pricePoke))
                                }
                                .padding(12)
                            }
                        }
                    }
                    .padding(16)
                }
            }
            .navigationTitle("La Boutique · Radiance")
            .navigationBarTitleDisplayMode(.inline)
        )
    }
}

// MARK: - 5. El Dorado Grand Casino (Slots, Blackjack & Roulette — Scaled Weak Pokédollars!)

private struct CasinoSheetView: View {
    @ObservedObject var store: GameStore
    @State private var gameTab = 0 // 0=Slots, 1=Blackjack, 2=Roulette
    @State private var bet: Int = 50_000
    private let chips = [50_000, 250_000, 1_000_000, 2_500_000, 5_000_000]

    // Slots state (100% canonical symbols!)
    private let slotIcons: [(icon: String, name: String, mult: Int)] = [
        ("👑", "OWNER", 15), ("💾", "1TB RAM", 10), ("🪑", "TAYBEL", 7),
        ("⚡", "RAIKITSU", 5), ("🐉", "DRAGHASTOR", 4), ("🚨", "ANIKA", 3)
    ]
    @State private var reels = [0, 1, 2]
    @State private var statusText = "Place your Pokédollar wager!"

    // Blackjack state
    @State private var bjPlayer: [Int] = []
    @State private var bjDealer: [Int] = []
    @State private var bjActive = false

    // Roulette state
    @State private var rouletteResult: Int? = nil

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        return AnyView(
            ScrollView {
                VStack(spacing: 14) {
                    HStack(spacing: 12) {
                        BundledPortrait(filename: "portrait-fabian.jpg", size: 46, borderColor: .red)
                        VStack(alignment: .leading) {
                            Text("Hosted by Gentleman Fabian").font(.system(size: 11, weight: .bold)).foregroundColor(.pink)
                            Text(PokeCurrency.format(s.pokedollars))
                                .font(.system(size: 14, weight: .black, design: .monospaced))
                                .foregroundColor(.towerGold)
                        }
                        Spacer()
                        if s.pokedollars < 50_000 {
                            Button("+₽500K VIP") {
                                store.adjustPokedollars(500_000)
                                SoundManager.shared.playCash()
                                statusText = "Fabian slid you ₽500,000 on the house!"
                            }
                            .buttonStyle(GoldGradientButtonStyle())
                        }
                    }

                    // Chip selector
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(chips, id: \.self) { c in
                                Button(PokeCurrency.formatCompact(c)) {
                                    SoundManager.shared.playClick()
                                    bet = c
                                }
                                .font(.system(size: 11, weight: .black, design: .monospaced))
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(bet == c ? Color.towerGold : Color.white.opacity(0.08))
                                .foregroundColor(bet == c ? .black : .white)
                                .clipShape(Capsule())
                            }
                        }
                    }

                    Picker("Game", selection: $gameTab) {
                        Text("🎰 Slots").tag(0)
                        Text("🃏 Blackjack").tag(1)
                        Text("🎡 Roulette").tag(2)
                    }
                    .pickerStyle(.segmented)

                    Text(statusText)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(.towerGold)
                        .multilineTextAlignment(.center)

                    if gameTab == 0 {
                        GlassCard {
                            VStack(spacing: 16) {
                                HStack(spacing: 12) {
                                    ForEach(0..<3, id: \.self) { i in
                                        let sym = slotIcons[reels[i]]
                                        VStack(spacing: 4) {
                                            Text(sym.icon).font(.system(size: 46))
                                            Text(sym.name).font(.system(size: 9, weight: .black, design: .monospaced)).foregroundColor(.towerGold)
                                        }
                                        .frame(width: 90, height: 96)
                                        .background(Color.black.opacity(0.65))
                                        .clipShape(RoundedRectangle(cornerRadius: 14))
                                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.55), lineWidth: 1.5))
                                    }
                                }
                                Button("SPIN · \(PokeCurrency.formatCompact(bet))") { spinSlots() }
                                    .buttonStyle(GoldGradientButtonStyle(disabled: s.pokedollars < bet))
                                    .disabled(s.pokedollars < bet)
                            }
                            .padding(20)
                            .frame(maxWidth: .infinity)
                        }
                    } else if gameTab == 1 {
                        GlassCard {
                            VStack(spacing: 12) {
                                Text("Dealer: \(bjDealer.isEmpty ? "—" : "\(bjSum(bjDealer))")   ·   You: \(bjPlayer.isEmpty ? "—" : "\(bjSum(bjPlayer))")")
                                    .font(.system(size: 16, weight: .black, design: .monospaced))
                                    .foregroundColor(.white)
                                HStack(spacing: 10) {
                                    if !bjActive {
                                        Button("DEAL · \(PokeCurrency.formatCompact(bet))") { dealBJ() }
                                            .buttonStyle(GoldGradientButtonStyle(disabled: s.pokedollars < bet))
                                            .disabled(s.pokedollars < bet)
                                    } else {
                                        Button("HIT") { hitBJ() }.buttonStyle(GoldGradientButtonStyle())
                                        Button("STAND") { standBJ() }
                                            .padding(.horizontal, 18).padding(.vertical, 11)
                                            .background(Color.white.opacity(0.18)).foregroundColor(.white)
                                            .font(.system(size: 13, weight: .black)).clipShape(RoundedRectangle(cornerRadius: 14))
                                    }
                                }
                            }
                            .padding(20)
                            .frame(maxWidth: .infinity)
                        }
                    } else {
                        GlassCard {
                            VStack(spacing: 12) {
                                Text(rouletteResult.map { "Wheel landed on: \($0)" } ?? "Pick a color or Gold 0 (14×)!")
                                    .font(.system(size: 18, weight: .black, design: .monospaced))
                                    .foregroundColor(.towerGold)
                                HStack(spacing: 10) {
                                    Button("RED (2×)") { spinRoulette(pick: "red") }
                                        .padding(12).frame(maxWidth: .infinity).background(Color.red.opacity(0.8))
                                        .foregroundColor(.white).font(.system(size: 12, weight: .black)).clipShape(RoundedRectangle(cornerRadius: 12))
                                    Button("BLACK (2×)") { spinRoulette(pick: "black") }
                                        .padding(12).frame(maxWidth: .infinity).background(Color.white.opacity(0.18))
                                        .foregroundColor(.white).font(.system(size: 12, weight: .black)).clipShape(RoundedRectangle(cornerRadius: 12))
                                    Button("GOLD 0 (14×)") { spinRoulette(pick: "zero") }
                                        .padding(12).frame(maxWidth: .infinity).background(Color.towerGold)
                                        .foregroundColor(.black).font(.system(size: 12, weight: .black)).clipShape(RoundedRectangle(cornerRadius: 12))
                                }
                                .disabled(s.pokedollars < bet)
                            }
                            .padding(20)
                        }
                    }
                }
                .padding(16)
            }
            .navigationTitle("El Dorado Grand Casino")
            .navigationBarTitleDisplayMode(.inline)
        )
    }

    private func spinSlots() {
        store.adjustPokedollars(-bet)
        reels = [Int.random(in: 0..<slotIcons.count), Int.random(in: 0..<slotIcons.count), Int.random(in: 0..<slotIcons.count)]
        if reels[0] == reels[1] && reels[1] == reels[2] {
            let win = bet * slotIcons[reels[0]].mult
            store.adjustPokedollars(win, countCasinoWin: true)
            SoundManager.shared.playJackpot()
            statusText = "🎉 TRIPLE \(slotIcons[reels[0]].name)!! Won \(PokeCurrency.format(win))!"
        } else if reels[0] == reels[1] || reels[1] == reels[2] || reels[0] == reels[2] {
            let win = Int(Double(bet) * 1.8)
            store.adjustPokedollars(win, countCasinoWin: true)
            SoundManager.shared.playCash()
            statusText = "✨ Pair Match! Won \(PokeCurrency.format(win))!"
        } else {
            SoundManager.shared.playClick()
            statusText = "No match — spin again!"
        }
    }

    private func drawCard() -> Int { min(11, Int.random(in: 2...11)) }
    private func bjSum(_ cards: [Int]) -> Int {
        var sum = cards.reduce(0, +)
        var aces = cards.filter { $0 == 11 }.count
        while sum > 21 && aces > 0 { sum -= 10; aces -= 1 }
        return sum
    }

    private func dealBJ() {
        store.adjustPokedollars(-bet)
        bjPlayer = [drawCard(), drawCard()]
        bjDealer = [drawCard()]
        bjActive = true
        if bjSum(bjPlayer) == 21 { standBJ() } else { statusText = "Hit or Stand!" }
    }

    private func hitBJ() {
        bjPlayer.append(drawCard())
        if bjSum(bjPlayer) > 21 {
            bjActive = false
            statusText = "💥 BUST (\(bjSum(bjPlayer)))! House wins."
            SoundManager.shared.playAnikaOof()
        }
    }

    private func standBJ() {
        bjActive = false
        while bjSum(bjDealer) < 17 { bjDealer.append(drawCard()) }
        let p = bjSum(bjPlayer), d = bjSum(bjDealer)
        if d > 21 || p > d {
            let win = p == 21 && bjPlayer.count == 2 ? Int(Double(bet) * 2.5) : bet * 2
            store.adjustPokedollars(win, countCasinoWin: true)
            SoundManager.shared.playJackpot()
            statusText = "🏆 YOU WIN! \(p) vs \(d) → +\(PokeCurrency.format(win))!"
        } else if p == d {
            store.adjustPokedollars(bet)
            statusText = "🤝 PUSH! Bet refunded."
        } else {
            statusText = "Dealer wins \(d) vs \(p)."
        }
    }

    private func spinRoulette(pick: String) {
        store.adjustPokedollars(-bet)
        let n = Int.random(in: 0...36)
        rouletteResult = n
        let isRed = n > 0 && n % 2 == 1
        if pick == "zero" && n == 0 {
            let win = bet * 14
            store.adjustPokedollars(win, countCasinoWin: true)
            SoundManager.shared.playJackpot()
            statusText = "👑 GOLD ZERO JACKPOT!! +\(PokeCurrency.format(win))!"
        } else if (pick == "red" && isRed) || (pick == "black" && n > 0 && !isRed) {
            let win = bet * 2
            store.adjustPokedollars(win, countCasinoWin: true)
            SoundManager.shared.playCash()
            statusText = "✨ Winner (\(n))! +\(PokeCurrency.format(win))!"
        } else {
            statusText = "Landed on \(n) — better luck next spin!"
        }
    }
}

// MARK: - 6. 10-Floor Battle Tower

private struct TowerSheetView: View {
    @ObservedObject var store: GameStore

    var body: some View {
        let highest = store.save?.highestTowerFloor ?? 0
        ScrollView {
            LazyVStack(spacing: 10) {
                ForEach(CanonicalData.towerFloors) { floor in
                    let unlocked = floor.id <= highest + 1
                    let cleared = floor.id <= highest
                    let bossNpc = CanonicalData.npc(floor.bossNpcID)
                    GlassCard(borderColor: cleared ? .towerEmerald : (unlocked ? .towerGold : .white.opacity(0.15))) {
                        HStack(spacing: 12) {
                            BundledPortrait(filename: bossNpc.portraitFilename, size: 50, borderColor: Color(hex: bossNpc.accentHex))
                            VStack(alignment: .leading, spacing: 2) {
                                Text(floor.title).font(.system(size: 13, weight: .black)).foregroundColor(.white)
                                Text("\(floor.bossDisplayName) · Lv.\(floor.level) (\(floor.team.count) Fakémon)")
                                    .font(.system(size: 11)).foregroundColor(.white.opacity(0.72))
                                Text("Reward: \(PokeCurrency.format(floor.rewardPoke))")
                                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                                    .foregroundColor(.towerGold)
                            }
                            Spacer()
                            if unlocked {
                                Button(cleared ? "Rematch" : "Fight") {
                                    store.startTowerBattle(floor)
                                }
                                .buttonStyle(GoldGradientButtonStyle())
                            } else {
                                Image(systemName: "lock.fill").foregroundColor(.white.opacity(0.35))
                            }
                        }
                        .padding(12)
                    }
                }
            }
            .padding(16)
        }
        .navigationTitle("Battle Tower (10 Floors)")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - 7. Squad, Single-Ace LOCKED-IN & 3-Stage Evolutions

private struct SquadSheetView: View {
    @ObservedObject var store: GameStore

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        return AnyView(
            ScrollView {
                VStack(spacing: 10) {
                    Text("Canonical Rule: Only ONE Ace allowed (LOCKED-IN = 2.25× stacked S.T.A.B.).")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundColor(.towerGold)
                    ForEach(Array(s.squad.enumerated()), id: \.element.id) { idx, vice in
                        let sp = CanonicalData.species(vice.speciesID)
                        let isActive = idx == s.activeViceIndex
                        let isAce = vice.id == s.aceViceID
                        let evo = BattleEngine.canEvolve(vice, inventory: s.inventory)
                        GlassCard(borderColor: isAce ? .towerGold : (isActive ? .towerCyan : .white.opacity(0.2))) {
                            VStack(spacing: 8) {
                                HStack(spacing: 12) {
                                    FakemonAvatar(speciesID: vice.speciesID, stage: vice.evolutionStage, size: 54)
                                    VStack(alignment: .leading, spacing: 3) {
                                        HStack(spacing: 5) {
                                            Text(sp.formName(for: vice.evolutionStage))
                                                .font(.system(size: 14, weight: .black))
                                                .foregroundColor(.white)
                                            if isAce {
                                                Text("★ ACE")
                                                    .font(.system(size: 8, weight: .black))
                                                    .foregroundColor(.black)
                                                    .padding(.horizontal, 5)
                                                    .background(Color.towerGold)
                                                    .clipShape(Capsule())
                                            }
                                        }
                                        HStack(spacing: 4) { ForEach(sp.types) { t in TypePill(type: t) } }
                                        Text("Lv.\(vice.level) · HP \(vice.currentHP)/\(vice.maxHP) · ATK \(vice.atk) · SPD \(vice.spd)")
                                            .font(.system(size: 10, design: .monospaced))
                                            .foregroundColor(.white.opacity(0.75))
                                    }
                                    Spacer()
                                }
                                HStack(spacing: 8) {
                                    Button(isActive ? "Following ✓" : "Set Active") {
                                        store.setActiveVice(index: idx)
                                    }
                                    .font(.system(size: 11, weight: .bold))
                                    .padding(.horizontal, 10).padding(.vertical, 6)
                                    .background(isActive ? Color.towerCyan.opacity(0.28) : Color.white.opacity(0.12))
                                    .foregroundColor(.white).clipShape(Capsule())

                                    Button(isAce ? "LOCKED-IN Ace" : "Make Ace") {
                                        store.designateAce(id: vice.id)
                                    }
                                    .font(.system(size: 11, weight: .bold))
                                    .padding(.horizontal, 10).padding(.vertical, 6)
                                    .background(isAce ? Color.towerGold.opacity(0.28) : Color.white.opacity(0.12))
                                    .foregroundColor(.towerGold).clipShape(Capsule())

                                    Spacer()
                                    if evo.eligible, let nxt = evo.nextStage {
                                        Button("🌟 Evolve → S\(nxt)") {
                                            store.evolveVice(at: idx)
                                        }
                                        .buttonStyle(GoldGradientButtonStyle())
                                    }
                                }
                            }
                            .padding(12)
                        }
                    }
                }
                .padding(16)
            }
            .navigationTitle("Vice Squad (\(s.squad.count)/6)")
            .navigationBarTitleDisplayMode(.inline)
        )
    }
}

// MARK: - 8. THE ANIKA SERIES (6 Episodes · ₽54,000,000 Payout!)

private struct AnikaSeriesSheetView: View {
    @ObservedObject var store: GameStore

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        return AnyView(
            ScrollView {
                VStack(spacing: 12) {
                    GlassCard(borderColor: .towerPink) {
                        HStack(spacing: 12) {
                            BundledPortrait(filename: "portrait-anika.jpg", size: 58, borderColor: .towerPink)
                            VStack(alignment: .leading, spacing: 3) {
                                Text("THE ANIKA SERIES · SEASON 1")
                                    .font(.system(size: 14, weight: .black, design: .serif))
                                    .foregroundColor(.towerPink)
                                Text("6 Playable Comedy Episodes · Total \(PokeCurrency.format(CanonicalData.anikaSeriesTotalPayout))")
                                    .font(.system(size: 10, design: .monospaced))
                                    .foregroundColor(.towerGold)
                                Text("Chases: \(s.anikaChasesTriggered) · Escapes: \(s.anikaChasesEscaped) · Flops: \(s.anikaVirusDeaths) (Lives untouched!)")
                                    .font(.system(size: 9))
                                    .foregroundColor(.white.opacity(0.65))
                            }
                            Spacer()
                        }
                        .padding(12)
                    }

                    ForEach(CanonicalData.anikaEpisodes) { ep in
                        let prog = CanonicalData.episodeProgress(ep, save: s)
                        let claimed = s.claimedAnikaEpisodes.contains(ep.id)
                        let ready = prog >= ep.target && !claimed
                        GlassCard(borderColor: claimed ? .towerEmerald : (ready ? .towerGold : .towerPink.opacity(0.5))) {
                            VStack(alignment: .leading, spacing: 6) {
                                HStack {
                                    Text(ep.title).font(.system(size: 13, weight: .black)).foregroundColor(.white)
                                    Spacer()
                                    Text(PokeCurrency.formatCompact(ep.rewardPoke))
                                        .font(.system(size: 11, weight: .black, design: .monospaced))
                                        .foregroundColor(.towerGold)
                                }
                                Text(ep.tagline).font(.system(size: 11)).foregroundColor(.white.opacity(0.78))
                                Text("“\(ep.transcript)”").font(.system(size: 10)).italic().foregroundColor(.towerPink.opacity(0.9))
                                ProgressView(value: Double(min(prog, ep.target)), total: Double(ep.target))
                                    .tint(claimed ? .towerEmerald : .towerPink)
                                HStack {
                                    Text("Progress: \(min(prog, ep.target))/\(ep.target)")
                                        .font(.system(size: 10, design: .monospaced))
                                        .foregroundColor(.white.opacity(0.65))
                                    Spacer()
                                    if claimed {
                                        Text("CLAIMED ✓").font(.system(size: 11, weight: .black)).foregroundColor(.towerEmerald)
                                    } else if ready {
                                        Button("Claim \(PokeCurrency.formatCompact(ep.rewardPoke))") {
                                            store.claimAnikaEpisode(ep)
                                        }
                                        .buttonStyle(GoldGradientButtonStyle())
                                    } else {
                                        Button(ep.quickActionLabel) {
                                            store.runAnikaQuickAction(ep.quickAction)
                                        }
                                        .font(.system(size: 11, weight: .bold))
                                        .padding(.horizontal, 12).padding(.vertical, 6)
                                        .background(Color.towerPink.opacity(0.28))
                                        .foregroundColor(.white).clipShape(Capsule())
                                    }
                                }
                            }
                            .padding(12)
                        }
                    }
                }
                .padding(16)
            }
            .navigationTitle("The Anika Series")
            .navigationBarTitleDisplayMode(.inline)
        )
    }
}

// MARK: - 9. Battle T.O.W.E.R. Codex (6 Classes, Pokédex Lore & Final Exam!)

private struct CodexSheetView: View {
    @ObservedObject var store: GameStore
    @State private var tab = 0
    @State private var qIndex = 0
    @State private var score = 0
    @State private var picked: Int? = nil

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        return AnyView(
            VStack(spacing: 10) {
                Picker("Section", selection: $tab) {
                    Text("6 Classes").tag(0)
                    Text("Study Exam").tag(1)
                    Text("Canon Lore").tag(2)
                    Text("Answer Key").tag(3)
                }
                .pickerStyle(.segmented)
                .padding(.horizontal, 16)

                ScrollView {
                    VStack(spacing: 10) {
                        if tab == 0 {
                            ForEach(CanonicalData.classes) { cls in
                                let unlocked = s.unlockedClasses.contains(cls.id)
                                let active = s.activeClass == cls.id
                                GlassCard(borderColor: active ? .towerGold : .purple.opacity(0.5)) {
                                    HStack {
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text("\(cls.name) [\(cls.shortCode)]").font(.system(size: 14, weight: .black)).foregroundColor(.white)
                                            Text("Switch Item: \(cls.requiredItemLabel)").font(.system(size: 10, design: .monospaced)).foregroundColor(.towerGold)
                                            Text(cls.passiveSummary).font(.system(size: 11)).foregroundColor(.white.opacity(0.72))
                                        }
                                        Spacer()
                                        Button(active ? "Active ✓" : (unlocked ? "Equip" : "Unlock")) {
                                            store.switchOrUnlockClass(cls)
                                        }
                                        .buttonStyle(GoldGradientButtonStyle(disabled: active))
                                        .disabled(active)
                                    }
                                    .padding(12)
                                }
                            }
                        } else if tab == 1 {
                            let q = CanonicalData.examQuestions[qIndex]
                            GlassCard(borderColor: .towerCyan) {
                                VStack(alignment: .leading, spacing: 10) {
                                    Text("QUESTION \(qIndex + 1)/\(CanonicalData.examQuestions.count) · SCORE: \(score)")
                                        .font(.system(size: 10, weight: .black, design: .monospaced))
                                        .foregroundColor(.towerCyan)
                                    Text(q.prompt).font(.system(size: 15, weight: .black)).foregroundColor(.white)
                                    ForEach(Array(q.choices.enumerated()), id: \.offset) { ci, text in
                                        let bg: Color = {
                                            guard let p = picked else { return Color.white.opacity(0.09) }
                                            if ci == q.correctIndex { return Color.towerEmerald.opacity(0.45) }
                                            if ci == p { return Color.red.opacity(0.45) }
                                            return Color.white.opacity(0.05)
                                        }()
                                        Button {
                                            guard picked == nil else { return }
                                            picked = ci
                                            if ci == q.correctIndex {
                                                score += 1
                                                SoundManager.shared.playCash()
                                            } else {
                                                SoundManager.shared.playAnikaOof()
                                            }
                                        } label: {
                                            Text(text)
                                                .font(.system(size: 13, weight: .bold))
                                                .foregroundColor(.white)
                                                .frame(maxWidth: .infinity, alignment: .leading)
                                                .padding(11)
                                                .background(bg)
                                                .clipShape(RoundedRectangle(cornerRadius: 10))
                                        }
                                    }
                                    if picked != nil {
                                        Text(q.explanation).font(.system(size: 11)).foregroundColor(.towerGold)
                                        Button(qIndex + 1 < CanonicalData.examQuestions.count ? "Next Question →" : "Finish Exam (Win ₽5M if ≥ 9/12)") {
                                            if qIndex + 1 < CanonicalData.examQuestions.count {
                                                qIndex += 1
                                                picked = nil
                                            } else {
                                                if score >= 9 { store.markExamPassed() }
                                                else { store.showToast("Scored \(score)/12 — need 9+ to pass! Try again!") }
                                                qIndex = 0; score = 0; picked = nil
                                            }
                                        }
                                        .buttonStyle(GoldGradientButtonStyle())
                                    }
                                }
                                .padding(14)
                            }
                        } else if tab == 3 {
                            VStack(spacing: 10) {
                                GlassCard(borderColor: .red.opacity(0.6)) {
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text("OFFICIAL STUDY GUIDE — FULL ANSWER KEY").font(.system(size: 12, weight: .black)).foregroundColor(.red)
                                        Text(CanonicalData.studyGuideImportanceNote)
                                            .font(.system(size: 11, weight: .black))
                                            .foregroundColor(.red.opacity(0.9))
                                        Text("Verbatim from the official Battle T.O.W.E.R. documents (STUDY_GUIDE.md).")
                                            .font(.system(size: 10))
                                            .foregroundColor(.white.opacity(0.6))
                                    }
                                    .padding(12)
                                }

                                GlassCard(borderColor: .towerGold) {
                                    VStack(alignment: .leading, spacing: 8) {
                                        Text("ASSESSMENT I — ANSWER KEY").font(.system(size: 12, weight: .black)).foregroundColor(.towerGold)
                                        ForEach(Array(CanonicalData.assessment1AnswerKey.enumerated()), id: \.element.id) { idx, item in
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text("\(idx + 1). \(item.question)")
                                                    .font(.system(size: 11, weight: .bold))
                                                    .foregroundColor(.white)
                                                Text("↳ \(item.answer)")
                                                    .font(.system(size: 11))
                                                    .foregroundColor(.towerEmerald)
                                            }
                                            .frame(maxWidth: .infinity, alignment: .leading)
                                        }
                                    }
                                    .padding(12)
                                }

                                GlassCard(borderColor: .towerCyan) {
                                    VStack(alignment: .leading, spacing: 8) {
                                        Text("FINAL EXAM — ANSWER KEY").font(.system(size: 12, weight: .black)).foregroundColor(.towerCyan)
                                        ForEach(Array(CanonicalData.finalExamAnswerKey.enumerated()), id: \.element.id) { idx, item in
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text("\(idx + 1). \(item.question)")
                                                    .font(.system(size: 11, weight: .bold))
                                                    .foregroundColor(.white)
                                                Text("↳ \(item.answer)")
                                                    .font(.system(size: 11))
                                                    .foregroundColor(.towerEmerald)
                                            }
                                            .frame(maxWidth: .infinity, alignment: .leading)
                                        }
                                    }
                                    .padding(12)
                                }

                                GlassCard(borderColor: .purple.opacity(0.6)) {
                                    VStack(alignment: .leading, spacing: 6) {
                                        Text("*EXTRA — LEARN THE RULES OF").font(.system(size: 12, weight: .black)).foregroundColor(.purple)
                                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 110), spacing: 6)], alignment: .leading, spacing: 6) {
                                            ForEach(CanonicalData.extraStudyTopics, id: \.self) { topic in
                                                Text(topic.uppercased())
                                                    .font(.system(size: 9, weight: .black))
                                                    .foregroundColor(.white.opacity(0.9))
                                                    .padding(.vertical, 5).padding(.horizontal, 8)
                                                    .background(Color.purple.opacity(0.28))
                                                    .clipShape(Capsule())
                                            }
                                        }
                                    }
                                    .padding(12)
                                }
                            }
                        } else {
                            GlassCard {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text("OFFICIAL BATTLE T.O.W.E.R. CANON").font(.system(size: 13, weight: .black)).foregroundColor(.towerGold)
                                    Text("• Total Pokédex: 1,025 · Legendaries: 94 · Mythicals: 23")
                                    Text("• Are all Legendaries Mythicals? FALSE.")
                                    Text("• Canonical Real-Time Fakémon: 23 (ZERO invented).")
                                    Text("• Canonical Characters: 7 (Car, Gentleman Fabian, Radiance, Lord Context (L), Senior (L), Anika, THE OWNER).")
                                    Text("• 3-Lives & Lv. 0 Ban Rule (Anika Virus fake-deaths NEVER deduct real lives!).")
                                    Text("• Single Ace per squad: LOCKED-IN = 2.25× stacked S.T.A.B. (1.5× × 1.5×).")
                                    Text("• Ancient Sword = 1 TB DDR5 ECC RAM (₽85,000,000).")
                                }
                                .font(.system(size: 12))
                                .foregroundColor(.white.opacity(0.88))
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(14)
                            }
                        }
                    }
                    .padding(16)
                }
            }
            .navigationTitle("Battle T.O.W.E.R. Codex")
            .navigationBarTitleDisplayMode(.inline)
        )
    }
}

// MARK: - 10. Graphics & Native Metal 60 FPS Studio

private struct GraphicsSheetView: View {
    @ObservedObject var store: GameStore

    var body: some View {
        guard let s = store.save else { return AnyView(EmptyView()) }
        let g = s.graphics
        return AnyView(
            ScrollView {
                VStack(spacing: 14) {
                    GlassCard(borderColor: .towerEmerald) {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("APPLE METAL 3D ENGINE")
                                    .font(.system(size: 11, weight: .black, design: .monospaced))
                                    .foregroundColor(.towerEmerald)
                                Text("\(store.telemetry.fps) FPS  ·  Scale \(store.telemetry.renderScalePct)%  ·  Thermal: \(store.telemetry.thermalLabel)")
                                    .font(.system(size: 13, weight: .black, design: .monospaced))
                                    .foregroundColor(.white)
                                Text("Static skyline flattened · No heavy WebGL mirrors · Auto-thermal protection")
                                    .font(.system(size: 10))
                                    .foregroundColor(.white.opacity(0.62))
                            }
                            Spacer()
                        }
                        .padding(14)
                    }

                    VStack(alignment: .leading, spacing: 6) {
                        Text("QUALITY PRESET").font(.system(size: 10, weight: .black, design: .monospaced)).foregroundColor(.white.opacity(0.6))
                        Picker("Preset", selection: Binding(
                            get: { g.preset },
                            set: { var n = g; n.preset = $0; store.updateGraphics(n) }
                        )) {
                            ForEach(MetalQualityPreset.allCases) { p in Text(p.rawValue).tag(p) }
                        }
                        .pickerStyle(.segmented)
                    }

                    VStack(alignment: .leading, spacing: 6) {
                        Text("SKY & TIME OF DAY").font(.system(size: 10, weight: .black, design: .monospaced)).foregroundColor(.white.opacity(0.6))
                        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                            ForEach(TimeOfDayMode.allCases) { tod in
                                Button(tod.rawValue) {
                                    var n = g; n.timeOfDay = tod; store.updateGraphics(n)
                                }
                                .font(.system(size: 12, weight: .bold))
                                .frame(maxWidth: .infinity).padding(10)
                                .background(g.timeOfDay == tod ? Color.towerGold : Color.white.opacity(0.08))
                                .foregroundColor(g.timeOfDay == tod ? .black : .white)
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                            }
                        }
                    }

                    GlassCard {
                        VStack(spacing: 10) {
                            Toggle("Auto Thermal & FPS Scaler", isOn: Binding(get: { g.autoThermalScale }, set: { var n = g; n.autoThermalScale = $0; store.updateGraphics(n) }))
                            Toggle("Dynamic Sun Shadows", isOn: Binding(get: { g.shadowsEnabled }, set: { var n = g; n.shadowsEnabled = $0; store.updateGraphics(n) }))
                            Toggle("Fountain Water Particles", isOn: Binding(get: { g.particlesEnabled }, set: { var n = g; n.particlesEnabled = $0; store.updateGraphics(n) }))
                            Toggle("Sound Effects & Audio", isOn: Binding(get: { g.soundEnabled }, set: { var n = g; n.soundEnabled = $0; store.updateGraphics(n) }))
                            Toggle("iPhone Tactile Haptics", isOn: Binding(get: { g.hapticsEnabled }, set: { var n = g; n.hapticsEnabled = $0; store.updateGraphics(n) }))
                            Picker("Target FPS", selection: Binding(get: { g.targetFPS }, set: { var n = g; n.targetFPS = $0; store.updateGraphics(n) })) {
                                Text("60 FPS").tag(60)
                                Text("120 Hz ProMotion").tag(120)
                            }
                            .pickerStyle(.segmented)
                        }
                        .tint(.towerGold)
                        .padding(14)
                    }
                }
                .padding(16)
            }
            .navigationTitle("Graphics & 60 FPS Studio")
            .navigationBarTitleDisplayMode(.inline)
        )
    }
}
