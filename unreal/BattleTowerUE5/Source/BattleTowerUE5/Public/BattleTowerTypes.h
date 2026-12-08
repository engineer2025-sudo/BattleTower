#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "BattleTowerTypes.generated.h"

UENUM(BlueprintType)
enum class EViceElement : uint8
{
    Solar   UMETA(DisplayName = "Solar"),
    Cyber   UMETA(DisplayName = "Cyber"),
    Abyss   UMETA(DisplayName = "Abyss"),
    Flora   UMETA(DisplayName = "Flora"),
    Shadow  UMETA(DisplayName = "Shadow"),
    Steel   UMETA(DisplayName = "Steel")
};

UENUM(BlueprintType)
enum class EPokemonType : uint8
{
    Normal, Fire, Water, Electric, Grass, Ice,
    Fighting, Poison, Ground, Flying, Psychic, Bug,
    Rock, Ghost, Dragon, Dark, Steel, Fairy
};

UENUM(BlueprintType)
enum class ETowerClass : uint8
{
    Ace           UMETA(DisplayName = "ACE (Free · 1 Ace Max)"),
    Necromancer   UMETA(DisplayName = "Necromancer (Scythe)"),
    AncientArtist UMETA(DisplayName = "Ancient-Artist (5x Ancient Shards)"),
    MartialArtist UMETA(DisplayName = "Martial-Artist (Scroll)"),
    Doctor        UMETA(DisplayName = "Doctor (Glowing Diamond)"),
    Sharpshooter  UMETA(DisplayName = "Sharpshooter / SS (Infused Dark Arrow)")
};

UENUM(BlueprintType)
enum class EInteriorRoom : uint8
{
    None       UMETA(DisplayName = "City of Gold Exterior"),
    Boutique   UMETA(DisplayName = "La Boutique Salon"),
    Casino     UMETA(DisplayName = "El Dorado Grand Casino"),
    Mart       UMETA(DisplayName = "Aurum Vice Mart Bio-Dome"),
    TowerLobby UMETA(DisplayName = "Battle Tower Grand Atrium")
};

UENUM(BlueprintType)
enum class EWeatherMode : uint8
{
    Clear,
    Drizzle,
    Storm
};

UENUM(BlueprintType)
enum class ERaceMedal : uint8
{
    Bronze,
    Silver,
    Gold,
    CarrRecord UMETA(DisplayName = "Carr's Record")
};

/** DataTable Row: DT_Vices & DT_Fakemons_Tower (6 Core Vices + 23 Real-Time Fakémon) */
USTRUCT(BlueprintType)
struct FViceSpeciesRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString DisplayName;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Title;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Element;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) bool bIsFakemon = false;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString PokemonTypes;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 AdoptPrice = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 BaseHP = 100;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 BaseATK = 100;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 BaseDEF = 100;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 BaseSPD = 100;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Stage2Name;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Stage3Name;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Lore;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString PortraitAsset;
};

/** DataTable Row: DT_Classes (All 6 Canonical Battle T.O.W.E.R. Classes) */
USTRUCT(BlueprintType)
struct FTowerClassRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString DisplayName;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString ShortCode;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString RequiredItemLabel;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString RequiredItemId;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 RequiredItemQty = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 MaxAces = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString PassiveLabel;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Summary;
};

/** DataTable Row: DT_Weapons (All 17 Player-Accessible Weapons) */
USTRUCT(BlueprintType)
struct FTowerWeaponRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString DisplayName;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Category;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString RangeTag;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Price = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 AtkBonus = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 DefBonus = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 SpdBonus = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) float CritBonus = 0.0f;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) float HealBonus = 0.0f;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString SynergyClass;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Description;
};

/** DataTable Row: DT_Wardrobe_LaBoutique (Suits, Jackets, T-Shirts, Trousers, Headwear, Accessories) */
USTRUCT(BlueprintType)
struct FWardrobeItemRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString DisplayName;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Slot;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString ModelVariant;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Price = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Elegance = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString PrimaryColorHex;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString TrimColorHex;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Description;
};

/** DataTable Row: DT_StreetRaceCircuit (Carr's 12 Checkpoints — scaled 100cm = 1m) */
USTRUCT(BlueprintType)
struct FRaceCheckpointRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Index = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Label;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) float WorldX_cm = 0.0f;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) float WorldY_cm = 0.0f;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) float YawDegrees = 0.0f;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) float GateWidth_cm = 950.0f;
};

/** Runtime owned companion instance */
USTRUCT(BlueprintType)
struct FOwnedViceInstance
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Uid;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FName SpeciesId;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Level = 1; // 1-100 (0 triggers Ban!)
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 EvolutionStage = 1; // 1, 2, or 3
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 XP = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 MaxHP = 120;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 CurrentHP = 120;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 ATK = 60;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 DEF = 60;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 SPD = 60;
};
