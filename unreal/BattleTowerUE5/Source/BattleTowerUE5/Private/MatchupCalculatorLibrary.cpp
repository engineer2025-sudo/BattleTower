#include "MatchupCalculatorLibrary.h"

float UMatchupCalculatorLibrary::GetDualTypeMultiplier(int32 AttackTypeIndex, int32 DefPrimaryIndex, int32 DefSecondaryIndex)
{
    const auto Atk = static_cast<BattleTowerCore::PkType>(FMath::Clamp(AttackTypeIndex, 0, 17));
    const auto D1 = static_cast<BattleTowerCore::PkType>(FMath::Clamp(DefPrimaryIndex, 0, 17));
    const auto D2 = (DefSecondaryIndex >= 0 && DefSecondaryIndex < 18)
        ? static_cast<BattleTowerCore::PkType>(DefSecondaryIndex)
        : BattleTowerCore::PkType::None;
    return BattleTowerCore::ComputePokemonTypeEffectiveness(Atk, D1, D2);
}

float UMatchupCalculatorLibrary::GetStabMultiplier(bool bSameType, bool bAceLockedIn)
{
    return BattleTowerCore::ComputeStabMultiplier(bSameType, bAceLockedIn);
}

int32 UMatchupCalculatorLibrary::ComputeExpectedDamage(
    int32 Level,
    int32 MovePower,
    int32 AttackStat,
    int32 DefenseStat,
    float TypeMult,
    bool bSameType,
    bool bAceLockedIn,
    int32 DistanceIndex,
    int32 WeaponRangeIndex,
    int32 DimensionIndex,
    int32 ResolveStat,
    bool bCrit,
    int32 EvolutionStage,
    bool bUltimate)
{
    return BattleTowerCore::ComputeDeterministicDamage(
        Level,
        MovePower,
        AttackStat,
        DefenseStat,
        TypeMult,
        bSameType,
        bAceLockedIn,
        static_cast<BattleTowerCore::Distance>(FMath::Clamp(DistanceIndex, 0, 2)),
        static_cast<BattleTowerCore::WeaponRange>(FMath::Clamp(WeaponRangeIndex, 0, 3)),
        static_cast<BattleTowerCore::Dimension>(FMath::Clamp(DimensionIndex, 0, 4)),
        ResolveStat,
        bCrit,
        EvolutionStage,
        bUltimate);
}

float UMatchupCalculatorLibrary::ScoreOpponentMove(
    int32 CategoryIndex,
    float ExpectedDamage,
    float TypeMult,
    float CritChance,
    int32 EnergyCost,
    int32 ActorHp,
    int32 ActorMaxHp,
    int32 TargetHp,
    bool bIsDoctor,
    bool bIsSovereignAi)
{
    return BattleTowerTactics::ScoreAiMove(
        static_cast<BattleTowerTactics::MoveCategory>(FMath::Clamp(CategoryIndex, 0, 4)),
        ExpectedDamage,
        TypeMult,
        CritChance,
        EnergyCost,
        ActorHp,
        ActorMaxHp,
        TargetHp,
        bIsDoctor,
        bIsSovereignAi);
}
