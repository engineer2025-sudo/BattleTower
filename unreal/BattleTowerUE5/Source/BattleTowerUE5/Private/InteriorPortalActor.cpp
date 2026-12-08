#include "InteriorPortalActor.h"
#include "Components/BoxComponent.h"

AInteriorPortalActor::AInteriorPortalActor()
{
    TriggerBox = CreateDefaultSubobject<UBoxComponent>(TEXT("TriggerBox"));
    TriggerBox->SetBoxExtent(FVector(180.0f, 180.0f, 160.0f));
    RootComponent = TriggerBox;
}

void AInteriorPortalActor::TeleportPlayerThroughPortal(AActor* PlayerActor, AActor* CompanionActor)
{
    if (!PlayerActor) return;
    PlayerActor->SetActorLocationAndRotation(DestinationLocation, DestinationRotation, false, nullptr, ETeleportType::TeleportPhysics);
    if (CompanionActor)
    {
        const FVector Offset = DestinationRotation.RotateVector(FVector(-180.0f, 130.0f, 0.0f));
        CompanionActor->SetActorLocationAndRotation(DestinationLocation + Offset, DestinationRotation, false, nullptr, ETeleportType::TeleportPhysics);
    }
}
