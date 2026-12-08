#include "BattleTowerGameInstance.h"
#include "Kismet/GameplayStatics.h"

void UBattleTowerGameInstance::Init()
{
    Super::Init();
    if (UGameplayStatics::DoesSaveGameExist(TEXT("BattleTowerSlot1"), 0))
    {
        CurrentSave = Cast<UBattleTowerSaveGame>(
            UGameplayStatics::LoadGameFromSlot(TEXT("BattleTowerSlot1"), 0));
    }
    if (!CurrentSave)
    {
        CurrentSave = Cast<UBattleTowerSaveGame>(
            UGameplayStatics::CreateSaveGameObject(UBattleTowerSaveGame::StaticClass()));
        CurrentSave->Lives = 3;
        CurrentSave->MaxLives = 3;
        CurrentSave->ActiveClass = ETowerClass::Ace;
        CurrentSave->UnlockedClasses = { ETowerClass::Ace };
    }
}

int32 UBattleTowerGameInstance::RollRandomLevel1To100()
{
    return FMath::RandRange(1, 100);
}

int32 UBattleTowerGameInstance::ConvertForm1To10ToLevel(int32 FormRank)
{
    const int32 Clamped = FMath::Clamp(FormRank, 1, 10);
    return (Clamped == 1) ? 5 : Clamped * 10; // Form 10 = Level 100 Sovereign
}

bool UBattleTowerGameInstance::SetSoleAce(const FString& ViceUid)
{
    if (!CurrentSave) return false;
    // Basic Ace rule: strictly ONE Ace allowed at a time — assigning replaces previous Ace.
    for (const FOwnedViceInstance& V : CurrentSave->Squad)
    {
        if (V.Uid == ViceUid)
        {
            CurrentSave->SoleAceUid = ViceUid;
            return true;
        }
    }
    return false;
}

bool UBattleTowerGameInstance::TrySwitchClass(ETowerClass TargetClass)
{
    if (!CurrentSave) return false;

    if (TargetClass == ETowerClass::Ace || CurrentSave->UnlockedClasses.Contains(TargetClass))
    {
        CurrentSave->ActiveClass = TargetClass;
        return true;
    }

    FName RequiredItem = NAME_None;
    int32 RequiredQty = 1;
    switch (TargetClass)
    {
        case ETowerClass::Necromancer:   RequiredItem = FName("class-scythe"); RequiredQty = 1; break;
        case ETowerClass::AncientArtist: RequiredItem = FName("ancient-shard"); RequiredQty = 5; break;
        case ETowerClass::MartialArtist: RequiredItem = FName("martial-scroll"); RequiredQty = 1; break;
        case ETowerClass::Doctor:        RequiredItem = FName("glowing-diamond"); RequiredQty = 1; break;
        case ETowerClass::Sharpshooter:  RequiredItem = FName("infused-dark-arrow"); RequiredQty = 1; break;
        default: break;
    }

    int32* CountPtr = CurrentSave->Inventory.Find(RequiredItem);
    if (!CountPtr || *CountPtr < RequiredQty)
    {
        return false;
    }

    *CountPtr -= RequiredQty;
    CurrentSave->UnlockedClasses.AddUnique(TargetClass);
    CurrentSave->ActiveClass = TargetClass;
    return true;
}

void UBattleTowerGameInstance::ApplyLifeLoss()
{
    if (!CurrentSave || CurrentSave->bIsBanned) return;
    CurrentSave->Lives = FMath::Max(0, CurrentSave->Lives - 1);
    if (CurrentSave->Lives <= 0)
    {
        CurrentSave->bIsBanned = true;
        CurrentSave->BanReason = TEXT("You died and ran out of all 3 lives (0/3).");
        OnPlayerBanned.Broadcast(CurrentSave->BanReason);
    }
}

void UBattleTowerGameInstance::CheckLevelZeroBan(int32 NewLevel)
{
    if (!CurrentSave || CurrentSave->bIsBanned) return;
    if (NewLevel < 1)
    {
        CurrentSave->bIsBanned = true;
        CurrentSave->BanReason = TEXT("Reached Level 0 (below Level 1) — BANNED from Battle T.O.W.E.R.");
        OnPlayerBanned.Broadcast(CurrentSave->BanReason);
    }
}

void UBattleTowerGameInstance::SaveProgress(const FString& SlotName)
{
    if (CurrentSave)
    {
        UGameplayStatics::SaveGameToSlot(CurrentSave, SlotName, 0);
    }
}
