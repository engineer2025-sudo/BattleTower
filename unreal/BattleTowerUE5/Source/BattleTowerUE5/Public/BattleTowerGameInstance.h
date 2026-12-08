#pragma once

#include "CoreMinimal.h"
#include "Engine/GameInstance.h"
#include "BattleTowerSaveGame.h"
#include "BattleTowerGameInstance.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnPlayerBannedSignature, const FString&, BanReason);

UCLASS()
class BATTLETOWERUE5_API UBattleTowerGameInstance : public UGameInstance
{
    GENERATED_BODY()

public:
    virtual void Init() override;

    UPROPERTY(BlueprintReadOnly, Category = "Save")
    TObjectPtr<UBattleTowerSaveGame> CurrentSave;

    UPROPERTY(BlueprintAssignable, Category = "Rules")
    FOnPlayerBannedSignature OnPlayerBanned;

    /** Startup Mode A: Roll random starting level 1-100 */
    UFUNCTION(BlueprintCallable, Category = "Setup")
    static int32 RollRandomLevel1To100();

    /** Startup Mode B: Choose Form 1-10 (10 = highest / Lv.100) */
    UFUNCTION(BlueprintCallable, Category = "Setup")
    static int32 ConvertForm1To10ToLevel(int32 FormRank);

    /** Enforces single-Ace rule: strictly ONE Ace allowed at a time */
    UFUNCTION(BlueprintCallable, Category = "Classes")
    bool SetSoleAce(const FString& ViceUid);

    /** Checks & consumes required class-switching item (Scythe, 5x Ancient Shards, Scroll, Glowing Diamond, Infused Dark Arrow, or NONE for ACE) */
    UFUNCTION(BlueprintCallable, Category = "Classes")
    bool TrySwitchClass(ETowerClass TargetClass);

    /** Deducts 1 life on defeat; bans player when Lives reach 0 */
    UFUNCTION(BlueprintCallable, Category = "Rules")
    void ApplyLifeLoss();

    /** Official Assessment I law: dropping below Level 1 (Level 0) bans the player */
    UFUNCTION(BlueprintCallable, Category = "Rules")
    void CheckLevelZeroBan(int32 NewLevel);

    UFUNCTION(BlueprintCallable, Category = "Save")
    void SaveProgress(const FString& SlotName = TEXT("BattleTowerSlot1"));
};
