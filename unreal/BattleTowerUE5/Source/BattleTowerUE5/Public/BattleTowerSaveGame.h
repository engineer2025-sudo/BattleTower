#pragma once

#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "BattleTowerTypes.h"
#include "BattleTowerSaveGame.generated.h"

UCLASS()
class BATTLETOWERUE5_API UBattleTowerSaveGame : public USaveGame
{
    GENERATED_BODY()

public:
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Profile")
    FString Username = TEXT("Challenger");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Currency")
    int32 Aurels = 1500;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Rules")
    int32 Lives = 3; // Incipient allocation = 3 lives

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Rules")
    int32 MaxLives = 3;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Rules")
    bool bIsBanned = false; // True when Lives <= 0 OR Level < 1 (Level 0)

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Rules")
    FString BanReason;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Classes")
    ETowerClass ActiveClass = ETowerClass::Ace;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Classes")
    TArray<ETowerClass> UnlockedClasses = { ETowerClass::Ace };

    /** Strictly ONE Ace allowed at a time per official Ace Class rules */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Classes")
    FString SoleAceUid;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Armory")
    FName EquippedWeaponId = NAME_None;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Armory")
    TArray<FName> OwnedWeaponIds;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Squad")
    TArray<FOwnedViceInstance> Squad;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Wardrobe")
    TArray<FName> OwnedClothingIds = { FName("jacket-resort-ivory"), FName("tshirt-tower-classic") };

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Inventory")
    TMap<FName, int32> Inventory;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Progress")
    int32 HighestTowerFloor = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Racing")
    float BestRaceTime1Lap = -1.0f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Racing")
    float BestRaceTime2Lap = -1.0f;
};
