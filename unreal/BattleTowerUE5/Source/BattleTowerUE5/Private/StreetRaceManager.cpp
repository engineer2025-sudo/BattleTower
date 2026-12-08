#include "StreetRaceManager.h"

AStreetRaceManager::AStreetRaceManager()
{
    PrimaryActorTick.bCanEverTick = true;
}

void AStreetRaceManager::StartRace(int32 NumLaps)
{
    TotalLaps = FMath::Clamp(NumLaps, 1, 2);
    CurrentLap = 1;
    CurrentCheckpoint = 0;
    ElapsedSeconds = 0.0f;
    NitroPercent = 100.0f;
    bIsRacing = true;
}

void AStreetRaceManager::Tick(float DeltaTime)
{
    Super::Tick(DeltaTime);
    if (bIsRacing)
    {
        ElapsedSeconds += DeltaTime;
    }
}

void AStreetRaceManager::NotifyCheckpointCrossed(int32 CheckpointIndex)
{
    if (!bIsRacing || CheckpointIndex != CurrentCheckpoint) return;

    NitroPercent = FMath::Min(100.0f, NitroPercent + 22.0f);
    CurrentCheckpoint++;

    constexpr int32 TotalGates = 12;
    if (CurrentCheckpoint >= TotalGates)
    {
        if (CurrentLap < TotalLaps)
        {
            CurrentLap++;
            CurrentCheckpoint = 0;
        }
        else
        {
            bIsRacing = false;
            ERaceMedal Medal;
            int32 Reward = 0;
            EvaluateMedal(ElapsedSeconds, TotalLaps, Medal, Reward);
            OnRaceFinished.Broadcast(ElapsedSeconds, Medal, Reward);
        }
    }
}

void AStreetRaceManager::EvaluateMedal(float InTimeSeconds, int32 InLaps, ERaceMedal& OutMedal, int32& OutReward)
{
    const float Mult = (InLaps == 2) ? 1.92f : 1.0f;
    if (InTimeSeconds <= 34.0f * Mult)      { OutMedal = ERaceMedal::CarrRecord; OutReward = FMath::RoundToInt(1400 * Mult); }
    else if (InTimeSeconds <= 42.0f * Mult) { OutMedal = ERaceMedal::Gold;       OutReward = FMath::RoundToInt(950 * Mult); }
    else if (InTimeSeconds <= 54.0f * Mult) { OutMedal = ERaceMedal::Silver;     OutReward = FMath::RoundToInt(600 * Mult); }
    else                                    { OutMedal = ERaceMedal::Bronze;     OutReward = FMath::RoundToInt(320 * Mult); }
}
