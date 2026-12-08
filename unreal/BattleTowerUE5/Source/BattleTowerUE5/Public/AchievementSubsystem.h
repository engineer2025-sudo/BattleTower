#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Engine/DataTable.h"
#include "StatusEffectSystem.h"
#include "AchievementSubsystem.generated.h"

USTRUCT(BlueprintType)
struct FAchievementRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FName Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Title;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Description;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Category;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Rarity;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Points = 15;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 RewardAurels = 150;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Target = 1;
};

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnAchievementClaimed, FName, AchievementId, int32, RewardAurels);

/**
 * Tracks all 36 City of Gold achievements & 8 Prestige Ranks synced with DT_Achievements.json.
 */
UCLASS()
class BATTLETOWERUE5_API UAchievementSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|Trophies")
    TSet<FName> UnlockedIds;

    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|Trophies")
    TSet<FName> ClaimedIds;

    UPROPERTY(BlueprintReadOnly, Category = "BattleTower|Trophies")
    int32 EarnedPoints = 0;

    UPROPERTY(BlueprintAssignable, Category = "BattleTower|Trophies")
    FOnAchievementClaimed OnAchievementClaimed;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Trophies")
    bool UnlockAchievement(FName AchievementId, int32 Points);

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Trophies")
    int32 ClaimAchievementReward(FName AchievementId, int32 RewardAurels);

    UFUNCTION(BlueprintPure, Category = "BattleTower|Trophies")
    int32 GetPrestigeRankNumber() const;

    UFUNCTION(BlueprintPure, Category = "BattleTower|Trophies")
    FString GetPrestigeRankTitle() const;
};
