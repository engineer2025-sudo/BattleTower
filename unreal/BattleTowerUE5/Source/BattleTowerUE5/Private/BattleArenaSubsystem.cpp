#include "BattleArenaSubsystem.h"

FDamageCalculationResult UBattleArenaSubsystem::ComputeMoveDamage(
    const FOwnedViceInstance& Attacker,
    const FOwnedViceInstance& Defender,
    int32 MovePower,
    bool bSameTypeAsAttacker,
    float TypeEffectiveness,
    ETowerClass AttackerClass,
    bool bAttackerIsSoleAce,
    bool bDefenderIsSoleAce,
    bool bUltimateMove,
    int32 WeaponAtkBonus,
    float WeaponCritBonus,
    bool& bInOutToughOutUsed)
{
    FDamageCalculationResult Out;
    Out.TypeMultiplier = TypeEffectiveness;

    // Ace LOCKED-IN Dodge chance (16%)
    if (bDefenderIsSoleAce && FMath::FRand() < 0.16f)
    {
        Out.bWasDodged = true;
        return Out;
    }

    // Standard S.T.A.B. (1.5x) + Ace extra 1.5x S.T.A.B. multiplier (= 2.25x total!)
    const bool bAceAtkLocked = (AttackerClass == ETowerClass::Ace && bAttackerIsSoleAce);
    Out.StabMultiplier = bSameTypeAsAttacker ? (bAceAtkLocked ? 2.25f : 1.5f) : 1.0f;

    float AtkScale = bAceAtkLocked ? 1.18f : 1.0f;
    float DefScale = bDefenderIsSoleAce ? 1.18f : 1.0f;
    float CritChance = 0.12f + WeaponCritBonus + (bAceAtkLocked ? 0.16f : 0.0f);
    float DefIgnore = 1.0f;

    if (AttackerClass == ETowerClass::AncientArtist && bUltimateMove) AtkScale *= 1.18f;
    if (AttackerClass == ETowerClass::Sharpshooter) { CritChance += 0.16f; DefIgnore = 0.85f; }

    Out.bWasCrit = FMath::FRand() < FMath::Clamp(CritChance, 0.0f, 0.65f);
    const float UltEvoBonus = bUltimateMove
        ? (Attacker.EvolutionStage == 3 ? 1.24f : Attacker.EvolutionStage == 2 ? 1.12f : 1.0f)
        : 1.0f;

    const float EffAtk = (Attacker.ATK + WeaponAtkBonus) * AtkScale;
    const float EffDef = FMath::Max(18.0f, Defender.DEF * DefScale * DefIgnore * 1.45f);
    const float Raw = ((MovePower * UltEvoBonus * EffAtk) / EffDef) * (0.95f + Attacker.Level * 0.012f);
    const float Variance = FMath::FRandRange(0.90f, 1.08f);
    Out.FinalDamage = FMath::Max(8, FMath::RoundToInt(Raw * TypeEffectiveness * Out.StabMultiplier * (Out.bWasCrit ? 1.45f : 1.0f) * Variance));

    // Ace LOCKED-IN Tough-Out fatal blow at 1 HP (once per battle)
    if (bDefenderIsSoleAce && !bInOutToughOutUsed && Defender.CurrentHP > 1 && Out.FinalDamage >= Defender.CurrentHP)
    {
        Out.FinalDamage = Defender.CurrentHP - 1;
        Out.bToughedOutAtOneHP = true;
        bInOutToughOutUsed = true;
    }

    return Out;
}
