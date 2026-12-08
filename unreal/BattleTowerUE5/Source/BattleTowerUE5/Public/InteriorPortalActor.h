#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "BattleTowerTypes.h"
#include "InteriorPortalActor.generated.h"

class UBoxComponent;

/** Seamless walk-in portal connecting City of Gold exterior <-> La Boutique, El Dorado Casino, Aurum Mart, & Tower Lobby */
UCLASS()
class BATTLETOWERUE5_API AInteriorPortalActor : public AActor
{
    GENERATED_BODY()

public:
    AInteriorPortalActor();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly)
    TObjectPtr<UBoxComponent> TriggerBox;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Portal")
    EInteriorRoom DestinationRoom = EInteriorRoom::Boutique;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Portal")
    FVector DestinationLocation = FVector::ZeroVector;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Portal")
    FRotator DestinationRotation = FRotator::ZeroRotator;

    UFUNCTION(BlueprintCallable, Category = "Portal")
    void TeleportPlayerThroughPortal(AActor* PlayerActor, AActor* CompanionActor = nullptr);
};
