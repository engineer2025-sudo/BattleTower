#include "PhotoModeComponent.h"

UPhotoModeComponent::UPhotoModeComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

void UPhotoModeComponent::TogglePhotoMode()
{
    bPhotoModeActive = !bPhotoModeActive;
}

void UPhotoModeComponent::SetFilterPreset(ESnapmaticFilter NewFilter)
{
    ActiveFilter = NewFilter;
}

FVector4 UPhotoModeComponent::GetFilterColorGradeParams() const
{
    // (Saturation, Contrast, SepiaWeight, ExposureBias)
    switch (ActiveFilter)
    {
        case ESnapmaticFilter::Golden: return FVector4(1.32f, 1.06f, 0.24f, 0.0f);
        case ESnapmaticFilter::Neon:   return FVector4(1.65f, 1.12f, 0.00f, 0.04f);
        case ESnapmaticFilter::Noir:   return FVector4(0.08f, 1.28f, 0.22f, -0.06f);
        case ESnapmaticFilter::Vivid:  return FVector4(1.45f, 1.10f, 0.00f, 0.03f);
        case ESnapmaticFilter::None:
        default:                       return FVector4(1.08f, 1.04f, 0.00f, 0.0f);
    }
}
