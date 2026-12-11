import XCTest
#if canImport(BattleTowerCore)
@testable import BattleTowerCore
#else
@testable import BattleTower
#endif

final class BattleTowerCoreTests: XCTestCase {

    func testExactly7UserGivenNPCsAndZeroInventedNames() {
        XCTAssertEqual(CanonicalData.npcs.count, 7)
        let names = Set(CanonicalData.npcs.map(\.name))
        for exact in ["Car", "Gentleman Fabian", "Radiance", "Lord Context (L)", "Senior (L)", "Anika", "THE OWNER"] {
            XCTAssertTrue(names.contains(exact), "Missing NPC: \(exact)")
        }
        for banned in ["Madame Camille", "Viktor \"Ace\" Vance", "Elena Sol", "DJ Sol", "Dr. Maris"] {
            XCTAssertFalse(names.contains(banned), "Banned invented NPC present: \(banned)")
        }
    }

    func testExactly23CanonicalRealTimeFakemonVerbatim() {
        XCTAssertEqual(CanonicalData.fakemons.count, 23)
        let expected = [
            "Taybel", "Noob", "Ritrockol", "Among Us", "Frugue", "Chillmantis",
            "Fangborn", "Discaled", "Magistreel", "Virex", "Valididdly", "Raikitsu",
            "Viscosythe", "Wingz07", "Japanese Symbol for Beginner", "Draghastor",
            "Chromatic", "Videochairaquazaex", "Egnever", "sed.____", "Dayrazaqaz",
            "Isor", "Calyrex-Hollow Rider"
        ]
        XCTAssertEqual(CanonicalData.fakemons.map(\.name), expected)
    }

    func testWeakPokedollarEconomyAnd1TBRamAncientSword() {
        XCTAssertEqual(PokeCurrency.symbol, "₽")
        XCTAssertEqual(PokeCurrency.pokedollarsPerUSD, 10_000)
        XCTAssertEqual(PokeCurrency.oneTbRamUSD, 8_500)
        XCTAssertEqual(PokeCurrency.ancientSwordPokedollars, 85_000_000)
        XCTAssertEqual(CanonicalData.weapons.count, 20)
        XCTAssertEqual(CanonicalData.weapons.filter(\.isOriginal17).count, 17)
        let sword = CanonicalData.weapon(.ancientSword)
        XCTAssertEqual(sword?.usdPrice, 8_500)
        XCTAssertEqual(sword?.pricePoke, 85_000_000)
        XCTAssertNotNil(CanonicalData.weapon(.ancientShards))
        XCTAssertNotNil(CanonicalData.weapon(.ancientSwitchblade))
        XCTAssertNotNil(CanonicalData.weapon(.ancientGreatsword))
    }

    func testComplete18x18PokemonTypeMatrix() {
        XCTAssertEqual(PokemonType.allCases.count, 18)
        XCTAssertEqual(PokemonTypeChart.matrix.count, 18)
        for row in PokemonTypeChart.matrix {
            XCTAssertEqual(row.count, 18)
        }
        XCTAssertEqual(PokemonTypeChart.multiplier(attack: .normal, against: [.ghost]), 0)
        XCTAssertEqual(PokemonTypeChart.multiplier(attack: .electric, against: [.ground]), 0)
        XCTAssertEqual(PokemonTypeChart.multiplier(attack: .dragon, against: [.fairy]), 0)
        XCTAssertEqual(PokemonTypeChart.multiplier(attack: .ice, against: [.dragon, .flying]), 4.0)
        XCTAssertEqual(PokemonTypeChart.multiplier(attack: .fire, against: [.water, .dragon]), 0.25)
    }

    func testCanonicalRulesAceStabAndBanCondition() {
        XCTAssertEqual(BattleEngine.stabMultiplier(moveType: .fire, attackerTypes: [.water], isAceLockedIn: false), 1.0)
        XCTAssertEqual(BattleEngine.stabMultiplier(moveType: .fire, attackerTypes: [.fire], isAceLockedIn: false), 1.5)
        XCTAssertEqual(BattleEngine.stabMultiplier(moveType: .fire, attackerTypes: [.fire], isAceLockedIn: true), 2.25, accuracy: 1e-6)
        XCTAssertTrue(BattleEngine.isCanonicallyBanned(lives: 0, minPartyLevel: 50))
        XCTAssertTrue(BattleEngine.isCanonicallyBanned(lives: 3, minPartyLevel: 0))
        XCTAssertFalse(BattleEngine.isCanonicallyBanned(lives: 3, minPartyLevel: 1))
        XCTAssertEqual(BattleEngine.levelForForm(10), 100)
        XCTAssertEqual(TowerCanonRules.totalPokedex, 1_025)
        XCTAssertEqual(TowerCanonRules.totalLegendaries, 94)
        XCTAssertEqual(TowerCanonRules.totalMythicals, 23)
        XCTAssertFalse(TowerCanonRules.allLegendariesAreMythicals)
    }

    func testTShirtsTowerFloorsRaceGatesAndAnikaSeries() {
        XCTAssertEqual(CanonicalData.wardrobeItems.filter(\.isCanonicalTShirt).count, 5)
        XCTAssertEqual(CanonicalData.towerFloors.count, 10)
        XCTAssertEqual(CanonicalData.raceCheckpoints.count, 12)
        XCTAssertEqual(CanonicalData.anikaEpisodes.count, 6)
        XCTAssertEqual(CanonicalData.anikaSeriesTotalPayout, 54_000_000)
        XCTAssertEqual(CanonicalData.classes.count, 6)
        XCTAssertEqual(CanonicalData.examQuestions.count, 12)
    }

    func testEvolutionScalingAndDeterministicDamage() {
        let s1 = BattleEngine.computeStats(speciesID: .taybel, level: 50, stage: 1)
        let s2 = BattleEngine.computeStats(speciesID: .taybel, level: 50, stage: 2)
        let s3 = BattleEngine.computeStats(speciesID: .taybel, level: 50, stage: 3)
        XCTAssertGreaterThan(s2.maxHP, s1.maxHP)
        XCTAssertGreaterThan(s3.atk, s2.atk)

        let mv = CanonicalData.species(.dayrazaqaz).moves[0]
        var r1 = SplitMix64(seed: 4242)
        var r2 = SplitMix64(seed: 4242)
        let d1 = BattleEngine.calculateDamage(
            attackerSpecies: .dayrazaqaz, attackerLevel: 70, attackerStage: 3,
            attackerClass: .ace, attackerWeapon: .ancientSword, isAceLockedIn: true,
            defenderSpecies: .chillmantis, defenderLevel: 60, defenderStage: 2,
            move: mv, distance: .close, rng: &r1
        )
        let d2 = BattleEngine.calculateDamage(
            attackerSpecies: .dayrazaqaz, attackerLevel: 70, attackerStage: 3,
            attackerClass: .ace, attackerWeapon: .ancientSword, isAceLockedIn: true,
            defenderSpecies: .chillmantis, defenderLevel: 60, defenderStage: 2,
            move: mv, distance: .close, rng: &r2
        )
        XCTAssertEqual(d1.finalDamage, d2.finalDamage)
        XCTAssertEqual(d1.typeMultiplier, 4.0) // Fire vs Ice/Bug = 4x!
        XCTAssertEqual(d1.stabMultiplier, 2.25, accuracy: 1e-6)
    }

    // MARK: - v5.6 Registry & §19 Covenant (case-insensitive)

    func testRegistrationMatchIsCaseAndWhitespaceInsensitive() {
        XCTAssertTrue(RegistrationLogic.isRadianceAkshajRegistration(username: "RADIANCE", legalName: "Somebody Else"))
        XCTAssertTrue(RegistrationLogic.isRadianceAkshajRegistration(username: "  rADiancE ", legalName: "Whatever Person"))
        XCTAssertTrue(RegistrationLogic.isRadianceAkshajRegistration(username: "nova", legalName: "AKSHAJ  IYENGAR"))
        XCTAssertTrue(RegistrationLogic.isRadianceAkshajRegistration(username: "nova", legalName: "Akshaj   Iyengar"))
        XCTAssertTrue(RegistrationLogic.isRadianceAkshajRegistration(username: "nova", legalName: "akshaj iyengar"))
        XCTAssertFalse(RegistrationLogic.isRadianceAkshajRegistration(username: "ravi", legalName: "Arnav Kochar"))
        XCTAssertFalse(RegistrationLogic.isRadianceAkshajRegistration(username: "radiantes", legalName: "Akshai Iyengarish"))
    }

    func testAdministrativeTransferStartsNowAndHoldsSixCalendarMonths() {
        let now = Date(timeIntervalSince1970: 1_800_000_000)
        let transfer = RegistrationLogic.makeAdministrativeTransfer(now: now)
        XCTAssertEqual(transfer.fromLegal, "Akshaj Iyengar")
        XCTAssertEqual(transfer.fromAlias, "Radiance")
        XCTAssertEqual(transfer.toLegal, "Arnav Kochar")
        XCTAssertEqual(transfer.toAlias, "Senior")
        XCTAssertFalse(transfer.seniorAuthorized)
        XCTAssertNil(transfer.reclaimedAt)
        XCTAssertFalse(RegistrationLogic.minimumPeriodElapsed(transfer, now: now))
        let justBefore = Calendar.current.date(byAdding: .month, value: 6, to: now)!.addingTimeInterval(-1)
        XCTAssertFalse(RegistrationLogic.minimumPeriodElapsed(transfer, now: justBefore))
        let exactSixMonths = Calendar.current.date(byAdding: .month, value: 6, to: now)!
        XCTAssertTrue(RegistrationLogic.minimumPeriodElapsed(transfer, now: exactSixMonths))
    }

    func testSeniorAndRegistrantSignatureValidationIsCaseInsensitive() {
        XCTAssertTrue(RegistrationLogic.isSeniorSignatureValid("ARNAV KOCHAR"))
        XCTAssertTrue(RegistrationLogic.isSeniorSignatureValid("  arnav   kochar "))
        XCTAssertTrue(RegistrationLogic.isSeniorSignatureValid("Arnav Kochar"))
        XCTAssertFalse(RegistrationLogic.isSeniorSignatureValid("akshaj iyengar"))
        XCTAssertTrue(RegistrationLogic.isRegistrantReclaimSignatureValid(" AKSHAJ  IYENGAR "))
        XCTAssertTrue(RegistrationLogic.isRegistrantReclaimSignatureValid("akshaj iyengar"))
        XCTAssertFalse(RegistrationLogic.isRegistrantReclaimSignatureValid("arnav kochar"))
    }
}
