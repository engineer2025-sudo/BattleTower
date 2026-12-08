#include "BattleTowerPlayerCharacter.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "Materials/MaterialInstanceDynamic.h"

ABattleTowerPlayerCharacter::ABattleTowerPlayerCharacter()
{
    PrimaryActorTick.bCanEverTick = true;
    bUseControllerRotationYaw = false;

    GetCharacterMovement()->bOrientRotationToMovement = true;
    GetCharacterMovement()->MaxWalkSpeed = WalkSpeed;
    GetCharacterMovement()->RotationRate = FRotator(0.0f, 540.0f, 0.0f);

    CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
    CameraBoom->SetupAttachment(RootComponent);
    CameraBoom->TargetArmLength = 420.0f;
    CameraBoom->bUsePawnControlRotation = true;
    CameraBoom->bEnableCameraLag = true;
    CameraBoom->CameraLagSpeed = 9.0f;

    FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
    FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
    FollowCamera->bUsePawnControlRotation = false;
}

void ABattleTowerPlayerCharacter::ApplyLaBoutiqueEleganceMaterial(
    const FLinearColor& PrimaryColor, const FLinearColor& TrimColor, bool bIsTShirt)
{
    if (USkeletalMeshComponent* Skel = GetMesh())
    {
        if (UMaterialInstanceDynamic* MID = Skel->CreateAndSetMaterialInstanceDynamic(0))
        {
            MID->SetVectorParameterValue(FName("PrimaryColor"), PrimaryColor);
            MID->SetVectorParameterValue(FName("TrimColor"), TrimColor);
            MID->SetScalarParameterValue(FName("ShortSleeveMask"), bIsTShirt ? 1.0f : 0.0f);
        }
    }
}
