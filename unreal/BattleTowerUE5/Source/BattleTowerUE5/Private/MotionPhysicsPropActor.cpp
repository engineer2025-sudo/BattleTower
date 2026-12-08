#include "MotionPhysicsPropActor.h"
#include "Components/StaticMeshComponent.h"

AMotionPhysicsPropActor::AMotionPhysicsPropActor()
{
    PrimaryActorTick.bCanEverTick = true;
    PrimaryActorTick.TickInterval = 0.25f; // Low-cost check matching WebGL SAP sleep budget

    PropMesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("PropMesh"));
    PropMesh->SetSimulatePhysics(true);
    PropMesh->SetEnableGravity(true);
    PropMesh->SetLinearDamping(0.18f);
    PropMesh->SetAngularDamping(0.24f);
    RootComponent = PropMesh;
}

void AMotionPhysicsPropActor::BeginPlay()
{
    Super::BeginPlay();
    SpawnTransform = GetActorTransform();
    if (PropMesh)
    {
        PropMesh->PutRigidBodyToSleep();
    }
}

void AMotionPhysicsPropActor::ApplyScatterImpulse(FVector Direction, float SpeedCmPerSec)
{
    if (!PropMesh) return;
    PropMesh->WakeRigidBody();
    const float BounceBoost =
        PropKind == ECityPropKind::MarinaBeachBall ? 1.55f :
        PropKind == ECityPropKind::GoldApexCone ? 1.25f : 0.95f;
    const FVector SafeDir = Direction.GetSafeNormal();
    const FVector Impulse = (SafeDir * SpeedCmPerSec + FVector(0.0f, 0.0f, 260.0f)) * BounceBoost;
    PropMesh->AddImpulse(Impulse, NAME_None, true);
}

void AMotionPhysicsPropActor::ResetToSpawnTransform()
{
    if (!PropMesh) return;
    PropMesh->SetPhysicsLinearVelocity(FVector::ZeroVector);
    PropMesh->SetPhysicsAngularVelocityInDegrees(FVector::ZeroVector);
    SetActorTransform(SpawnTransform, false, nullptr, ETeleportType::TeleportPhysics);
    PropMesh->PutRigidBodyToSleep();
    DisplacedSeconds = 0.0f;
}

void AMotionPhysicsPropActor::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    const FVector Loc = GetActorLocation();
    const float Dist = FVector::Dist2D(Loc, SpawnTransform.GetLocation());
    if (Loc.Z < -350.0f || Dist > 6800.0f)
    {
        ResetToSpawnTransform();
        return;
    }
    if (Dist > DisplaceThresholdCm)
    {
        DisplacedSeconds += DeltaSeconds;
        if (DisplacedSeconds >= AutoRespawnDelaySeconds)
        {
            ResetToSpawnTransform();
        }
    }
    else
    {
        DisplacedSeconds = 0.0f;
    }
}
