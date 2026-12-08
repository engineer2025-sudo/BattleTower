import Foundation

/// Deterministic SplitMix64 RNG for reproducible simulations & unit tests.
public struct SplitMix64: RandomNumberGenerator, Sendable {
    private var state: UInt64
    public init(seed: UInt64) {
        self.state = seed == 0 ? 0x9E3779B97F4A7C15 : seed
    }
    public mutating func next() -> UInt64 {
        state &+= 0x9E3779B97F4A7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58476D1CE4E5B9
        z = (z ^ (z >> 27)) &* 0x94D049BB133111EB
        return z ^ (z >> 31)
    }
    public mutating func nextUnitDouble() -> Double {
        Double(next() >> 11) * (1.0 / Double(1 << 53))
    }
}

public struct FighterStats: Sendable, Equatable {
    public let maxHP: Int
    public let atk: Int
    public let def: Int
    public let spd: Int
    public let critChance: Double
}

public struct DamageBreakdown: Sendable {
    public let expectedDamage: Int
    public let typeMultiplier: Double
    public let stabMultiplier: Double
    public let distanceMultiplier: Double
    public let isCrit: Bool
    public let finalDamage: Int
}

public struct BattleEngine {

    public static func evolutionMultiplier(stage: Int) -> Double {
        switch stage {
        case 2: return 1.18
        case 3: return 1.38
        default: return 1.0
        }
    }

    public static func evolutionUnlockLevel(nextStage: Int) -> Int {
        nextStage == 2 ? 28 : 62
    }

    public static func computeStats(
        speciesID: FakemonID,
        level: Int,
        stage: Int = 1,
        classID: TowerClassID? = nil,
        weaponID: WeaponID? = nil
    ) -> FighterStats {
        let sp = CanonicalData.species(speciesID)
        let lv = max(1, min(100, level))
        let evo = evolutionMultiplier(stage: stage)
        let cls = classID.map { CanonicalData.towerClass($0) }
        let wep = weaponID.flatMap { CanonicalData.weapon($0) }
        let ancientMult = (classID == .ancientArtist && (wep?.isAncientSeries == true)) ? 1.25 : 1.0

        let maxHP = Int((Double(sp.baseStats.hp) * (0.95 + Double(lv) * 0.042) * evo + 24.0).rounded())
        let baseAtk = Double(sp.baseStats.atk) * (0.45 + Double(lv) * 0.022) * evo
        let wepAtk = Double(wep?.atkBonus ?? 0) * ancientMult
        let atk = Int(((baseAtk + wepAtk) * (1.0 + (cls?.atkBonusPct ?? 0))).rounded())

        let baseDef = Double(sp.baseStats.def) * (0.45 + Double(lv) * 0.021) * evo
        let def = Int((baseDef + Double(wep?.defBonus ?? 0)).rounded())

        let baseSpd = Double(sp.baseStats.spd) * (0.45 + Double(lv) * 0.020) * evo
        let spd = max(10, Int((baseSpd + Double(wep?.spdBonus ?? 0)).rounded()))

        let crit = min(0.65, 0.06 + (cls?.critBonus ?? 0) + (wep?.critBonus ?? 0))
        return FighterStats(maxHP: maxHP, atk: atk, def: def, spd: spd, critChance: crit)
    }

    public static func makeOwnedVice(speciesID: FakemonID, level: Int, stage: Int = 1) -> OwnedVice {
        let clampedLv = max(1, min(100, level))
        let st = computeStats(speciesID: speciesID, level: clampedLv, stage: stage)
        return OwnedVice(
            speciesID: speciesID,
            level: clampedLv,
            evolutionStage: stage,
            xp: 0,
            maxHP: st.maxHP,
            currentHP: st.maxHP,
            atk: st.atk,
            def: st.def,
            spd: st.spd
        )
    }

    /// Maps Form 1...10 to Level (Form 10 = Lv. 100!)
    public static func levelForForm(_ form: Int) -> Int {
        max(1, min(10, form)) * 10
    }

    public static func xpForNextLevel(_ level: Int) -> Int {
        Int((90.0 + Double(level) * 26.0 + Double(level * level) * 0.65).rounded())
    }

    public static func applyXP(to vice: OwnedVice, gained: Int) -> (updated: OwnedVice, levelsGained: Int) {
        var v = vice
        v.xp += max(0, gained)
        var gainedLv = 0
        while v.level < 100 {
            let need = xpForNextLevel(v.level)
            if v.xp < need { break }
            v.xp -= need
            v.level += 1
            gainedLv += 1
        }
        if v.level >= 100 {
            v.level = 100
            v.xp = 0
        }
        let st = computeStats(speciesID: v.speciesID, level: v.level, stage: v.evolutionStage)
        let hpDelta = max(0, st.maxHP - v.maxHP)
        v.maxHP = st.maxHP
        v.currentHP = min(st.maxHP, v.currentHP + hpDelta)
        v.atk = st.atk
        v.def = st.def
        v.spd = st.spd
        return (v, gainedLv)
    }

    public static func canEvolve(_ vice: OwnedVice, inventory: [String: Int]) -> (eligible: Bool, nextStage: Int?, usesStone: Bool, requiredLevel: Int) {
        guard vice.evolutionStage < 3 else { return (false, nil, false, 100) }
        let next = vice.evolutionStage + 1
        let req = evolutionUnlockLevel(nextStage: next)
        if vice.level >= req {
            return (true, next, false, req)
        }
        if (inventory["solar-shard"] ?? 0) > 0 {
            return (true, next, true, req)
        }
        return (false, next, false, req)
    }

    public static func evolve(_ vice: OwnedVice) -> OwnedVice {
        var v = vice
        v.evolutionStage = min(3, v.evolutionStage + 1)
        let st = computeStats(speciesID: v.speciesID, level: v.level, stage: v.evolutionStage)
        v.maxHP = st.maxHP
        v.currentHP = st.maxHP
        v.atk = st.atk
        v.def = st.def
        v.spd = st.spd
        return v
    }

    /// Exact canonical S.T.A.B.: 1.5× matching type, stacked to 2.25× (1.5 × 1.5) when Ace is LOCKED-IN!
    public static func stabMultiplier(moveType: PokemonType, attackerTypes: [PokemonType], isAceLockedIn: Bool) -> Double {
        guard attackerTypes.contains(moveType) else { return 1.0 }
        return isAceLockedIn ? TowerCanonRules.stackedAceStabMultiplier : TowerCanonRules.baseStabMultiplier
    }

    public static func distanceWeaponMultiplier(distance: BattleDistance, weaponID: WeaponID?) -> Double {
        guard let wid = weaponID, let wep = CanonicalData.weapon(wid) else { return 1.0 }
        switch (distance, wep.rangeTag) {
        case (.close, .close): return 1.18
        case (.mid, .mid): return 1.15
        case (.far, .long): return 1.20
        case (.far, .close): return 0.90
        case (.close, .long): return 0.92
        default: return 1.0
        }
    }

    public static func calculateDamage<R: RandomNumberGenerator>(
        attackerSpecies: FakemonID,
        attackerLevel: Int,
        attackerStage: Int,
        attackerClass: TowerClassID?,
        attackerWeapon: WeaponID?,
        isAceLockedIn: Bool,
        defenderSpecies: FakemonID,
        defenderLevel: Int,
        defenderStage: Int,
        move: ViceMove,
        distance: BattleDistance,
        rng: inout R
    ) -> DamageBreakdown {
        guard move.power > 0 else {
            return DamageBreakdown(expectedDamage: 0, typeMultiplier: 1, stabMultiplier: 1, distanceMultiplier: 1, isCrit: false, finalDamage: 0)
        }
        let atkSp = CanonicalData.species(attackerSpecies)
        let defSp = CanonicalData.species(defenderSpecies)
        let atkStats = computeStats(speciesID: attackerSpecies, level: attackerLevel, stage: attackerStage, classID: attackerClass, weaponID: attackerWeapon)
        let defStats = computeStats(speciesID: defenderSpecies, level: defenderLevel, stage: defenderStage)

        let typeMult = PokemonTypeChart.multiplier(attack: move.type, against: defSp.types)
        let stab = stabMultiplier(moveType: move.type, attackerTypes: atkSp.types, isAceLockedIn: isAceLockedIn)
        let distMult = distanceWeaponMultiplier(distance: distance, weaponID: attackerWeapon)

        if typeMult == 0 {
            return DamageBreakdown(expectedDamage: 0, typeMultiplier: 0, stabMultiplier: stab, distanceMultiplier: distMult, isCrit: false, finalDamage: 0)
        }

        let levelFactor = (2.0 * Double(attackerLevel) / 5.0 + 2.0)
        let raw = (levelFactor * Double(move.power) * (Double(atkStats.atk) / max(1.0, Double(defStats.def)))) / 18.0 + 4.0
        let expected = max(1, Int((raw * typeMult * stab * distMult).rounded()))
        let variance = 0.90 + Double(rng.next() % 200) / 1000.0
        let critRoll = Double(rng.next() % 1000) / 1000.0
        let isCrit = critRoll < atkStats.critChance
        let finalDmg = max(1, Int((Double(expected) * variance * (isCrit ? 1.5 : 1.0)).rounded()))

        return DamageBreakdown(
            expectedDamage: expected,
            typeMultiplier: typeMult,
            stabMultiplier: stab,
            distanceMultiplier: distMult,
            isCrit: isCrit,
            finalDamage: finalDmg
        )
    }

    public static func tickStatus(_ state: StatusState, maxHP: Int) -> (hpDelta: Int, next: StatusState, message: String?) {
        guard state.kind != .none, state.turnsRemaining > 0 else {
            return (0, StatusState(), nil)
        }
        let rem = state.turnsRemaining - 1
        let next = rem > 0 ? StatusState(kind: state.kind, turnsRemaining: rem) : StatusState()
        switch state.kind {
        case .burn:
            let dmg = max(1, Int((Double(maxHP) * 0.07).rounded()))
            return (-dmg, next, "Burn dealt -\(dmg) HP!")
        case .hex:
            let dmg = max(1, Int((Double(maxHP) * 0.08).rounded()))
            return (-dmg, next, "Spectral Hex dealt -\(dmg) HP!")
        case .aegis:
            let heal = max(1, Int((Double(maxHP) * 0.05).rounded()))
            return (heal, next, "Aegis restored +\(heal) HP!")
        case .none:
            return (0, StatusState(), nil)
        }
    }

    public static func smartChooseMove(
        enemy: OwnedVice,
        player: OwnedVice,
        distance: BattleDistance
    ) -> ViceMove {
        let sp = CanonicalData.species(enemy.speciesID)
        let hpRatio = Double(enemy.currentHP) / max(1.0, Double(enemy.maxHP))
        if hpRatio < 0.34, let heal = sp.moves.first(where: { $0.healFraction > 0 }) {
            return heal
        }
        var dummy = SplitMix64(seed: 1337)
        var bestMove = sp.moves[0]
        var bestScore = -1.0
        for mv in sp.moves where mv.power > 0 {
            let bd = calculateDamage(
                attackerSpecies: enemy.speciesID, attackerLevel: enemy.level, attackerStage: enemy.evolutionStage,
                attackerClass: nil, attackerWeapon: nil, isAceLockedIn: false,
                defenderSpecies: player.speciesID, defenderLevel: player.level, defenderStage: player.evolutionStage,
                move: mv, distance: distance, rng: &dummy
            )
            let score = Double(bd.expectedDamage) * mv.accuracy
            if score > bestScore {
                bestScore = score
                bestMove = mv
            }
        }
        return bestMove
    }

    public static func captureChance(enemyHP: Int, enemyMaxHP: Int, orbMultiplier: Double) -> Double {
        let ratio = max(0.0, min(1.0, Double(enemyHP) / max(1.0, Double(enemyMaxHP))))
        let raw = (0.18 + (1.0 - ratio) * 0.62) * orbMultiplier
        return max(0.12, min(0.96, raw))
    }

    public static func isCanonicallyBanned(lives: Int, minPartyLevel: Int) -> Bool {
        lives <= 0 || minPartyLevel < TowerCanonRules.minLegalLevel
    }

    public static func levelTierLabel(_ level: Int) -> (title: String, hex: UInt32) {
        if level >= 95 { return ("OWNER TIER", 0xFFDF6E) }
        if level >= 80 { return ("SENIOR (L) APEX", 0xFB7185) }
        if level >= 65 { return ("LEGENDARY (L)", 0xC084FC) }
        if level >= 50 { return ("RADIANT ACE", 0x38E8FF) }
        if level >= 30 { return ("TOWER VETERAN", 0x52E594) }
        if level >= 15 { return ("BOULEVARD RIVAL", 0xF4CF6A) }
        return ("FRESHMAN NOOB", 0xCBD5E1)
    }
}
