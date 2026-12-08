#include "AchievementSubsystem.h"

bool UAchievementSubsystem::UnlockAchievement(FName AchievementId, int32 Points)
{
    if (AchievementId.IsNone() || UnlockedIds.Contains(AchievementId))
    {
        return false;
    }
    UnlockedIds.Add(AchievementId);
    EarnedPoints += FMath::Max(0, Points);
    return true;
}

int32 UAchievementSubsystem::ClaimAchievementReward(FName AchievementId, int32 RewardAurels)
{
    if (!UnlockedIds.Contains(AchievementId) || ClaimedIds.Contains(AchievementId))
    {
        return 0;
    }
    ClaimedIds.Add(AchievementId);
    const int32 Payout = FMath::Max(0, RewardAurels);
    OnAchievementClaimed.Broadcast(AchievementId, Payout);
    return Payout;
}

int32 UAchievementSubsystem::GetPrestigeRankNumber() const
{
    return static_cast<int32>(BattleTowerTactics::ResolvePrestigeRank(EarnedPoints));
}

FString UAchievementSubsystem::GetPrestigeRankTitle() const
{
    switch (BattleTowerTactics::ResolvePrestigeRank(EarnedPoints))
    {
        case BattleTowerTactics::PrestigeRankId::SovereignOfGold:     return TEXT("Sovereign of Gold");
        case BattleTowerTactics::PrestigeRankId::PenthouseElite:      return TEXT("Penthouse Elite");
        case BattleTowerTactics::PrestigeRankId::RiftCommander:       return TEXT("Rift Commander");
        case BattleTowerTactics::PrestigeRankId::CoutureDuelist:      return TEXT("Couture Duelist");
        case BattleTowerTactics::PrestigeRankId::HighRollerTactician: return TEXT("High-Roller Tactician");
        case BattleTowerTactics::PrestigeRankId::GildedChallenger:    return TEXT("Gilded Challenger");
        case BattleTowerTactics::PrestigeRankId::BoulevardCruiser:    return TEXT("Boulevard Cruiser");
        case BattleTowerTactics::PrestigeRankId::MarinaNewcomer:
        default:                                                      return TEXT("Marina Newcomer");
    }
}
