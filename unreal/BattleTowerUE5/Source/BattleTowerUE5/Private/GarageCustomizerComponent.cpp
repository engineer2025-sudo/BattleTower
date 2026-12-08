#include "GarageCustomizerComponent.h"
#include "Components/MeshComponent.h"
#include "Materials/MaterialInstanceDynamic.h"

UGarageCustomizerComponent::UGarageCustomizerComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

int32 UGarageCustomizerComponent::GetUpgradeCostForTier(int32 TargetTier)
{
    if (TargetTier == 2) return 650;
    if (TargetTier == 3) return 1450;
    return 0;
}

float UGarageCustomizerComponent::GetEngineSpeedMultiplier() const
{
    return BattleTowerCore::ComputeGarageEngineMult(Config.EngineTier);
}

float UGarageCustomizerComponent::GetHandlingMultiplier() const
{
    return Config.HandlingTier >= 3 ? 1.24f : (Config.HandlingTier == 2 ? 1.12f : 1.0f);
}

float UGarageCustomizerComponent::GetNitroDrainPerSecond() const
{
    return Config.NitroTier >= 3 ? 25.0f : (Config.NitroTier == 2 ? 30.0f : 36.0f);
}

float UGarageCustomizerComponent::GetNitroRegenPerSecond() const
{
    return Config.NitroTier >= 3 ? 17.0f : (Config.NitroTier == 2 ? 14.0f : 11.0f);
}

float UGarageCustomizerComponent::GetCollisionRetentionFactor() const
{
    return Config.ArmorTier >= 3 ? 0.72f : (Config.ArmorTier == 2 ? 0.58f : 0.48f);
}

void UGarageCustomizerComponent::ApplyCosmeticsToMesh(UMeshComponent* TargetMesh, FName PaintParam, FName GlowParam)
{
    if (!TargetMesh) return;
    const int32 MatCount = TargetMesh->GetNumMaterials();
    for (int32 Idx = 0; Idx < MatCount; ++Idx)
    {
        if (UMaterialInstanceDynamic* MID = TargetMesh->CreateAndSetMaterialInstanceDynamic(Idx))
        {
            MID->SetVectorParameterValue(PaintParam, Config.PaintColor);
            MID->SetVectorParameterValue(GlowParam, Config.UnderglowColor);
        }
    }
}
