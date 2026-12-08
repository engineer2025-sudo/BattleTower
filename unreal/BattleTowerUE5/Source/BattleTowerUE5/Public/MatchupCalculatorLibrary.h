#pragma once

#include "CoreMinimal.h"
#include "Kismet/BlueprintFunctionLibrary.h"
#include "DimensionDistanceRules.h"
#include "StatusEffectSystem.h"
#include "MatchupCalculatorLibrary.generated.h"

/**
 * Blueprint-accessible tactical calculation library mirroring the WebGL Matchup Lab
 * (src/components/MatchupLabModal.tsx + src/engine/battleEngine.ts).
 */
UCLASS()
class BATTLETOWERUE5_API UMatchupCalculatorLibrary : public UBlueprintFunctionLibrary
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintPure, Category = "BattleTower|Matchup")
    static float GetDualTypeMultiplier(int32 AttackTypeIndex, int32 DefPrimaryIndex, int32 DefSecondaryIndex = -1);

    UFUNCTION(BlueprintPure, Category = "BattleTower|Matchup")
    static float GetStabMultiplier(bool bSameType, bool bAceLockedIn);

    UFUNCTION(BlueprintPure, Category = "BattleTower|Matchup")
    static int32 ComputeExpectedDamage(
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
        bool bUltimate);

    UFUNCTION(BlueprintPure, Category = "BattleTower|Matchup")
    static float ScoreOpponentMove(
        int32 CategoryIndex,
        float ExpectedDamage,
        float TypeMult,
        float CritChance,
        int32 EnergyCost,
        int32 ActorHp,
        int32 ActorMaxHp,
        int32 TargetHp,
        bool bIsDoctor,
        bool bIsSovereignAi);
};
