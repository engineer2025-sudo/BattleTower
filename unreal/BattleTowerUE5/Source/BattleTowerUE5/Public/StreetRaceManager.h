#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "BattleTowerTypes.h"
#include "StreetRaceManager.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FOnRaceFinishedSignature, float, TimeSeconds, ERaceMedal, Medal, int32, RewardAurels);

/** Manages Carr's 12-Checkpoint City of Gold Grand Prix circuit */
UCLASS()
class BATTLETOWERUE5_API AStreetRaceManager : public AActor
{
    GENERATED_BODY()

public:
    AStreetRaceManager();

    virtual void Tick(float DeltaTime) override;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Race")
    TObjectPtr<UDataTable> CheckpointTable; // Assign DT_StreetRaceCircuit

    UPROPERTY(BlueprintReadOnly, Category = "Race")
    bool bIsRacing = false;

    UPROPERTY(BlueprintReadOnly, Category = "Race")
    int32 CurrentCheckpoint = 0;

    UPROPERTY(BlueprintReadOnly, Category = "Race")
    int32 CurrentLap = 1;

    UPROPERTY(BlueprintReadOnly, Category = "Race")
    int32 TotalLaps = 1;

    UPROPERTY(BlueprintReadOnly, Category = "Race")
    float ElapsedSeconds = 0.0f;

    UPROPERTY(BlueprintReadOnly, Category = "Race")
    float NitroPercent = 100.0f;

    UPROPERTY(BlueprintAssignable, Category = "Race")
    FOnRaceFinishedSignature OnRaceFinished;

    UFUNCTION(BlueprintCallable, Category = "Race")
    void StartRace(int32 NumLaps = 1);

    UFUNCTION(BlueprintCallable, Category = "Race")
    void NotifyCheckpointCrossed(int32 CheckpointIndex);

    UFUNCTION(BlueprintPure, Category = "Race")
    static void EvaluateMedal(float InTimeSeconds, int32 InLaps, ERaceMedal& OutMedal, int32& OutReward);
};
