#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "DimensionDistanceRules.h"
#include "GarageCustomizerComponent.generated.h"

USTRUCT(BlueprintType)
struct FGarageUpgradeConfig
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage")
    FLinearColor PaintColor = FLinearColor(0.768f, 0.616f, 0.271f, 1.0f);

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage")
    FLinearColor UnderglowColor = FLinearColor(1.0f, 0.847f, 0.420f, 1.0f);

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage", meta = (ClampMin = "1", ClampMax = "3"))
    int32 EngineTier = 1;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage", meta = (ClampMin = "1", ClampMax = "3"))
    int32 NitroTier = 1;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage", meta = (ClampMin = "1", ClampMax = "3"))
    int32 HandlingTier = 1;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage", meta = (ClampMin = "1", ClampMax = "3"))
    int32 ArmorTier = 1;
};

/**
 * Carr's Custom Garage component synced with AurumOS Phone (src/data/openWorldExtras.ts).
 * Drives dynamic material instance paint/underglow parameters & Tier 1-3 vehicle tuning multipliers.
 */
UCLASS(ClassGroup = (BattleTower), meta = (BlueprintSpawnableComponent))
class BATTLETOWERUE5_API UGarageCustomizerComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UGarageCustomizerComponent();

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Garage")
    FGarageUpgradeConfig Config;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Garage")
    static int32 GetUpgradeCostForTier(int32 TargetTier);

    UFUNCTION(BlueprintPure, Category = "BattleTower|Garage")
    float GetEngineSpeedMultiplier() const;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Garage")
    float GetHandlingMultiplier() const;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Garage")
    float GetNitroDrainPerSecond() const;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Garage")
    float GetNitroRegenPerSecond() const;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Garage")
    float GetCollisionRetentionFactor() const;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Garage")
    void ApplyCosmeticsToMesh(UMeshComponent* TargetMesh, FName PaintParam = TEXT("BodyTint"), FName GlowParam = TEXT("UnderglowColor"));
};
