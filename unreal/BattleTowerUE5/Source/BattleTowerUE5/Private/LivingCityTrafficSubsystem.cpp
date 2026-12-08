#include "LivingCityTrafficSubsystem.h"

void ULivingCityTrafficSubsystem::AddCityHeat(float Delta, float CooldownSeconds)
{
    HeatState.HeatValue = FMath::Clamp(HeatState.HeatValue + Delta, 0.0f, 500.0f);
    HeatState.CooldownRemaining = FMath::Max(HeatState.CooldownRemaining, CooldownSeconds);
    HeatState.HeatStars = BattleTowerCore::ComputeHeatStars(HeatState.HeatValue);
}

void ULivingCityTrafficSubsystem::TickHeatDecay(float DeltaSeconds)
{
    if (DeltaSeconds <= 0.0f) return;

    if (HeatState.CooldownRemaining > 0.0f)
    {
        HeatState.CooldownRemaining = FMath::Max(0.0f, HeatState.CooldownRemaining - DeltaSeconds);
    }
    else if (HeatState.HeatValue > 0.0f)
    {
        HeatState.HeatValue = FMath::Max(0.0f, HeatState.HeatValue - DeltaSeconds * 18.0f);
        HeatState.HeatStars = BattleTowerCore::ComputeHeatStars(HeatState.HeatValue);
    }
}

int32 ULivingCityTrafficSubsystem::CalculateStuntJumpAurels(int32 DistanceMeters)
{
    return BattleTowerCore::ComputeStuntJumpReward(DistanceMeters);
}
