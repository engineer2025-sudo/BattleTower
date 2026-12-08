#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MotionPhysicsPropActor.generated.h"

UENUM(BlueprintType)
enum class ECityPropKind : uint8
{
    GoldApexCone    UMETA(DisplayName = "Gold Apex Cone"),
    ChampagneCrate  UMETA(DisplayName = "Champagne Crate"),
    VelvetStanchion UMETA(DisplayName = "Velvet Stanchion"),
    MarinaBeachBall UMETA(DisplayName = "Marina Beach Ball")
};

/**
 * UE5 Chaos Physics twin of the WebGL Motion3D Mini Engine (cannon-es) street props.
 * Supports aggressive sleep optimization, vehicle scatter impulses, and 22-second auto-respawn.
 */
UCLASS()
class BATTLETOWERUE5_API AMotionPhysicsPropActor : public AActor
{
    GENERATED_BODY()

public:
    AMotionPhysicsPropActor();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "BattleTower|Motion3D")
    TObjectPtr<UStaticMeshComponent> PropMesh;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Motion3D")
    ECityPropKind PropKind = ECityPropKind::GoldApexCone;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Motion3D")
    float AutoRespawnDelaySeconds = 22.0f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "BattleTower|Motion3D")
    float DisplaceThresholdCm = 220.0f;

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Motion3D")
    void ApplyScatterImpulse(FVector Direction, float SpeedCmPerSec);

    UFUNCTION(BlueprintCallable, Category = "BattleTower|Motion3D")
    void ResetToSpawnTransform();

protected:
    virtual void BeginPlay() override;
    virtual void Tick(float DeltaSeconds) override;

private:
    FTransform SpawnTransform;
    float DisplacedSeconds = 0.0f;
};
