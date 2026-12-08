#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "DimensionDistanceRules.h"
#include "WildRiftEncounterActor.generated.h"

class USphereComponent;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnWildRiftTriggered, FName, RiftId, FName, RolledSpeciesId);

/**
 * Placeable City of Gold Wild Dimensional Rift actor (synced with DT_WildRifts.json).
 * Lets players trigger wild Vice / canonical Real-Time Fakemon encounters and compute
 * Aurel Orb (1.0x) & Sovereign Orb (1.85x) capture chances from BattleTowerCore.
 */
UCLASS()
class BATTLETOWERUE5_API AWildRiftEncounterActor : public AActor
{
    GENERATED_BODY()

public:
    AWildRiftEncounterActor();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "BattleTower|Rift")
    TObjectPtr<USphereComponent> InteractionSphere;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Rift")
    FName RiftId = TEXT("rift-solar");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Rift")
    FString DisplayName = TEXT("Solar Spire Rift");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Rift")
    TArray<FName> SpeciesPool;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Rift")
    int32 MinLevel = 12;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Rift")
    int32 MaxLevel = 28;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Rift")
    int32 DimensionIndex = 0;

    UPROPERTY(BlueprintAssignable, Category = "BattleTower|Rift")
    FOnWildRiftTriggered OnWildRiftTriggered;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Rift")
    FName RollWildSpecies() const;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Rift")
    static float EvaluateCaptureProbability(int32 CurrentHp, int32 MaxHp, float OrbPower, int32 LuckStat);

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Rift")
    bool AttemptCapture(int32 CurrentHp, int32 MaxHp, float OrbPower, int32 LuckStat) const;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Rift")
    void TriggerEncounter();
};
