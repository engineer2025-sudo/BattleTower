#include "PokemonTypeChartSubsystem.h"

float UPokemonTypeChartSubsystem::GetSingleTypeEffectiveness(
    EPokemonType AttackType, EPokemonType DefenderType)
{
    return BattleTowerCore::ComputePokemonTypeEffectiveness(
        static_cast<BattleTowerCore::PkType>(static_cast<uint8>(AttackType)),
        static_cast<BattleTowerCore::PkType>(static_cast<uint8>(DefenderType)));
}

float UPokemonTypeChartSubsystem::GetDualTypeEffectiveness(
    EPokemonType AttackType,
    EPokemonType DefenderPrimary,
    bool bHasSecondaryType,
    EPokemonType DefenderSecondary)
{
    const auto Secondary = bHasSecondaryType
        ? static_cast<BattleTowerCore::PkType>(static_cast<uint8>(DefenderSecondary))
        : BattleTowerCore::PkType::None;
    return BattleTowerCore::ComputePokemonTypeEffectiveness(
        static_cast<BattleTowerCore::PkType>(static_cast<uint8>(AttackType)),
        static_cast<BattleTowerCore::PkType>(static_cast<uint8>(DefenderPrimary)),
        Secondary);
}

FString UPokemonTypeChartSubsystem::GetEffectivenessLabel(float Multiplier)
{
    if (Multiplier <= 0.0f) return TEXT("IMMUNE (0x)");
    if (Multiplier >= 3.5f) return TEXT("ULTRA EFFECTIVE (4x)!");
    if (Multiplier >= 1.5f) return TEXT("SUPER EFFECTIVE!");
    if (Multiplier <= 0.35f) return TEXT("DOUBLE RESIST (0.25x)");
    if (Multiplier < 0.85f) return TEXT("RESISTED");
    return TEXT("NEUTRAL (1x)");
}
