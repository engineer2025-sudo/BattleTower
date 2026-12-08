#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "BattleTowerTypes.h"
#include "DimensionDistanceRules.h"
#include "PokemonTypeChartSubsystem.generated.h"

/** Exposes the canonical 18x18 Pokémon Type Chart (4x / 2x / 1x / 0.5x / 0.25x / 0x) to Blueprints & C++. */
UCLASS()
class BATTLETOWERUE5_API UPokemonTypeChartSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintPure, Category = "BattleTower|TypeChart")
    static float GetSingleTypeEffectiveness(EPokemonType AttackType, EPokemonType DefenderType);

    UFUNCTION(BlueprintPure, Category = "BattleTower|TypeChart")
    static float GetDualTypeEffectiveness(
        EPokemonType AttackType,
        EPokemonType DefenderPrimary,
        bool bHasSecondaryType,
        EPokemonType DefenderSecondary);

    UFUNCTION(BlueprintPure, Category = "BattleTower|TypeChart")
    static FString GetEffectivenessLabel(float Multiplier);
};
