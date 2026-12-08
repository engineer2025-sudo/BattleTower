#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "BattleTowerTypes.h"
#include "BattleArenaSubsystem.generated.h"

USTRUCT(BlueprintType)
struct FDamageCalculationResult
{
    GENERATED_BODY()

    UPROPERTY(BlueprintReadOnly) int32 FinalDamage = 0;
    UPROPERTY(BlueprintReadOnly) float TypeMultiplier = 1.0f;
    UPROPERTY(BlueprintReadOnly) float StabMultiplier = 1.0f;
    UPROPERTY(BlueprintReadOnly) bool bWasCrit = false;
    UPROPERTY(BlueprintReadOnly) bool bWasDodged = false;
    UPROPERTY(BlueprintReadOnly) bool bToughedOutAtOneHP = false;
};

UCLASS()
class BATTLETOWERUE5_API UBattleArenaSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    /** Computes canonical damage incl. Ace LOCKED-IN omni-boost (+18%) & extra 1.5x S.T.A.B. (2.25x total!) */
    UFUNCTION(BlueprintCallable, Category = "Battle")
    static FDamageCalculationResult ComputeMoveDamage(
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
        UPARAM(ref) bool& bInOutToughOutUsed
    );
};
