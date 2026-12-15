import Foundation

// MARK: - Canonical Constants (Battle T.O.W.E.R. Study Guides & Answer Keys)

public enum TowerCanonRules {
    public static let totalPokedex: Int = 1_025
    public static let totalLegendaries: Int = 94
    public static let totalMythicals: Int = 23
    public static let allLegendariesAreMythicals: Bool = false
    public static let startingLives: Int = 3
    public static let minLegalLevel: Int = 1
    public static let maxLevel: Int = 100
    public static let maxAcesAllowed: Int = 1
    public static let baseStabMultiplier: Double = 1.5
    public static let aceExtraStabMultiplier: Double = 1.5
    public static let stackedAceStabMultiplier: Double = 2.25 // 1.5 * 1.5
    public static let anikaVirusCycles: Int = 6
    public static let anikaSurviveBonusPoke: Int = 450_000
    public static let anikaEscapeBonusPoke: Int = 750_000
    public static let ownerFirstGreetGiftPoke: Int = 1_000_000
    public static let fabianEleganceThreshold: Int = 55
    public static let fabianEleganceGiftPoke: Int = 3_500_000
}

// MARK: - 18 Canonical Pokémon Types

public enum PokemonType: String, CaseIterable, Codable, Sendable, Hashable, Identifiable {
    case normal = "Normal"
    case fire = "Fire"
    case water = "Water"
    case electric = "Electric"
    case grass = "Grass"
    case ice = "Ice"
    case fighting = "Fighting"
    case poison = "Poison"
    case ground = "Ground"
    case flying = "Flying"
    case psychic = "Psychic"
    case bug = "Bug"
    case rock = "Rock"
    case ghost = "Ghost"
    case dragon = "Dragon"
    case dark = "Dark"
    case steel = "Steel"
    case fairy = "Fairy"

    public var id: String { rawValue }

    public var hexColor: UInt32 {
        switch self {
        case .normal: return 0xA8A77A
        case .fire: return 0xEE8130
        case .water: return 0x6390F0
        case .electric: return 0xF7D02C
        case .grass: return 0x7AC74C
        case .ice: return 0x96D9D6
        case .fighting: return 0xC22E28
        case .poison: return 0xA33EA1
        case .ground: return 0xE2BF65
        case .flying: return 0xA98FF3
        case .psychic: return 0xF95587
        case .bug: return 0xA6B91A
        case .rock: return 0xB6A136
        case .ghost: return 0x735797
        case .dragon: return 0x6F35FC
        case .dark: return 0x705746
        case .steel: return 0xB7B7CE
        case .fairy: return 0xD685AD
        }
    }
}

// MARK: - 23 Canonical Real-Time Fakémon IDs (ZERO invented species)

public enum FakemonID: String, CaseIterable, Codable, Sendable, Hashable, Identifiable {
    case taybel
    case noob
    case ritrrockol
    case amongus
    case frugue
    case chillmantis
    case fangborn
    case discaled
    case magistreel
    case virex
    case valididdly
    case raikitsu
    case viscosythe
    case wingz07
    case jpsymbol
    case draghastor
    case chromatic
    case videochairaquazaex
    case egnever
    case seddot
    case dayrazaqaz
    case isor
    case calyrexhollow

    public var id: String { rawValue }

    public static let featuredStarters: [FakemonID] = [
        .taybel, .noob, .amongus, .raikitsu, .chillmantis, .draghastor
    ]
}

public enum BodySilhouette: String, Codable, Sendable {
    case table, blocky, boulder, bean, frog, mantis, wolf, dragon, eel, bug, orb, fox, scythe, bird, shield, prism, chair, rider
}

public enum StatusEffectKind: String, Codable, Sendable {
    case none, burn, hex, aegis
}

public struct StatusState: Codable, Equatable, Sendable {
    public var kind: StatusEffectKind
    public var turnsRemaining: Int

    public init(kind: StatusEffectKind = .none, turnsRemaining: Int = 0) {
        self.kind = kind
        self.turnsRemaining = turnsRemaining
    }
}

public struct ViceMove: Codable, Sendable, Hashable, Identifiable {
    public let id: String
    public let name: String
    public let type: PokemonType
    public let power: Int // 0 = status / heal move
    public let accuracy: Double // 0.0...1.0
    public let healFraction: Double
    public let appliesStatus: StatusEffectKind
    public let description: String

    public init(
        id: String,
        name: String,
        type: PokemonType,
        power: Int,
        accuracy: Double = 0.96,
        healFraction: Double = 0,
        appliesStatus: StatusEffectKind = .none,
        description: String
    ) {
        self.id = id
        self.name = name
        self.type = type
        self.power = power
        self.accuracy = accuracy
        self.healFraction = healFraction
        self.appliesStatus = appliesStatus
        self.description = description
    }
}

public struct BaseStats: Codable, Sendable, Hashable {
    public let hp: Int
    public let atk: Int
    public let def: Int
    public let spd: Int

    public init(hp: Int, atk: Int, def: Int, spd: Int) {
        self.hp = hp
        self.atk = atk
        self.def = def
        self.spd = spd
    }
}

public struct FakemonSpecies: Codable, Sendable, Identifiable {
    public let id: FakemonID
    public let name: String
    public let title: String
    public let types: [PokemonType]
    public let baseStats: BaseStats
    public let primaryHex: UInt32
    public let accentHex: UInt32
    public let silhouette: BodySilhouette
    public let stage2Name: String
    public let stage3Name: String
    public let adoptPoke: Int
    public let lore: String
    public let moves: [ViceMove]

    public func formName(for stage: Int) -> String {
        switch stage {
        case 2: return stage2Name
        case 3: return stage3Name
        default: return name
        }
    }
}

public struct OwnedVice: Codable, Sendable, Identifiable, Equatable {
    public let id: UUID
    public var speciesID: FakemonID
    public var level: Int
    public var evolutionStage: Int // 1, 2, or 3
    public var xp: Int
    public var maxHP: Int
    public var currentHP: Int
    public var atk: Int
    public var def: Int
    public var spd: Int

    public init(
        id: UUID = UUID(),
        speciesID: FakemonID,
        level: Int,
        evolutionStage: Int = 1,
        xp: Int = 0,
        maxHP: Int,
        currentHP: Int,
        atk: Int,
        def: Int,
        spd: Int
    ) {
        self.id = id
        self.speciesID = speciesID
        self.level = level
        self.evolutionStage = evolutionStage
        self.xp = xp
        self.maxHP = maxHP
        self.currentHP = currentHP
        self.atk = atk
        self.def = def
        self.spd = spd
    }
}

// MARK: - 6 Canonical Classes

public enum TowerClassID: String, CaseIterable, Codable, Sendable, Identifiable {
    case ace
    case necromancer
    case ancientArtist = "ancient_artist"
    case martialArtist = "martial_artist"
    case doctor
    case sharpshooter

    public var id: String { rawValue }
}

public struct TowerClassDef: Codable, Sendable, Identifiable {
    public let id: TowerClassID
    public let name: String
    public let shortCode: String
    public let requiredItemLabel: String
    public let requiredItemID: String?
    public let requiredItemQty: Int
    public let atkBonusPct: Double
    public let healBonusPct: Double
    public let critBonus: Double
    public let passiveSummary: String
}

// MARK: - 20 Canonical Weapons (Original 17 + Ancient Series incl. 1 TB RAM Sword)

public enum WeaponRangeTag: String, Codable, Sendable {
    case close = "Close"
    case mid = "Mid"
    case long = "Long"
}

public enum BattleDistance: String, CaseIterable, Codable, Sendable, Identifiable {
    case close = "Close"
    case mid = "Mid"
    case far = "Far"

    public var id: String { rawValue }
}

public enum WeaponID: String, CaseIterable, Codable, Sendable, Identifiable {
    case chanook
    case pistol
    case knife
    case switchblade
    case ancientSwitchblade = "ancient-switchblade"
    case lavaSword = "lava-sword"
    case ancientShield = "ancient-shield"
    case ak47 = "ak-47"
    case greatsword
    case shuriken
    case axe
    case cursedAnchor = "cursed-anchor"
    case doctorsKnife = "doctors-knife"
    case scythe
    case depins
    case kunai
    case isoluney
    // Turn 10 Ancient Relic additions
    case ancientShards = "ancient-shards"
    case ancientSword = "ancient-sword"
    case ancientGreatsword = "ancient-greatsword"

    public var id: String { rawValue }
}

public struct WeaponDef: Codable, Sendable, Identifiable {
    public let id: WeaponID
    public let name: String
    public let category: String
    public let rangeTag: WeaponRangeTag
    public let atkBonus: Int
    public let defBonus: Int
    public let spdBonus: Int
    public let critBonus: Double
    public let pricePoke: Int
    public let isAncientSeries: Bool
    public let isOriginal17: Bool
    public let priceNote: String?
    public let description: String
}

// MARK: - 7 User-Given NPCs ONLY (ZERO invented characters)

public enum NpcID: String, CaseIterable, Codable, Sendable, Identifiable {
    case car
    case fabian
    case radiance
    case lordContext = "lord_context"
    case senior
    case anika
    case theOwner = "the_owner"

    public var id: String { rawValue }
}

public enum NpcShortcut: String, Codable, Sendable {
    case race
    case casino
    case boutique
    case mart
    case tower
    case anikaChase
    case ownerGreet
}

public struct NpcDef: Codable, Sendable, Identifiable {
    public let id: NpcID
    public let name: String
    public let role: String
    public let portraitFilename: String
    public let accentHex: UInt32
    public let outfitPrimaryHex: UInt32
    public let outfitTrimHex: UInt32
    public let worldX: Float
    public let worldZ: Float
    public let rotationY: Float
    public let recommendedLevel: Int
    public let rewardPoke: Int
    public let canBattle: Bool
    public let team: [FakemonID]
    public let shortcut: NpcShortcut
    public let greeting: String
    public let winQuote: String
    public let loseQuote: String
    public let funnyQuips: [String]
    public let tips: [String]
}

// MARK: - Items, Wardrobe, Tower, Race, Anika Series, Exam

public enum ItemCategory: String, Codable, Sendable {
    case heal, capture, evolution, classRelic, virusCure, boost
}

public struct ShopItemDef: Codable, Sendable, Identifiable {
    public let id: String
    public let name: String
    public let icon: String
    public let category: ItemCategory
    public let pricePoke: Int
    public let value: Int
    public let description: String
}

public enum WardrobeSlot: String, CaseIterable, Codable, Sendable, Identifiable {
    case top = "Top"
    case headwear = "Head"
    case accessory = "Aura"

    public var id: String { rawValue }
}

public struct WardrobeItemDef: Codable, Sendable, Identifiable {
    public let id: String
    public let name: String
    public let slot: WardrobeSlot
    public let pricePoke: Int
    public let elegance: Int
    public let colorHex: UInt32
    public let isCanonicalTShirt: Bool
    public let description: String
}

public struct PlayerOutfit: Codable, Sendable, Equatable {
    public var topID: String
    public var headwearID: String
    public var accessoryID: String

    public static let starter = PlayerOutfit(
        topID: "tshirt-tower-classic",
        headwearID: "head-none",
        accessoryID: "acc-gold-chain"
    )
}

public struct TowerFloorDef: Codable, Sendable, Identifiable {
    public let id: Int // 1...10
    public let title: String
    public let bossNpcID: NpcID
    public let bossDisplayName: String
    public let level: Int
    public let rewardPoke: Int
    public let rewardXP: Int
    public let quote: String
    public let team: [FakemonID]
}

public struct RaceCheckpointDef: Codable, Sendable, Identifiable {
    public let id: Int
    public let x: Float
    public let z: Float
    public let label: String
}

public enum AnikaQuickAction: String, Codable, Sendable {
    case summonAnika
    case openMart
    case summonCar
    case openTower
    case summonOwner
}

public struct AnikaEpisodeDef: Codable, Sendable, Identifiable {
    public let id: String
    public let episodeNumber: Int
    public let title: String
    public let tagline: String
    public let rewardPoke: Int
    public let target: Int
    public let quickAction: AnikaQuickAction
    public let quickActionLabel: String
    public let transcript: String
}

public struct ExamQuestionDef: Codable, Sendable, Identifiable {
    public let id: String
    public let prompt: String
    public let choices: [String]
    public let correctIndex: Int
    public let explanation: String
}

public struct StudyGuideAnswerDef: Codable, Sendable, Identifiable {
    public let id: String
    public let question: String
    public let answer: String
}

// MARK: - Graphics & Thermal-Safe 60 FPS Settings

public enum MetalQualityPreset: String, CaseIterable, Codable, Sendable, Identifiable {
    case turbo60 = "Turbo 60"
    case balanced = "High 60"
    case ultraMetal = "Ultra Metal"

    public var id: String { rawValue }
}

public enum TimeOfDayMode: String, CaseIterable, Codable, Sendable, Identifiable {
    case golden = "Golden Hour"
    case sunset = "Vice Sunset"
    case midnight = "Neon Midnight"
    case noon = "Gold Noon"

    public var id: String { rawValue }
}

public struct GraphicsConfig: Codable, Sendable, Equatable {
    public var preset: MetalQualityPreset = .balanced
    public var timeOfDay: TimeOfDayMode = .golden
    public var shadowsEnabled: Bool = true
    public var particlesEnabled: Bool = true
    public var targetFPS: Int = 60
    public var autoThermalScale: Bool = true
    public var hapticsEnabled: Bool = true
    public var soundEnabled: Bool = true

    public init() {}
}

// MARK: - Tower Registry & The Radiance–Senior Covenant (Section 19 Administrative Transfer)

/// Legal record created on the device when a Qualifying Registration signs Section 19.
public struct AdminTransferRecord: Codable, Sendable, Equatable {
    public var fromLegal: String
    public var fromAlias: String
    public var toLegal: String
    public var toAlias: String
    public var transferredAt: Date
    public var minimumUntil: Date
    public var seniorAuthorized: Bool
    public var seniorSignature: String
    public var authorizedAt: Date?
    public var reclaimedAt: Date?

    public init(fromLegal: String, fromAlias: String, toLegal: String, toAlias: String, transferredAt: Date, minimumUntil: Date) {
        self.fromLegal = fromLegal
        self.fromAlias = fromAlias
        self.toLegal = toLegal
        self.toAlias = toAlias
        self.transferredAt = transferredAt
        self.minimumUntil = minimumUntil
        self.seniorAuthorized = false
        self.seniorSignature = ""
        self.authorizedAt = nil
        self.reclaimedAt = nil
    }
}

/// Pure, deterministic registration rules — case-insensitive, whitespace-insensitive.
public enum RegistrationLogic {
    /// Lowercases and collapses ALL internal/edge whitespace (tabs, newlines, double spaces).
    public static func normalizeName(_ raw: String) -> String {
        raw.lowercased()
            .split(whereSeparator: { $0.isWhitespace })
            .joined(separator: " ")
    }

    /// Section 19 trigger: username "Radiance" OR legal name "Akshaj Iyengar" — any case, any spacing.
    public static func isRadianceAkshajRegistration(username: String, legalName: String) -> Bool {
        normalizeName(username) == "radiance" || normalizeName(legalName) == "akshaj iyengar"
    }

    /// Builds the mandatory 6-calendar-month administrative transfer.
    public static func makeAdministrativeTransfer(now: Date = Date()) -> AdminTransferRecord {
        let until = Calendar.current.date(byAdding: .month, value: 6, to: now)
            ?? now.addingTimeInterval(60 * 60 * 24 * 183)
        return AdminTransferRecord(
            fromLegal: "Akshaj Iyengar", fromAlias: "Radiance",
            toLegal: "Arnav Kochar", toAlias: "Senior",
            transferredAt: now, minimumUntil: until
        )
    }

    public static func minimumPeriodElapsed(_ transfer: AdminTransferRecord, now: Date = Date()) -> Bool {
        now >= transfer.minimumUntil
    }

    /// Senior (Arnav Kochar) must personally sign to authorize the return. Case-insensitive.
    public static func isSeniorSignatureValid(_ raw: String) -> Bool {
        normalizeName(raw) == "arnav kochar"
    }

    /// After Senior authorizes, Radiance (Akshaj Iyengar) signs to directly reclaim. Case-insensitive.
    public static func isRegistrantReclaimSignatureValid(_ raw: String) -> Bool {
        normalizeName(raw) == "akshaj iyengar"
    }
}

// MARK: - Persistent Save State

public struct GameSaveState: Codable, Sendable {
    public var username: String
    public var levelMethodLabel: String
    public var lives: Int
    public var isBanned: Bool
    public var banReason: String?
    public var pokedollars: Int
    public var activeClass: TowerClassID
    public var unlockedClasses: [TowerClassID]
    public var aceViceID: UUID?
    public var equippedWeapon: WeaponID?
    public var ownedWeapons: [WeaponID]
    public var squad: [OwnedVice]
    public var vault: [OwnedVice]
    public var dexCaught: [FakemonID]
    public var activeViceIndex: Int
    public var inventory: [String: Int]
    public var ownedWardrobe: [String]
    public var outfit: PlayerOutfit
    public var battlesWon: Int
    public var highestTowerFloor: Int
    public var casinoWins: Int
    public var racesCompleted: Int
    public var bestRaceSeconds: Double?
    public var impressedFabian: Bool
    public var passedExam: Bool
    public var ownerGreetingSeen: Bool
    public var anikaChasesTriggered: Int
    public var anikaChasesEscaped: Int
    public var anikaVirusDeaths: Int
    public var anikaCuresUsed: Int
    public var claimedAnikaEpisodes: [String]
    public var graphics: GraphicsConfig
    // Registry (v5.6) — optional so pre-registry saves keep decoding.
    public var legalName: String? = nil
    public var signature: String? = nil
    public var registeredAt: Date? = nil
    public var adminTransfer: AdminTransferRecord? = nil
    /// nil = pre-v5.6 legacy save (grandfathered: Owner voice stays audible).
    public var ownerVoiceAuthorized: Bool? = nil
    /// File name (in Documents) of the auto-generated Radiance–Senior Covenant PDF, if any.
    public var covenantPDFFilename: String? = nil
    /// In-person Party 2 (Developer a.k.a. “Senior”) signature typed on this device, if stamped in.
    public var partyTwoSignature: String? = nil
    public var partyTwoSignedAt: Date? = nil
    /// THE OWNER's optional countersign typed on this device, if stamped in.
    public var ownerSignature: String? = nil
    public var ownerSignedAt: Date? = nil

    public init(username: String, starter: OwnedVice, levelMethodLabel: String) {
        self.username = username
        self.levelMethodLabel = levelMethodLabel
        self.lives = TowerCanonRules.startingLives
        self.isBanned = starter.level < TowerCanonRules.minLegalLevel
        self.banReason = starter.level < TowerCanonRules.minLegalLevel
            ? "Canonical Lv. 0 Ban triggered."
            : nil
        self.pokedollars = PokeCurrency.startingPokedollars
        self.activeClass = .ace
        self.unlockedClasses = [.ace]
        self.aceViceID = starter.id
        self.equippedWeapon = nil
        self.ownedWeapons = []
        self.squad = [starter]
        self.vault = []
        self.dexCaught = [starter.speciesID]
        self.activeViceIndex = 0
        self.inventory = [
            "aether-potion": 3,
            "gold-elixir": 1,
            "anti-anika-patch": 1,
            "aura-tonic": 1,
            "pokedollar-orb": 4,
            "sovereign-orb": 1,
            "solar-shard": 1
        ]
        self.ownedWardrobe = [
            "tshirt-tower-classic",
            "head-none",
            "acc-gold-chain"
        ]
        self.outfit = .starter
        self.battlesWon = 0
        self.highestTowerFloor = 0
        self.casinoWins = 0
        self.racesCompleted = 0
        self.bestRaceSeconds = nil
        self.impressedFabian = false
        self.passedExam = false
        self.ownerGreetingSeen = false
        self.anikaChasesTriggered = 0
        self.anikaChasesEscaped = 0
        self.anikaVirusDeaths = 0
        self.anikaCuresUsed = 0
        self.claimedAnikaEpisodes = []
        self.graphics = GraphicsConfig()
    }
}
