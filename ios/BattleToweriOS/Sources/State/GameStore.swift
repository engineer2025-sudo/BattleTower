import Combine
import Foundation
import SwiftUI

public enum AppScreen: Equatable {
    case title
    case setup
    case playing
}

public enum ActiveSheet: Identifiable, Equatable {
    case phone
    case dialogue(NpcID)
    case boutique
    case mart
    case casino
    case tower
    case squad
    case anikaSeries
    case codex
    case graphics

    public var id: String {
        switch self {
        case .phone: return "phone"
        case .dialogue(let npc): return "dialogue-\(npc.rawValue)"
        case .boutique: return "boutique"
        case .mart: return "mart"
        case .casino: return "casino"
        case .tower: return "tower"
        case .squad: return "squad"
        case .anikaSeries: return "anikaSeries"
        case .codex: return "codex"
        case .graphics: return "graphics"
        }
    }
}

public struct ActiveBattleSession {
    public let title: String
    public let opponentName: String
    public let opponentPortrait: String?
    public let isWild: Bool
    public let towerFloor: Int?
    public let rewardPoke: Int
    public let rewardXP: Int
    public let winQuote: String
    public let loseQuote: String
    public var enemyTeam: [OwnedVice]
    public var enemyIndex: Int = 0
    public var playerStatus: StatusState = StatusState()
    public var enemyStatus: StatusState = StatusState()
    public var distance: BattleDistance = .mid
    public var log: [String]
    public var isBusy: Bool = false
    public var finishedWon: Bool? = nil
}

public enum WorldPromptKind: Equatable {
    case npc(NpcID)
    case car(Int, String)
    case boutique
    case casino
    case mart
    case tower
    case fountain
    case raceStart
}

public struct WorldPrompt: Equatable {
    public let kind: WorldPromptKind
    public let title: String
    public let subtitle: String
}

public struct SceneTelemetry: Equatable {
    public var fps: Int = 60
    public var renderScalePct: Int = 100
    public var thermalLabel: String = "Nominal"
    public var speedMPH: Int = 0
    public var isDriving: Bool = false
    public var nitroPct: Int = 100
    public var district: String = "AURELIA BOULEVARD"
    public var prompt: WorldPrompt? = nil
    public var anikaChasing: Bool = false
    public var anikaDistance: Int = 99
    public var anikaLine: String = "AKSHAJ!!"
    public var ownerPresent: Bool = true
    public var raceActive: Bool = false
    public var raceGate: Int = 0
    public var raceTotalGates: Int = 12
    public var raceElapsed: Double = 0
}

@MainActor
public final class GameStore: ObservableObject {
    @Published public var screen: AppScreen = .title
    @Published public var save: GameSaveState?
    @Published public var hasSavedGame: Bool = false
    @Published public var activeSheet: ActiveSheet? = nil
    @Published public var battle: ActiveBattleSession? = nil
    @Published public var telemetry: SceneTelemetry = SceneTelemetry()
    @Published public var toastMessage: String? = nil

    // THE OWNER cinematic voice encounter
    @Published public var showOwnerEncounter: Bool = false

    // Anika Virus 6-cycle fake-death / revive comedy loop (NEVER deducts canonical 3 lives!)
    @Published public var anikaVirusActive: Bool = false
    @Published public var anikaVirusPhase: String = "alive" // "alive" | "dead" | "revived"
    @Published public var anikaVirusCycle: Int = 0
    @Published public var anikaVirusBanner: String = ""

    // Callbacks hooked by Metal SceneKit controller
    public var onSceneSyncOutfit: ((PlayerOutfit, WeaponID?) -> Void)?
    public var onSceneSyncCompanion: ((FakemonID, Int) -> Void)?
    public var onSceneApplyGraphics: ((GraphicsConfig) -> Void)?
    public var onSceneStartAnikaChase: ((Bool) -> Void)?
    public var onSceneSetFakeDead: ((Bool) -> Void)?
    public var onSceneSummonOwner: (() -> Void)?
    public var onSceneVanishOwner: (() -> Void)?
    public var onSceneStartRace: (() -> Void)?
    public var onSceneSummonCar: (() -> Void)?

    private var toastTask: Task<Void, Never>?
    private var virusTask: Task<Void, Never>?
    private var rng = SplitMix64(seed: UInt64(Date().timeIntervalSince1970 * 1000))

    private var saveURL: URL {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
        return docs.appendingPathComponent("battletower_city_of_gold_v5.json")
    }

    /// Files directory for the app (used for the auto-generated Covenant PDF).
    private var documentsDirectory: URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
    }

    /// Where the auto-generated Covenant PDF lives, if it was ever written.
    public var covenantPDFURL: URL? {
        guard let name = save?.covenantPDFFilename else { return nil }
        let url = documentsDirectory.appendingPathComponent(name)
        return FileManager.default.fileExists(atPath: url.path) ? url : nil
    }

    /// Renders the Covenant PDF from the current save and keeps the file fresh.
    /// Called automatically on qualifying (§19) registration and after every ceremony step.
    @discardableResult
    public func writeCovenantPDF() -> URL? {
        guard var s = save, let transfer = s.adminTransfer else { return nil }
        guard let data = RegistryContract.makeCovenantPDF(save: s, transfer: transfer) else { return nil }
        let name = RegistryContract.defaultFileName(registeredAt: s.registeredAt ?? Date())
        let url = documentsDirectory.appendingPathComponent(name)
        do {
            try data.write(to: url, options: [.atomic])
            s.covenantPDFFilename = name
            save = s
            persistSave()
            return url
        } catch {
            return nil
        }
    }

    /// Stamps the in-person signature blocks (Party 2 / Developer and THE OWNER) into the
    /// save and re-issues the Covenant PDF so the execution copy carries them.
    public func stampCovenantSignatures(partyTwo: String, owner: String) {
        guard var s = save else { return }
        let p = partyTwo.trimmingCharacters(in: .whitespacesAndNewlines)
        let o = owner.trimmingCharacters(in: .whitespacesAndNewlines)
        s.partyTwoSignature = p.isEmpty ? nil : p
        s.ownerSignature = o.isEmpty ? nil : o
        if !p.isEmpty && s.partyTwoSignedAt == nil { s.partyTwoSignedAt = Date() }
        if p.isEmpty { s.partyTwoSignedAt = nil }
        if !o.isEmpty && s.ownerSignedAt == nil { s.ownerSignedAt = Date() }
        if o.isEmpty { s.ownerSignedAt = nil }
        save = s
        persistSave()
        _ = writeCovenantPDF()
    }

    public init() {
        loadExistingCheck()
    }

    private func loadExistingCheck() {
        if let data = try? Data(contentsOf: saveURL),
           let decoded = try? JSONDecoder().decode(GameSaveState.self, from: data) {
            self.save = decoded
            self.hasSavedGame = true
            SoundManager.shared.soundEnabled = decoded.graphics.soundEnabled
            SoundManager.shared.hapticsEnabled = decoded.graphics.hapticsEnabled
        }
    }

    public func persistSave() {
        guard let save else { return }
        if let data = try? JSONEncoder().encode(save) {
            try? data.write(to: saveURL, options: [.atomic])
            hasSavedGame = true
        }
    }

    public func showToast(_ msg: String) {
        toastMessage = msg
        toastTask?.cancel()
        toastTask = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 3_400_000_000)
            guard !Task.isCancelled else { return }
            self?.toastMessage = nil
        }
    }

    // MARK: - Startup & Continue

    public func continueSavedGame() {
        guard let save else { return }
        screen = .playing
        SoundManager.shared.playClick()
        syncAllToScene(save)
    }

    public func startNewGame(username: String, starterID: FakemonID, level: Int, methodLabel: String, legalName: String, signature: String) {
        let clean = username.trimmingCharacters(in: .whitespacesAndNewlines)
        let finalName = clean.isEmpty ? "New Legend" : clean
        let legal = legalName.trimmingCharacters(in: .whitespacesAndNewlines)
        let sig = signature.trimmingCharacters(in: .whitespacesAndNewlines)
        let starter = BattleEngine.makeOwnedVice(speciesID: starterID, level: level, stage: 1)
        var fresh = GameSaveState(username: finalName, starter: starter, levelMethodLabel: methodLabel)
        fresh.legalName = legal
        fresh.signature = sig
        fresh.registeredAt = Date()
        let qualifies = RegistrationLogic.isRadianceAkshajRegistration(username: finalName, legalName: legal)
        fresh.ownerVoiceAuthorized = qualifies
        fresh.adminTransfer = qualifies ? RegistrationLogic.makeAdministrativeTransfer(now: Date()) : nil
        self.save = fresh
        persistSave()
        if qualifies {
            // §19 registration — auto-generate the ceremonial PDF, signature already applied
            _ = writeCovenantPDF()
        }
        screen = .playing
        activeSheet = nil
        battle = nil
        syncAllToScene(fresh)

        // Greet player with THE OWNER voice recording shortly after spawning!
        Task { [weak self] in
            try? await Task.sleep(nanoseconds: 900_000_000)
            guard let self, self.screen == .playing, self.save?.ownerGreetingSeen == false else { return }
            SoundManager.shared.playOwnerAppear()
            self.showOwnerEncounter = true
        }
    }

    /// v5.6 helper — THE OWNER's recorded voice is audible only for qualifying (Section 19) registrations.
    /// Pre-v5.6 legacy saves (ownerVoiceAuthorized == nil) are grandfathered and keep the voice.
    public var ownerVoiceAllowed: Bool {
        save?.ownerVoiceAuthorized ?? true
    }

    /// Senior (Arnav Kochar) personally authorizes the return — only after the mandatory 6-month hold.
    @discardableResult
    public func seniorAuthorizeReclaim(signature: String) -> Bool {
        guard var s = save, var transfer = s.adminTransfer, transfer.reclaimedAt == nil, !transfer.seniorAuthorized else { return false }
        guard RegistrationLogic.minimumPeriodElapsed(transfer) else { return false }
        guard RegistrationLogic.isSeniorSignatureValid(signature) else { return false }
        transfer.seniorAuthorized = true
        transfer.seniorSignature = signature.trimmingCharacters(in: .whitespacesAndNewlines)
        transfer.authorizedAt = Date()
        s.adminTransfer = transfer
        save = s
        persistSave()
        _ = writeCovenantPDF()
        return true
    }

    /// After Senior authorizes, Radiance (Akshaj Iyengar) signs to directly reclaim administrative control.
    @discardableResult
    public func reclaimAdministrativeControl(signature: String) -> Bool {
        guard var s = save, var transfer = s.adminTransfer, transfer.reclaimedAt == nil else { return false }
        guard RegistrationLogic.minimumPeriodElapsed(transfer) else { return false }
        guard transfer.seniorAuthorized, RegistrationLogic.isRegistrantReclaimSignatureValid(signature) else { return false }
        transfer.reclaimedAt = Date()
        s.adminTransfer = transfer
        save = s
        persistSave()
        _ = writeCovenantPDF()
        return true
    }

    public func resetAfterBan() {
        try? FileManager.default.removeItem(at: saveURL)
        save = nil
        hasSavedGame = false
        battle = nil
        activeSheet = nil
        screen = .setup
    }

    public func syncAllToScene(_ s: GameSaveState) {
        SoundManager.shared.soundEnabled = s.graphics.soundEnabled
        SoundManager.shared.hapticsEnabled = s.graphics.hapticsEnabled
        onSceneApplyGraphics?(s.graphics)
        onSceneSyncOutfit?(s.outfit, s.equippedWeapon)
        if s.squad.indices.contains(s.activeViceIndex) {
            let v = s.squad[s.activeViceIndex]
            onSceneSyncCompanion?(v.speciesID, v.evolutionStage)
        }
    }

    // MARK: - World Interactions

    public func handlePromptTap(_ prompt: WorldPrompt) {
        SoundManager.shared.playClick()
        switch prompt.kind {
        case .npc(let id):
            if id == .theOwner {
                SoundManager.shared.playOwnerAppear()
                showOwnerEncounter = true
            } else {
                activeSheet = .dialogue(id)
            }
        case .boutique:
            activeSheet = .boutique
        case .casino:
            activeSheet = .casino
        case .mart:
            activeSheet = .mart
        case .tower:
            activeSheet = .tower
        case .fountain:
            healSquadAndCure(source: "Golden Sun Fountain")
        case .raceStart:
            onSceneStartRace?()
            showToast("🏁 Car's 12-Gate Grand Prix STARTED! Hit every gold ring!")
        case .car:
            onSceneSummonCar?()
        }
    }

    public func healSquadAndCure(source: String) {
        guard var s = save else { return }
        for i in s.squad.indices {
            s.squad[i].currentHP = s.squad[i].maxHP
        }
        save = s
        persistSave()
        if anikaVirusActive {
            cureAnikaVirus(message: "✨ \(source) healed your squad & cured the Anika Virus!", consumeItemID: nil)
        } else {
            SoundManager.shared.playHeal()
            showToast("💚 \(source) restored your entire Fakémon squad to full HP!")
        }
    }

    // MARK: - THE OWNER Encounter

    public func triggerOwnerSummon() {
        activeSheet = nil
        onSceneSummonOwner?()
        SoundManager.shared.playOwnerAppear()
        showOwnerEncounter = true
    }

    public func finishOwnerEncounterAndVanish() {
        SoundManager.shared.stopOwnerRecording()
        SoundManager.shared.playOwnerVanish()
        showOwnerEncounter = false
        if var s = save {
            let first = !s.ownerGreetingSeen
            s.ownerGreetingSeen = true
            if first {
                s.pokedollars += TowerCanonRules.ownerFirstGreetGiftPoke
            }
            save = s
            persistSave()
            if first {
                showToast("👑 THE OWNER gifted +\(PokeCurrency.format(TowerCanonRules.ownerFirstGreetGiftPoke)) ($100 USD) and vanished!")
            } else {
                showToast("✨ THE OWNER dissolved into 24K golden stardust!")
            }
        }
        onSceneVanishOwner?()
    }

    // MARK: - Anika Chase & Anika Virus (6-Cycle Fake-Death Comedy Loop — 3 Lives ALWAYS Safe!)

    public func handleAnikaChaseStarted(line: String) {
        guard var s = save else { return }
        s.anikaChasesTriggered += 1
        save = s
        persistSave()
        SoundManager.shared.playAnikaScream()
        showToast("🚨 Anika yelled \"\(line)\" — RUN OR DRIVE AWAY!")
    }

    public func handleAnikaEscaped() {
        guard var s = save else { return }
        s.anikaChasesEscaped += 1
        s.pokedollars += TowerCanonRules.anikaEscapeBonusPoke
        save = s
        persistSave()
        SoundManager.shared.playCash()
        showToast("🏁 ESCAPED ANIKA! +\(PokeCurrency.format(TowerCanonRules.anikaEscapeBonusPoke)) ($75 USD) cardio bonus!")
    }

    public func handleAnikaTagged() {
        guard !anikaVirusActive else { return }
        anikaVirusActive = true
        showToast("💀 TAGGED BY ANIKA! Anika Virus active (3 real lives are SAFE!)")
        virusTask?.cancel()
        virusTask = Task { [weak self] in
            guard let self else { return }
            for cycle in 1...TowerCanonRules.anikaVirusCycles {
                guard !Task.isCancelled, self.anikaVirusActive else { return }
                self.anikaVirusCycle = cycle
                self.anikaVirusPhase = "dead"
                self.anikaVirusBanner = CanonicalData.anikaDeathLines[(cycle - 1) % CanonicalData.anikaDeathLines.count]
                self.onSceneSetFakeDead?(true)
                SoundManager.shared.playAnikaOof()
                if var s = self.save {
                    s.anikaVirusDeaths += 1
                    self.save = s
                    self.persistSave()
                }

                try? await Task.sleep(nanoseconds: 1_250_000_000)
                guard !Task.isCancelled, self.anikaVirusActive else { return }

                self.anikaVirusPhase = "revived"
                self.anikaVirusBanner = CanonicalData.anikaReviveLines[(cycle - 1) % CanonicalData.anikaReviveLines.count]
                self.onSceneSetFakeDead?(false)
                SoundManager.shared.playAnikaRevive()

                if cycle == TowerCanonRules.anikaVirusCycles {
                    try? await Task.sleep(nanoseconds: 1_450_000_000)
                    guard !Task.isCancelled, self.anikaVirusActive else { return }
                    self.anikaVirusActive = false
                    self.anikaVirusPhase = "alive"
                    self.anikaVirusCycle = 0
                    if var s = self.save {
                        s.pokedollars += TowerCanonRules.anikaSurviveBonusPoke
                        self.save = s
                        self.persistSave()
                    }
                    self.showToast("✨ Survived Anika Virus! +\(PokeCurrency.format(TowerCanonRules.anikaSurviveBonusPoke)) immunity bonus!")
                } else {
                    try? await Task.sleep(nanoseconds: 1_900_000_000)
                }
            }
        }
    }

    public func cureAnikaVirus(message: String, consumeItemID: String?) {
        virusTask?.cancel()
        anikaVirusActive = false
        anikaVirusPhase = "alive"
        anikaVirusCycle = 0
        onSceneSetFakeDead?(false)
        if let itemID = consumeItemID, var s = save {
            let left = max(0, (s.inventory[itemID] ?? 0) - 1)
            s.inventory[itemID] = left
            s.anikaCuresUsed += 1
            save = s
            persistSave()
        }
        SoundManager.shared.playHeal()
        showToast(message)
    }

    public func useBestVirusCure() {
        guard let s = save else { return }
        if (s.inventory["anti-anika-patch"] ?? 0) > 0 {
            cureAnikaVirus(message: "💉 Anti-Anika Patch applied! You stopped dying & reviving!", consumeItemID: "anti-anika-patch")
        } else if (s.inventory["aura-tonic"] ?? 0) > 0 {
            cureAnikaVirus(message: "🥂 Aura Tonic cured the Anika Virus!", consumeItemID: "aura-tonic")
        }
    }

    public func claimAnikaEpisode(_ ep: AnikaEpisodeDef) {
        guard var s = save, !s.claimedAnikaEpisodes.contains(ep.id) else { return }
        guard CanonicalData.episodeProgress(ep, save: s) >= ep.target else { return }
        s.claimedAnikaEpisodes.append(ep.id)
        s.pokedollars += ep.rewardPoke
        save = s
        persistSave()
        SoundManager.shared.playJackpot()
        showToast("🎬 Ep. \(ep.episodeNumber) Claimed! +\(PokeCurrency.format(ep.rewardPoke))!")
    }

    public func runAnikaQuickAction(_ action: AnikaQuickAction) {
        activeSheet = nil
        switch action {
        case .summonAnika: onSceneStartAnikaChase?(true)
        case .openMart: activeSheet = .mart
        case .summonCar: onSceneSummonCar?()
        case .openTower: activeSheet = .tower
        case .summonOwner: triggerOwnerSummon()
        }
    }

    // MARK: - Shop, Weapons, Wardrobe, Classes, Evolution, Fabian, Casino, Race

    public func buyItem(_ item: ShopItemDef) {
        guard var s = save, s.pokedollars >= item.pricePoke else { return }
        s.pokedollars -= item.pricePoke
        s.inventory[item.id, default: 0] += 1
        save = s
        persistSave()
        SoundManager.shared.playCash()
        showToast("Bought \(item.icon) \(item.name)!")
    }

    public func buyWeapon(_ wep: WeaponDef) {
        guard var s = save, !s.ownedWeapons.contains(wep.id), s.pokedollars >= wep.pricePoke else { return }
        s.pokedollars -= wep.pricePoke
        s.ownedWeapons.append(wep.id)
        s.equippedWeapon = wep.id
        save = s
        persistSave()
        onSceneSyncOutfit?(s.outfit, s.equippedWeapon)
        SoundManager.shared.playJackpot()
        showToast("⚔️ Bought & equipped \(wep.name) (\(PokeCurrency.formatCompact(wep.pricePoke)))!")
    }

    public func equipWeapon(_ id: WeaponID) {
        guard var s = save, s.ownedWeapons.contains(id) else { return }
        s.equippedWeapon = id
        save = s
        persistSave()
        onSceneSyncOutfit?(s.outfit, s.equippedWeapon)
        SoundManager.shared.playClick()
    }

    public func adoptFakemon(_ sp: FakemonSpecies) {
        guard var s = save, s.pokedollars >= sp.adoptPoke else { return }
        let owned = Set((s.squad + s.vault).map { $0.speciesID })
        guard !owned.contains(sp.id) else { return }
        let avgLv = max(1, s.squad.reduce(0) { $0 + $1.level } / max(1, s.squad.count))
        let newVice = BattleEngine.makeOwnedVice(speciesID: sp.id, level: avgLv)
        s.pokedollars -= sp.adoptPoke
        if s.squad.count < 6 {
            s.squad.append(newVice)
        } else {
            s.vault.append(newVice)
        }
        if !s.dexCaught.contains(sp.id) { s.dexCaught.append(sp.id) }
        save = s
        persistSave()
        SoundManager.shared.playCash()
        showToast("✨ Adopted Lv.\(avgLv) \(sp.name)!")
    }

    public func buyOrEquipWardrobe(_ item: WardrobeItemDef) {
        guard var s = save else { return }
        if !s.ownedWardrobe.contains(item.id) {
            guard s.pokedollars >= item.pricePoke else { return }
            s.pokedollars -= item.pricePoke
            s.ownedWardrobe.append(item.id)
            SoundManager.shared.playCash()
        } else {
            SoundManager.shared.playClick()
        }
        switch item.slot {
        case .top: s.outfit.topID = item.id
        case .headwear: s.outfit.headwearID = item.id
        case .accessory: s.outfit.accessoryID = item.id
        }
        save = s
        persistSave()
        onSceneSyncOutfit?(s.outfit, s.equippedWeapon)
    }

    public func claimFabianEleganceGift() {
        guard var s = save, !s.impressedFabian else { return }
        guard CanonicalData.eleganceScore(for: s.outfit) >= TowerCanonRules.fabianEleganceThreshold else { return }
        s.impressedFabian = true
        s.pokedollars += TowerCanonRules.fabianEleganceGiftPoke
        save = s
        persistSave()
        SoundManager.shared.playJackpot()
        showToast("🎩 Fabian gifted +\(PokeCurrency.format(TowerCanonRules.fabianEleganceGiftPoke)) ($350 USD) for your style!")
    }

    public func switchOrUnlockClass(_ cls: TowerClassDef) {
        guard var s = save else { return }
        if s.unlockedClasses.contains(cls.id) {
            s.activeClass = cls.id
            save = s
            persistSave()
            SoundManager.shared.playClick()
            showToast("Switched class to \(cls.name)!")
            return
        }
        if let reqID = cls.requiredItemID {
            let have = s.inventory[reqID] ?? 0
            guard have >= cls.requiredItemQty else {
                showToast("Need \(cls.requiredItemLabel) from Lord Context's Mart!")
                return
            }
            s.inventory[reqID] = have - cls.requiredItemQty
        }
        s.unlockedClasses.append(cls.id)
        s.activeClass = cls.id
        save = s
        persistSave()
        SoundManager.shared.playJackpot()
        showToast("🎖️ Unlocked & activated \(cls.name) class!")
    }

    public func setActiveVice(index: Int) {
        guard var s = save, s.squad.indices.contains(index) else { return }
        s.activeViceIndex = index
        save = s
        persistSave()
        let v = s.squad[index]
        onSceneSyncCompanion?(v.speciesID, v.evolutionStage)
        SoundManager.shared.playClick()
    }

    public func designateAce(id: UUID) {
        guard var s = save, s.squad.contains(where: { $0.id == id }) else { return }
        s.aceViceID = id
        save = s
        persistSave()
        SoundManager.shared.playClick()
        showToast("★ Designated your SINGLE Ace (LOCKED-IN = 2.25× S.T.A.B.)!")
    }

    public func evolveVice(at index: Int) {
        guard var s = save, s.squad.indices.contains(index) else { return }
        let check = BattleEngine.canEvolve(s.squad[index], inventory: s.inventory)
        guard check.eligible else { return }
        if check.usesStone {
            s.inventory["solar-shard"] = max(0, (s.inventory["solar-shard"] ?? 0) - 1)
        }
        let evolved = BattleEngine.evolve(s.squad[index])
        s.squad[index] = evolved
        save = s
        persistSave()
        if index == s.activeViceIndex {
            onSceneSyncCompanion?(evolved.speciesID, evolved.evolutionStage)
        }
        let name = CanonicalData.species(evolved.speciesID).formName(for: evolved.evolutionStage)
        SoundManager.shared.playJackpot()
        showToast("🌟 EVOLVED into \(name) (Stage \(evolved.evolutionStage))!")
    }

    public func adjustPokedollars(_ delta: Int, countCasinoWin: Bool = false) {
        guard var s = save else { return }
        s.pokedollars = max(0, s.pokedollars + delta)
        if countCasinoWin && delta > 0 { s.casinoWins += 1 }
        save = s
        persistSave()
    }

    public func handleRaceCompleted(seconds: Double) {
        guard var s = save else { return }
        let reward: Int
        let medal: String
        if seconds <= 28 {
            medal = "🥇 GOLD MEDAL"
            reward = 6_500_000
        } else if seconds <= 40 {
            medal = "🥈 SILVER MEDAL"
            reward = 4_000_000
        } else {
            medal = "🥉 BRONZE FINISH"
            reward = 2_250_000
        }
        s.racesCompleted += 1
        if let prev = s.bestRaceSeconds {
            s.bestRaceSeconds = min(prev, seconds)
        } else {
            s.bestRaceSeconds = seconds
        }
        s.pokedollars += reward
        save = s
        persistSave()
        SoundManager.shared.playJackpot()
        showToast("\(medal) \(String(format: "%.1fs", seconds))! +\(PokeCurrency.format(reward))!")
    }

    public func updateGraphics(_ next: GraphicsConfig) {
        guard var s = save else { return }
        s.graphics = next
        save = s
        persistSave()
        SoundManager.shared.soundEnabled = next.soundEnabled
        SoundManager.shared.hapticsEnabled = next.hapticsEnabled
        onSceneApplyGraphics?(next)
    }

    public func markExamPassed() {
        guard var s = save else { return }
        if !s.passedExam {
            s.passedExam = true
            s.pokedollars += 5_000_000
            showToast("🎓 Exam Passed! +\(PokeCurrency.format(5_000_000)) ($500 USD) Honor Grant!")
        } else {
            showToast("🎓 Perfect review! Still certified!")
        }
        save = s
        persistSave()
        SoundManager.shared.playJackpot()
    }

    // MARK: - Tactical Battle Flow

    public func startNpcBattle(_ npcID: NpcID) {
        guard let s = save else { return }
        let npc = CanonicalData.npc(npcID)
        let team = npc.team.map { BattleEngine.makeOwnedVice(speciesID: $0, level: npc.recommendedLevel, stage: npc.recommendedLevel >= 62 ? 3 : npc.recommendedLevel >= 28 ? 2 : 1) }
        activeSheet = nil
        battle = ActiveBattleSession(
            title: "City Duel · \(npc.name)",
            opponentName: npc.name,
            opponentPortrait: npc.portraitFilename,
            isWild: false,
            towerFloor: nil,
            rewardPoke: npc.rewardPoke,
            rewardXP: 280 + npc.recommendedLevel * 22,
            winQuote: npc.winQuote,
            loseQuote: npc.loseQuote,
            enemyTeam: team,
            log: ["⚔️ \(npc.name) challenges \(s.username) to a Battle T.O.W.E.R. duel!"]
        )
    }

    public func startTowerBattle(_ floor: TowerFloorDef) {
        guard let s = save else { return }
        let npc = CanonicalData.npc(floor.bossNpcID)
        let stage = floor.level >= 62 ? 3 : floor.level >= 28 ? 2 : 1
        let team = floor.team.map { BattleEngine.makeOwnedVice(speciesID: $0, level: floor.level, stage: stage) }
        activeSheet = nil
        battle = ActiveBattleSession(
            title: floor.title,
            opponentName: floor.bossDisplayName,
            opponentPortrait: npc.portraitFilename,
            isWild: false,
            towerFloor: floor.id,
            rewardPoke: floor.rewardPoke,
            rewardXP: floor.rewardXP,
            winQuote: "Floor \(floor.id) cleared! \(s.username) rises toward the golden crown!",
            loseQuote: floor.quote,
            enemyTeam: team,
            log: ["🏛️ \(floor.title) — \(floor.bossDisplayName): \"\(floor.quote)\""]
        )
    }

    public func startWildEncounter() {
        guard let s = save else { return }
        let randomID = FakemonID.allCases.randomElement() ?? .taybel
        let avgLv = max(3, s.squad.reduce(0) { $0 + $1.level } / max(1, s.squad.count))
        let wildLv = max(1, min(100, avgLv + Int.random(in: -4...4)))
        let sp = CanonicalData.species(randomID)
        let enemy = BattleEngine.makeOwnedVice(speciesID: randomID, level: wildLv, stage: wildLv >= 62 ? 3 : wildLv >= 28 ? 2 : 1)
        activeSheet = nil
        battle = ActiveBattleSession(
            title: "Wild Rift · \(sp.name)",
            opponentName: "Wild \(sp.name)",
            opponentPortrait: nil,
            isWild: true,
            towerFloor: nil,
            rewardPoke: (140 + wildLv * 6) * 3_500,
            rewardXP: 160 + wildLv * 14,
            winQuote: "Wild \(sp.name) retreated in golden sparks!",
            loseQuote: "The wild rift closed...",
            enemyTeam: [enemy],
            log: ["🌀 A wild Lv.\(wildLv) \(sp.name) leaped from a Golden Rift!"]
        )
    }

    public func setBattleDistance(_ d: BattleDistance) {
        battle?.distance = d
        SoundManager.shared.playClick()
    }

    public func performBattleMove(_ move: ViceMove) {
        guard var b = battle, var s = save, !b.isBusy, b.finishedWon == nil else { return }
        let pIdx = min(s.activeViceIndex, s.squad.count - 1)
        var pVice = s.squad[pIdx]
        var eVice = b.enemyTeam[b.enemyIndex]
        let pName = CanonicalData.species(pVice.speciesID).formName(for: pVice.evolutionStage)
        let eName = CanonicalData.species(eVice.speciesID).formName(for: eVice.evolutionStage)
        let isAceLocked = (s.activeClass == .ace && s.aceViceID == pVice.id)

        b.isBusy = true
        if move.power == 0 && move.healFraction > 0 {
            let docBoost = 1.0 + CanonicalData.towerClass(s.activeClass).healBonusPct
            let healAmt = max(10, Int((Double(pVice.maxHP) * move.healFraction * docBoost).rounded()))
            pVice.currentHP = min(pVice.maxHP, pVice.currentHP + healAmt)
            if move.appliesStatus == .aegis { b.playerStatus = StatusState(kind: .aegis, turnsRemaining: 3) }
            b.log.append("💚 \(pName) used \(move.name) (+\(healAmt) HP)!")
            SoundManager.shared.playHeal()
        } else {
            let roll = rng.nextUnitDouble()
            if roll > move.accuracy {
                b.log.append("💨 \(pName) used \(move.name), but missed!")
            } else {
                let bd = BattleEngine.calculateDamage(
                    attackerSpecies: pVice.speciesID, attackerLevel: pVice.level, attackerStage: pVice.evolutionStage,
                    attackerClass: s.activeClass, attackerWeapon: s.equippedWeapon, isAceLockedIn: isAceLocked,
                    defenderSpecies: eVice.speciesID, defenderLevel: eVice.level, defenderStage: eVice.evolutionStage,
                    move: move, distance: b.distance, rng: &rng
                )
                eVice.currentHP = max(0, eVice.currentHP - bd.finalDamage)
                var tags: [String] = []
                if let eff = PokemonTypeChart.label(for: bd.typeMultiplier) { tags.append(eff) }
                if bd.stabMultiplier >= 2.2 { tags.append("LOCKED-IN 2.25× STAB") }
                if bd.isCrit { tags.append("CRIT!") }
                let tagStr = tags.isEmpty ? "" : " [\(tags.joined(separator: " · "))]"
                b.log.append("⚡ \(pName) hit \(move.name) for \(bd.finalDamage) dmg!\(tagStr)")
                if move.appliesStatus != .none && bd.typeMultiplier > 0 && rng.nextUnitDouble() < 0.35 {
                    b.enemyStatus = StatusState(kind: move.appliesStatus, turnsRemaining: 3)
                }
                SoundManager.shared.playHit(superEffective: bd.typeMultiplier >= 2.0 || bd.isCrit)
            }
        }

        s.squad[pIdx] = pVice
        b.enemyTeam[b.enemyIndex] = eVice

        if eVice.currentHP <= 0 {
            b.log.append("🏆 \(eName) fainted!")
            if b.enemyIndex + 1 < b.enemyTeam.count {
                b.enemyIndex += 1
                b.enemyStatus = StatusState()
                let nextName = CanonicalData.species(b.enemyTeam[b.enemyIndex].speciesID).name
                b.log.append("📣 \(b.opponentName) sent out \(nextName)!")
                b.isBusy = false
                save = s
                battle = b
                return
            } else {
                concludeBattle(won: true, session: b, saveState: s)
                return
            }
        }

        // Enemy response turn
        let eMove = BattleEngine.smartChooseMove(enemy: eVice, player: pVice, distance: b.distance)
        if eMove.power == 0 && eMove.healFraction > 0 {
            let heal = max(8, Int((Double(eVice.maxHP) * eMove.healFraction).rounded()))
            eVice.currentHP = min(eVice.maxHP, eVice.currentHP + heal)
            b.log.append("🔄 \(eName) used \(eMove.name) (+\(heal) HP)!")
        } else {
            let ebd = BattleEngine.calculateDamage(
                attackerSpecies: eVice.speciesID, attackerLevel: eVice.level, attackerStage: eVice.evolutionStage,
                attackerClass: nil, attackerWeapon: nil, isAceLockedIn: false,
                defenderSpecies: pVice.speciesID, defenderLevel: pVice.level, defenderStage: pVice.evolutionStage,
                move: eMove, distance: b.distance, rng: &rng
            )
            pVice.currentHP = max(0, pVice.currentHP - ebd.finalDamage)
            b.log.append("🔥 \(eName) used \(eMove.name) for \(ebd.finalDamage) dmg!")
            if eMove.appliesStatus != .none && ebd.typeMultiplier > 0 && rng.nextUnitDouble() < 0.25 {
                b.playerStatus = StatusState(kind: eMove.appliesStatus, turnsRemaining: 2)
            }
        }

        // End-of-turn status ticks
        let pTick = BattleEngine.tickStatus(b.playerStatus, maxHP: pVice.maxHP)
        b.playerStatus = pTick.next
        if pTick.hpDelta != 0 && pVice.currentHP > 0 {
            pVice.currentHP = max(0, min(pVice.maxHP, pVice.currentHP + pTick.hpDelta))
        }
        let eTick = BattleEngine.tickStatus(b.enemyStatus, maxHP: eVice.maxHP)
        b.enemyStatus = eTick.next
        if eTick.hpDelta != 0 && eVice.currentHP > 0 {
            eVice.currentHP = max(0, min(eVice.maxHP, eVice.currentHP + eTick.hpDelta))
        }

        s.squad[pIdx] = pVice
        b.enemyTeam[b.enemyIndex] = eVice

        if eVice.currentHP <= 0 {
            concludeBattle(won: true, session: b, saveState: s)
            return
        }

        if pVice.currentHP <= 0 {
            b.log.append("💥 \(pName) fainted!")
            if let nextAlive = s.squad.firstIndex(where: { $0.currentHP > 0 }) {
                s.activeViceIndex = nextAlive
                b.playerStatus = StatusState()
                let swapName = CanonicalData.species(s.squad[nextAlive].speciesID).name
                b.log.append("➡️ Go, \(swapName)!")
            } else {
                concludeBattle(won: false, session: b, saveState: s)
                return
            }
        }

        if b.log.count > 12 { b.log = Array(b.log.suffix(12)) }
        b.isBusy = false
        save = s
        battle = b
    }

    public func useBattleHealItem(_ itemID: String) {
        guard var b = battle, var s = save, b.finishedWon == nil else { return }
        guard (s.inventory[itemID] ?? 0) > 0 else { return }
        let idx = min(s.activeViceIndex, s.squad.count - 1)
        s.inventory[itemID, default: 0] -= 1
        if itemID == "gold-elixir" {
            s.squad[idx].currentHP = s.squad[idx].maxHP
            b.playerStatus = StatusState()
            b.log.append("✨ Used Gold Elixir — full HP restored!")
        } else {
            s.squad[idx].currentHP = min(s.squad[idx].maxHP, s.squad[idx].currentHP + 90)
            b.log.append("🧪 Used Aether Potion (+90 HP)!")
        }
        SoundManager.shared.playHeal()
        save = s
        battle = b
    }

    public func throwCaptureOrb(_ itemID: String) {
        guard var b = battle, var s = save, b.isWild, b.finishedWon == nil else { return }
        guard (s.inventory[itemID] ?? 0) > 0 else { return }
        s.inventory[itemID, default: 0] -= 1
        let enemy = b.enemyTeam[b.enemyIndex]
        let mult = itemID == "sovereign-orb" ? 1.85 : 1.0
        let chance = BattleEngine.captureChance(enemyHP: enemy.currentHP, enemyMaxHP: enemy.maxHP, orbMultiplier: mult)
        if rng.nextUnitDouble() <= chance {
            var caught = enemy
            caught.currentHP = caught.maxHP
            if s.squad.count < 6 { s.squad.append(caught) } else { s.vault.append(caught) }
            if !s.dexCaught.contains(caught.speciesID) { s.dexCaught.append(caught.speciesID) }
            b.log.append("🎉 Gotcha! Caught Lv.\(caught.level) \(CanonicalData.species(caught.speciesID).name)!")
            concludeBattle(won: true, session: b, saveState: s)
        } else {
            b.log.append("💨 Oh no! It broke free (\(Int(chance * 100))% chance)!")
            save = s
            battle = b
        }
    }

    public func fleeBattle() {
        battle = nil
        SoundManager.shared.playClick()
    }

    private func concludeBattle(won: Bool, session: ActiveBattleSession, saveState: GameSaveState) {
        var b = session
        var s = saveState
        b.finishedWon = won
        b.isBusy = false
        if won {
            s.battlesWon += 1
            s.pokedollars += b.rewardPoke
            if let fl = b.towerFloor {
                s.highestTowerFloor = max(s.highestTowerFloor, fl)
            }
            var totalLvUp = 0
            for i in s.squad.indices {
                let share = (i == s.activeViceIndex) ? b.rewardXP : max(10, b.rewardXP / 2)
                let res = BattleEngine.applyXP(to: s.squad[i], gained: share)
                s.squad[i] = res.updated
                totalLvUp += res.levelsGained
            }
            b.log.append("👑 VICTORY! +\(PokeCurrency.format(b.rewardPoke)) · +\(b.rewardXP) XP\(totalLvUp > 0 ? " · LEVEL UP (+\(totalLvUp))!" : "")")
            SoundManager.shared.playJackpot()
        } else {
            // Canonical 3-Lives rule (unlike comedic Anika Virus, real battle blackouts deduct 1 life)
            s.lives = max(0, s.lives - 1)
            for i in s.squad.indices { s.squad[i].currentHP = s.squad[i].maxHP }
            if BattleEngine.isCanonicallyBanned(lives: s.lives, minPartyLevel: s.squad.map(\.level).min() ?? 1) {
                s.isBanned = true
                s.banReason = "You lost all 3 canonical Battle T.O.W.E.R. lives!"
            } else {
                b.log.append("💔 Squad fainted! Lost 1 life (\(s.lives)/3 left). Revived by Lord Context (L).")
            }
            SoundManager.shared.playAnikaOof()
        }
        save = s
        persistSave()
        battle = b
    }

    public func closeFinishedBattle() {
        battle = nil
    }
}
