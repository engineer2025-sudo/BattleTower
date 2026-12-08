#include <cmath>
#include <iostream>
#include <string>

#include "../../unreal/BattleTowerUE5/Source/BattleTowerUE5/Public/DimensionDistanceRules.h"
#include "../../unreal/BattleTowerUE5/Source/BattleTowerUE5/Public/StatusEffectSystem.h"

namespace {

int gPassed = 0;
int gFailed = 0;

void ExpectTrue(bool cond, const std::string& label) {
    if (cond) {
        ++gPassed;
    } else {
        ++gFailed;
        std::cerr << "[FAIL] " << label << "\n";
    }
}

void ExpectNear(float actual, float expected, float eps, const std::string& label) {
    if (std::fabs(actual - expected) <= eps) {
        ++gPassed;
    } else {
        ++gFailed;
        std::cerr << "[FAIL] " << label << " (got " << actual << ", expected " << expected << ")\n";
    }
}

} // namespace

int main() {
    using namespace BattleTowerCore;

    // 1. Canonical Battle T.O.W.E.R. constants (Assessment I & Final Exam)
    ExpectTrue(kNumPokemonTypes == 18, "18 canonical Pokemon types");
    ExpectTrue(kCanonicalPokedexTotal == 1025, "1,025 canonical Pokedex total");
    ExpectTrue(kCanonicalLegendaryCount == 94, "94 canonical Legendaries");
    ExpectTrue(kCanonicalMythicalCount == 23, "23 canonical Mythicals");
    ExpectTrue(kCanonicalFakemonCount == 23, "23 canonical Real-Time Fakemon");
    ExpectTrue(kCanonicalClassCount == 6, "6 canonical Classes");
    ExpectTrue(kCanonicalWeaponCount == 17, "17 canonical player-accessible Weapons");
    ExpectTrue(kStartingLives == 3, "3 starting Lives");
    ExpectTrue(kMaxAces == 1, "Single Ace rule (max 1 Ace)");

    // 2. Full 18x18 type chart spot checks (immunities, 2x, 0.5x, 4x dual-type)
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Normal, PkType::Ghost), 0.0f, 1e-5f, "Normal -> Ghost immunity");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Electric, PkType::Ground), 0.0f, 1e-5f, "Electric -> Ground immunity");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Dragon, PkType::Fairy), 0.0f, 1e-5f, "Dragon -> Fairy immunity");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Psychic, PkType::Dark), 0.0f, 1e-5f, "Psychic -> Dark immunity");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Ghost, PkType::Normal), 0.0f, 1e-5f, "Ghost -> Normal immunity");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Poison, PkType::Steel), 0.0f, 1e-5f, "Poison -> Steel immunity");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Fire, PkType::Grass), 2.0f, 1e-5f, "Fire -> Grass 2x");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Ice, PkType::Dragon, PkType::Flying), 4.0f, 1e-5f, "Ice -> Dragon/Flying 4x");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Water, PkType::Fire, PkType::Rock), 4.0f, 1e-5f, "Water -> Fire/Rock 4x");
    ExpectNear(ComputePokemonTypeEffectiveness(PkType::Fire, PkType::Water, PkType::Dragon), 0.25f, 1e-5f, "Fire -> Water/Dragon 0.25x");

    // 3. Ace LOCKED-IN stacked 2.25x S.T.A.B.
    ExpectNear(ComputeStabMultiplier(false, false), 1.0f, 1e-5f, "Non-STAB is 1.0x");
    ExpectNear(ComputeStabMultiplier(true, false), 1.5f, 1e-5f, "Base STAB is 1.5x");
    ExpectNear(ComputeStabMultiplier(true, true), 2.25f, 1e-5f, "Ace LOCKED-IN stacked STAB is 2.25x");

    // 4. Distance x Weapon synergy matrix
    ExpectNear(ComputeDistanceWeaponMultiplier(Distance::Close, WeaponRange::Close), 1.18f, 1e-5f, "Close x Close = 1.18x");
    ExpectNear(ComputeDistanceWeaponMultiplier(Distance::Close, WeaponRange::Long), 0.88f, 1e-5f, "Close x Long = 0.88x");
    ExpectNear(ComputeDistanceWeaponMultiplier(Distance::Mid, WeaponRange::Mid), 1.15f, 1e-5f, "Mid x Mid = 1.15x");
    ExpectNear(ComputeDistanceWeaponMultiplier(Distance::Far, WeaponRange::Long), 1.20f, 1e-5f, "Far x Long = 1.20x");
    ExpectNear(ComputeDistanceWeaponMultiplier(Distance::Far, WeaponRange::Close), 0.86f, 1e-5f, "Far x Close = 0.86x");

    // 5. 3-Lives & Level-0 Ban rule
    ExpectTrue(!ShouldBanPlayer(3, 1), "3 lives, Lv.1 is NOT banned");
    ExpectTrue(!ShouldBanPlayer(1, 50), "1 life, Lv.50 is NOT banned");
    ExpectTrue(ShouldBanPlayer(0, 100), "0 lives IS banned");
    ExpectTrue(ShouldBanPlayer(3, 0), "Level 0 IS banned");
    ExpectTrue(ShouldBanPlayer(-1, 25), "Negative lives IS banned");

    // 6. Startup Mode B: Form 1..10 -> Level (10 = Lv. 100 highest)
    ExpectTrue(ConvertFormRankToLevel(1) == 5, "Form 1 = Lv.5");
    ExpectTrue(ConvertFormRankToLevel(5) == 50, "Form 5 = Lv.50");
    ExpectTrue(ConvertFormRankToLevel(10) == 100, "Form 10 = Lv.100 (highest)");
    ExpectTrue(ConvertFormRankToLevel(99) == 100, "Form clamps at 100");

    // 7. Wild Dimensional Rift Capture chance bounds & monotonicity
    const float fullHpAurel = ComputeCaptureChance(100, 100, 1.0f, 18);
    const float lowHpAurel = ComputeCaptureChance(15, 100, 1.0f, 18);
    const float lowHpSov = ComputeCaptureChance(15, 100, 1.85f, 50);
    ExpectTrue(fullHpAurel >= 0.12f && fullHpAurel <= 0.96f, "Capture chance bounded [0.12, 0.96]");
    ExpectTrue(lowHpAurel > fullHpAurel, "Low HP improves Aurel Orb capture rate");
    ExpectTrue(lowHpSov > lowHpAurel && lowHpSov <= 0.96f, "Sovereign Orb outperforms Aurel Orb");

    // 8. City Heat stars, Stunt Jump rewards, Garage tiers
    ExpectTrue(ComputeHeatStars(0.0f) == 0, "Heat 0 -> 0 stars");
    ExpectTrue(ComputeHeatStars(250.0f) == 2, "Heat 250 -> 2 stars");
    ExpectTrue(ComputeHeatStars(600.0f) == 5, "Heat clamps at 5 stars");
    ExpectTrue(ComputeStuntJumpReward(10) == 160, "Stunt 10m -> 160 Aurels");
    ExpectTrue(ComputeStuntJumpReward(200) == 450, "Stunt caps at 450 Aurels");
    ExpectNear(ComputeGarageEngineMult(1), 1.0f, 1e-5f, "Garage Engine T1 = 1.0x");
    ExpectNear(ComputeGarageEngineMult(2), 1.09f, 1e-5f, "Garage Engine T2 = 1.09x");
    ExpectNear(ComputeGarageEngineMult(3), 1.18f, 1e-5f, "Garage Engine T3 = 1.18x");

    // 9. Deterministic battle damage regression
    const int immuneDmg = ComputeDeterministicDamage(
        50, 90, 120, 100, 0.0f, true, false,
        Distance::Mid, WeaponRange::Mid, Dimension::SkyDeck, 20, false, 2, false);
    ExpectTrue(immuneDmg == 0, "Immune attack deals 0 damage");

    const int baseDmg = ComputeDeterministicDamage(
        50, 80, 120, 100, 1.0f, true, false,
        Distance::Mid, WeaponRange::Mid, Dimension::SkyDeck, 20, false, 1, false);
    const int aceDmg = ComputeDeterministicDamage(
        50, 80, 120, 100, 1.0f, true, true,
        Distance::Mid, WeaponRange::Mid, Dimension::CrimsonRift, 20, true, 3, true);
    ExpectTrue(baseDmg > 0 && aceDmg > baseDmg * 2, "Ace LOCKED-IN + Crimson Rift + Crit + Stage 3 Ult scales sharply");

    // 10. StatusEffectSystem & Tactical AI tests (synced with src/engine/battleEngine.ts)
    using namespace BattleTowerTactics;
    const auto burnTick = AdvanceStatusTurn({ StatusId::Burn, 2 }, 200);
    ExpectTrue(burnTick.HpDelta == -14, "Burn deals -7% max HP (-14 of 200)");
    ExpectTrue(burnTick.NextState.Id == StatusId::Burn && burnTick.NextState.TurnsRemaining == 1, "Burn decrements turns");

    const auto aegisTick = AdvanceStatusTurn({ StatusId::Aegis, 1 }, 200);
    ExpectTrue(aegisTick.HpDelta == 10, "Aegis heals +5% max HP (+10 of 200)");
    ExpectTrue(aegisTick.NextState.Id == StatusId::None && aegisTick.NextState.TurnsRemaining == 0, "Aegis clears at 0 turns");

    const auto hexMod = GetStatusModifiers(StatusId::Hex);
    ExpectNear(hexMod.DefMod, 0.86f, 1e-5f, "Hex cuts DEF to 0.86x");
    const auto staticMod = GetStatusModifiers(StatusId::Static);
    ExpectNear(staticMod.SkipTurnChance, 0.18f, 1e-5f, "Static skip chance 18%");

    // Prestige Ranks 1..8
    ExpectTrue(ResolvePrestigeRank(0) == PrestigeRankId::MarinaNewcomer, "0 pts -> Marina Newcomer");
    ExpectTrue(ResolvePrestigeRank(80) == PrestigeRankId::BoulevardCruiser, "80 pts -> Boulevard Cruiser");
    ExpectTrue(ResolvePrestigeRank(450) == PrestigeRankId::CoutureDuelist, "450 pts -> Couture Duelist");
    ExpectTrue(ResolvePrestigeRank(1020) == PrestigeRankId::SovereignOfGold, "1020 pts -> Sovereign of Gold");

    // AI move scoring checks
    const float koScore = ScoreAiMove(MoveCategory::Attack, 95.0f, 1.0f, 0.1f, 0, 150, 200, 90, false, true);
    const float chipScore = ScoreAiMove(MoveCategory::Attack, 45.0f, 1.0f, 0.1f, 0, 150, 200, 90, false, true);
    const float immuneScore = ScoreAiMove(MoveCategory::Attack, 0.0f, 0.0f, 0.1f, 0, 150, 200, 90, false, true);
    const float lowHpHeal = ScoreAiMove(MoveCategory::Heal, 0.0f, 1.0f, 0.0f, 10, 40, 200, 180, true, true);
    const float fullHpHeal = ScoreAiMove(MoveCategory::Heal, 0.0f, 1.0f, 0.0f, 10, 195, 200, 180, true, true);
    ExpectTrue(koScore > chipScore + 200.0f, "AI strongly prioritizes KO finishing blows");
    ExpectTrue(immuneScore < 0.0f, "AI avoids 0x immune moves");
    ExpectTrue(lowHpHeal > fullHpHeal * 10.0f, "Doctor AI prioritizes healing at critical HP");

    // Optimal weapon distance mapping
    ExpectTrue(GetOptimalDistanceForWeapon(WeaponRange::Close) == Distance::Close, "Close weapon -> Close distance");
    ExpectTrue(GetOptimalDistanceForWeapon(WeaponRange::Mid) == Distance::Mid, "Mid weapon -> Mid distance");
    ExpectTrue(GetOptimalDistanceForWeapon(WeaponRange::Long) == Distance::Far, "Long weapon -> Far distance");

    std::cout << "BattleTowerCore C++20 tests: " << gPassed << " passed, " << gFailed << " failed.\n";
    return gFailed == 0 ? 0 : 1;
}
