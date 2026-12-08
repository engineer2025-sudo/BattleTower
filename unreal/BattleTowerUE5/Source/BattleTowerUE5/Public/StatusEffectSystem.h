#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include "DimensionDistanceRules.h"

/**
 * Pure C++20 tactical status effect & opponent AI scoring kernel.
 * Mirrors src/engine/battleEngine.ts verbatim with zero Unreal macro dependencies
 * so it compiles under g++ (Linux), clang++ (macOS Xcode CLT), and MSVC (Windows).
 */
namespace BattleTowerTactics
{
    enum class StatusId : uint8_t
    {
        None = 0,
        Burn = 1,
        Static = 2,
        Frostbite = 3,
        Hex = 4,
        Aegis = 5
    };

    struct StatusModifiers
    {
        float AtkMod;
        float DefMod;
        float EndTurnHpFrac;
        float SkipTurnChance;
    };

    constexpr StatusModifiers GetStatusModifiers(StatusId id) noexcept
    {
        switch (id)
        {
            case StatusId::Burn:      return { 0.88f, 1.00f, -0.07f, 0.00f };
            case StatusId::Static:    return { 1.00f, 0.94f, -0.03f, 0.18f };
            case StatusId::Frostbite: return { 0.92f, 0.90f, -0.05f, 0.08f };
            case StatusId::Hex:       return { 0.94f, 0.86f, -0.06f, 0.00f };
            case StatusId::Aegis:     return { 1.05f, 1.22f,  0.05f, 0.00f };
            case StatusId::None:
            default:                  return { 1.00f, 1.00f,  0.00f, 0.00f };
        }
    }

    struct ActiveStatusState
    {
        StatusId Id = StatusId::None;
        int TurnsRemaining = 0;
    };

    struct StatusTickResult
    {
        int HpDelta = 0;
        ActiveStatusState NextState{};
    };

    inline StatusTickResult AdvanceStatusTurn(ActiveStatusState cur, int maxHp) noexcept
    {
        if (cur.Id == StatusId::None || cur.TurnsRemaining <= 0)
        {
            return { 0, { StatusId::None, 0 } };
        }
        const auto mods = GetStatusModifiers(cur.Id);
        const int delta = (mods.EndTurnHpFrac == 0.0f)
            ? 0
            : static_cast<int>(std::lround(static_cast<float>(std::max(1, maxHp)) * mods.EndTurnHpFrac));
        const int left = cur.TurnsRemaining - 1;
        return {
            delta,
            left > 0 ? ActiveStatusState{ cur.Id, left } : ActiveStatusState{ StatusId::None, 0 }
        };
    }

    enum class MoveCategory : uint8_t
    {
        Attack = 0,
        Special = 1,
        Heal = 2,
        Buff = 3,
        Ultimate = 4
    };

    enum class PrestigeRankId : uint8_t
    {
        MarinaNewcomer = 1,
        BoulevardCruiser = 2,
        GildedChallenger = 3,
        HighRollerTactician = 4,
        CoutureDuelist = 5,
        RiftCommander = 6,
        PenthouseElite = 7,
        SovereignOfGold = 8
    };

    constexpr PrestigeRankId ResolvePrestigeRank(int points) noexcept
    {
        if (points >= 1020) return PrestigeRankId::SovereignOfGold;
        if (points >= 820)  return PrestigeRankId::PenthouseElite;
        if (points >= 620)  return PrestigeRankId::RiftCommander;
        if (points >= 450)  return PrestigeRankId::CoutureDuelist;
        if (points >= 300)  return PrestigeRankId::HighRollerTactician;
        if (points >= 180)  return PrestigeRankId::GildedChallenger;
        if (points >= 80)   return PrestigeRankId::BoulevardCruiser;
        return PrestigeRankId::MarinaNewcomer;
    }

    /** Scores a candidate AI move (matches src/engine/battleEngine.ts heuristics). */
    constexpr float ScoreAiMove(
        MoveCategory cat,
        float expectedDamage,
        float typeMult,
        float critChance,
        int energyCost,
        int actorHp,
        int actorMaxHp,
        int targetHp,
        bool bIsDoctor,
        bool bIsSovereignAi) noexcept
    {
        const float hpRatio = static_cast<float>(std::max(0, actorHp)) / static_cast<float>(std::max(1, actorMaxHp));
        if (cat == MoveCategory::Heal)
        {
            const float docBoost = bIsDoctor ? 1.35f : 1.0f;
            if (hpRatio < 0.36f) return 185.0f * docBoost;
            if (hpRatio < 0.58f) return 88.0f * docBoost;
            return 10.0f;
        }
        if (cat == MoveCategory::Buff)
        {
            return hpRatio > 0.5f ? 62.0f : 24.0f;
        }
        if (typeMult <= 0.0f) return -50.0f;

        float score = expectedDamage * (1.0f + critChance * 0.45f);
        if (expectedDamage >= static_cast<float>(targetHp)) score += 240.0f;
        else if (typeMult >= 2.0f) score += 40.0f;
        else if (cat == MoveCategory::Ultimate) score += bIsSovereignAi ? 35.0f : 22.0f;
        else if (typeMult <= 0.5f) score *= 0.72f;

        if (bIsSovereignAi && energyCost > 0 && expectedDamage < static_cast<float>(targetHp) * 0.3f)
        {
            score -= static_cast<float>(energyCost) * 0.25f;
        }
        return score;
    }

    /** Recommends optimal combat spacing for a weapon's canonical range. */
    constexpr BattleTowerCore::Distance GetOptimalDistanceForWeapon(BattleTowerCore::WeaponRange wr) noexcept
    {
        if (wr == BattleTowerCore::WeaponRange::Close) return BattleTowerCore::Distance::Close;
        if (wr == BattleTowerCore::WeaponRange::Long)  return BattleTowerCore::Distance::Far;
        return BattleTowerCore::Distance::Mid;
    }
}
