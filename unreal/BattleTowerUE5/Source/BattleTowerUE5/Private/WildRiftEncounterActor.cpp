#include "WildRiftEncounterActor.h"
#include "Components/SphereComponent.h"

AWildRiftEncounterActor::AWildRiftEncounterActor()
{
    PrimaryActorTick.bCanEverTick = false;

    InteractionSphere = CreateDefaultSubobject<USphereComponent>(TEXT("InteractionSphere"));
    InteractionSphere->InitSphereRadius(360.0f); // 3.6m matching web open-world radius
    InteractionSphere->SetCollisionProfileName(TEXT("OverlapAllDynamic"));
    RootComponent = InteractionSphere;
}

FName AWildRiftEncounterActor::RollWildSpecies() const
{
    if (SpeciesPool.Num() == 0)
    {
        return TEXT("solflare");
    }
    const int32 Pick = FMath::RandRange(0, SpeciesPool.Num() - 1);
    return SpeciesPool[Pick];
}

float AWildRiftEncounterActor::EvaluateCaptureProbability(int32 CurrentHp, int32 MaxHp, float OrbPower, int32 LuckStat)
{
    return BattleTowerCore::ComputeCaptureChance(CurrentHp, MaxHp, OrbPower, LuckStat);
}

bool AWildRiftEncounterActor::AttemptCapture(int32 CurrentHp, int32 MaxHp, float OrbPower, int32 LuckStat) const
{
    const float Chance = EvaluateCaptureProbability(CurrentHp, MaxHp, OrbPower, LuckStat);
    return FMath::FRand() <= Chance;
}

void AWildRiftEncounterActor::TriggerEncounter()
{
    const FName Species = RollWildSpecies();
    OnWildRiftTriggered.Broadcast(RiftId, Species);
}
