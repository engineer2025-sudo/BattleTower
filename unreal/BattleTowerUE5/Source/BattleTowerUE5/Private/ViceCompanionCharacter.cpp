#include "ViceCompanionCharacter.h"
#include "NiagaraComponent.h"

AViceCompanionCharacter::AViceCompanionCharacter()
{
    PrimaryActorTick.bCanEverTick = true;
    EvolutionAuraVFX = CreateDefaultSubobject<UNiagaraComponent>(TEXT("EvolutionAuraVFX"));
    EvolutionAuraVFX->SetupAttachment(RootComponent);
    EvolutionAuraVFX->bAutoActivate = false;
}

void AViceCompanionCharacter::ApplyEvolutionStage(int32 NewStage)
{
    EvolutionStage = FMath::Clamp(NewStage, 1, 3);
    const float Scale = (EvolutionStage == 3) ? 1.24f : (EvolutionStage == 2) ? 1.12f : 1.0f;
    SetActorScale3D(FVector(Scale));

    if (EvolutionAuraVFX)
    {
        if (EvolutionStage >= 2)
        {
            EvolutionAuraVFX->SetVariableInt(FName("Stage"), EvolutionStage);
            EvolutionAuraVFX->Activate(true);
        }
        else
        {
            EvolutionAuraVFX->Deactivate();
        }
    }
}

void AViceCompanionCharacter::Tick(float DeltaTime)
{
    Super::Tick(DeltaTime);
    if (!OwnerTrainer) return;

    const FVector RightOffset = OwnerTrainer->GetActorRightVector() * 145.0f;
    const FVector BackOffset = -OwnerTrainer->GetActorForwardVector() * 220.0f;
    const FVector TargetLoc = OwnerTrainer->GetActorLocation() + RightOffset + BackOffset;
    const FVector Current = GetActorLocation();
    const float Dist = FVector::Dist2D(Current, TargetLoc);

    if (Dist > 1600.0f)
    {
        SetActorLocation(TargetLoc);
    }
    else if (Dist > 45.0f)
    {
        const FVector Next = FMath::VInterpTo(Current, TargetLoc, DeltaTime, 4.4f);
        SetActorLocation(Next);
        const FRotator LookRot = (TargetLoc - Current).Rotation();
        SetActorRotation(FMath::RInterpTo(GetActorRotation(), FRotator(0.0f, LookRot.Yaw, 0.0f), DeltaTime, 8.0f));
    }
}
