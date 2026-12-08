#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "DimensionDistanceRules.h"
#include "LivingCityTrafficSubsystem.generated.h"

USTRUCT(BlueprintType)
struct FCityHeatState
{
    GENERATED_BODY()

    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|City")
    float HeatValue = 0.0f; // 0..500

    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|City")
    int32 HeatStars = 0; // 0..5 City Spotlight Stars

    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|City")
    float CooldownRemaining = 0.0f;
};

/**
 * Lightweight World Subsystem tracking anonymous ambient traffic, City Spotlight Heat (0-5 stars),
 * and stunt jump distance payouts (100% synced with src/engine/livingCitySystem.ts & CityEngine.ts).
 * NOTE: Ambient walkers are strictly anonymous crowds — no unrequested named characters.
 */
UCLASS()
class BATTLETOWERUE5_API ULivingCityTrafficSubsystem : public UWorldSubsystem
{
    GENERATED_BODY()

public:
    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|City")
    FCityHeatState HeatState;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|City")
    int32 AnonymousCrowdCount = 18;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|City")
    int32 AmbientVehicleCount = 8;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|City")
    void AddCityHeat(float Delta, float CooldownSeconds = 5.0f);

    UFUNCTION(BlueprintCallable, Category = "BattleTower|City")
    void TickHeatDecay(float DeltaSeconds);

    UFUNCTION(BlueprintPure, Category = "BattleTower|City")
    static int32 CalculateStuntJumpAurels(int32 DistanceMeters);
};
