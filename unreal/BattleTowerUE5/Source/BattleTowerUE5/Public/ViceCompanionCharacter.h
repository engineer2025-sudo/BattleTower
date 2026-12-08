#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "BattleTowerTypes.h"
#include "ViceCompanionCharacter.generated.h"

class UNiagaraComponent;

UCLASS()
class BATTLETOWERUE5_API AViceCompanionCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    AViceCompanionCharacter();

    virtual void Tick(float DeltaTime) override;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Vice")
    FName SpeciesId = FName("solflare");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Vice", meta = (ClampMin = "1", ClampMax = "3"))
    int32 EvolutionStage = 1; // 1 = Base, 2 = Ascended (+12% scale), 3 = Sovereign Apex (+24% scale)

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Vice")
    TObjectPtr<AActor> OwnerTrainer;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VFX")
    TObjectPtr<UNiagaraComponent> EvolutionAuraVFX;

    UFUNCTION(BlueprintCallable, Category = "Vice")
    void ApplyEvolutionStage(int32 NewStage);
};
