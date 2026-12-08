#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "BattleTowerTypes.h"
#include "BattleTowerPlayerCharacter.generated.h"

class USpringArmComponent;
class UCameraComponent;

UCLASS()
class BATTLETOWERUE5_API ABattleTowerPlayerCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    ABattleTowerPlayerCharacter();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera")
    TObjectPtr<USpringArmComponent> CameraBoom;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera")
    TObjectPtr<UCameraComponent> FollowCamera;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Movement")
    float WalkSpeed = 520.0f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Movement")
    float SprintSpeed = 890.0f;

    UPROPERTY(BlueprintReadWrite, Category = "Wardrobe")
    FName EquippedTopId = FName("jacket-resort-ivory"); // Supports Suits, Jackets & T-Shirts

    UFUNCTION(BlueprintCallable, Category = "Wardrobe")
    void ApplyLaBoutiqueEleganceMaterial(const FLinearColor& PrimaryColor, const FLinearColor& TrimColor, bool bIsTShirt);
};
