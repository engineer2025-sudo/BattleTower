#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "PhotoModeComponent.generated.h"

UENUM(BlueprintType)
enum class ESnapmaticFilter : uint8
{
    None    UMETA(DisplayName = "Natural ACES"),
    Golden  UMETA(DisplayName = "Golden Hour"),
    Neon    UMETA(DisplayName = "Vice Neon"),
    Noir    UMETA(DisplayName = "Obsidian Noir"),
    Vivid   UMETA(DisplayName = "Vivid Coastal")
};

/**
 * UE5 Snapmatic Photo Mode controller synced with the AurumOS Smartphone camera app.
 */
UCLASS(ClassGroup = (BattleTower), meta = (BlueprintSpawnableComponent))
class BATTLETOWERUE5_API UPhotoModeComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UPhotoModeComponent();

    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|Snapmatic")
    bool bPhotoModeActive = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Snapmatic")
    ESnapmaticFilter ActiveFilter = ESnapmaticFilter::None;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Snapmatic", meta = (ClampMin = "0.55", ClampMax = "1.25"))
    float ExposureMultiplier = 0.86f;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Snapmatic")
    void TogglePhotoMode();

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Snapmatic")
    void SetFilterPreset(ESnapmaticFilter NewFilter);

    UFUNCTION(BlueprintPure, Category = "BattleTower|Snapmatic")
    FVector4 GetFilterColorGradeParams() const;
};
