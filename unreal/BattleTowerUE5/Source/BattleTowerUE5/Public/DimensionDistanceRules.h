#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>

/**
 * Pure C++20 canonical Battle T.O.W.E.R. simulation & rules kernel.
 * Shared verbatim between Unreal Engine 5.4+ subsystems AND standalone g++ unit tests
 * (zero Unreal macro dependencies so it compiles cleanly under g++/clang++/MSVC).
 */
namespace BattleTowerCore
{
    inline constexpr int kNumPokemonTypes = 18;
    inline constexpr int kCanonicalPokedexTotal = 1025;
    inline constexpr int kCanonicalLegendaryCount = 94;
    inline constexpr int kCanonicalMythicalCount = 23;
    inline constexpr int kCanonicalFakemonCount = 23;
    inline constexpr int kCanonicalClassCount = 6;
    inline constexpr int kCanonicalWeaponCount = 17;
    inline constexpr int kStartingLives = 3;
    inline constexpr int kMaxAces = 1;

    enum class PkType : uint8_t
    {
        Normal = 0, Fire, Water, Electric, Grass, Ice,
        Fighting, Poison, Ground, Flying, Psychic, Bug,
        Rock, Ghost, Dragon, Dark, Steel, Fairy,
        None = 255
    };

    enum class Distance : uint8_t { Close = 0, Mid = 1, Far = 2 };
    enum class WeaponRange : uint8_t { None = 0, Close = 1, Mid = 2, Long = 3 };
    enum class Dimension : uint8_t
    {
        SkyDeck = 0,
        CrimsonRift = 1,
        AncientSanctuary = 2,
        AbyssalMirror = 3,
        SolarSanctum = 4
    };

    struct DimensionMods
    {
        float AtkMult;
        float DefMult;
        int EnergyGainBonus;
    };

    constexpr DimensionMods GetDimensionMods(Dimension d) noexcept
    {
        switch (d)
        {
            case Dimension::CrimsonRift:      return { 1.14f, 0.94f, 5 };
            case Dimension::AncientSanctuary: return { 0.96f, 1.16f, 4 };
            case Dimension::AbyssalMirror:    return { 1.04f, 1.04f, 12 };
            case Dimension::SolarSanctum:     return { 1.10f, 1.08f, 6 };
            case Dimension::SkyDeck:
            default:                          return { 1.00f, 1.00f, 0 };
        }
    }

    /** Full Gen VI-IX canonical 18x18 Pokémon Type Effectiveness Matrix [Attack][Defense]. */
    inline constexpr std::array<std::array<float, kNumPokemonTypes>, kNumPokemonTypes> kTypeChart = {{
        // Nor   Fir   Wat   Ele   Gra   Ice   Fig   Poi   Gro   Fly   Psy   Bug   Roc   Gho   Dra   Dar   Ste   Fai
        {{ 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 0.5f, 0.0f, 1.0f, 1.0f, 0.5f, 1.0f }}, // Normal
        {{ 1.0f, 0.5f, 0.5f, 1.0f, 2.0f, 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 0.5f, 1.0f, 0.5f, 1.0f, 2.0f, 1.0f }}, // Fire
        {{ 1.0f, 2.0f, 0.5f, 1.0f, 0.5f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 1.0f, 1.0f, 1.0f }}, // Water
        {{ 1.0f, 1.0f, 2.0f, 0.5f, 0.5f, 1.0f, 1.0f, 1.0f, 0.0f, 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 0.5f, 1.0f, 1.0f, 1.0f }}, // Electric
        {{ 1.0f, 0.5f, 2.0f, 1.0f, 0.5f, 1.0f, 1.0f, 0.5f, 2.0f, 0.5f, 1.0f, 0.5f, 2.0f, 1.0f, 0.5f, 1.0f, 0.5f, 1.0f }}, // Grass
        {{ 1.0f, 0.5f, 0.5f, 1.0f, 2.0f, 0.5f, 1.0f, 1.0f, 2.0f, 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 1.0f }}, // Ice
        {{ 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 1.0f, 0.5f, 0.5f, 0.5f, 2.0f, 0.0f, 1.0f, 2.0f, 2.0f, 0.5f }}, // Fighting
        {{ 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 1.0f, 0.5f, 0.5f, 1.0f, 1.0f, 1.0f, 0.5f, 0.5f, 1.0f, 1.0f, 0.0f, 2.0f }}, // Poison
        {{ 1.0f, 2.0f, 1.0f, 2.0f, 0.5f, 1.0f, 1.0f, 2.0f, 1.0f, 0.0f, 1.0f, 0.5f, 2.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f }}, // Ground
        {{ 1.0f, 1.0f, 1.0f, 0.5f, 2.0f, 1.0f, 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 0.5f, 1.0f, 1.0f, 1.0f, 0.5f, 1.0f }}, // Flying
        {{ 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 2.0f, 1.0f, 1.0f, 0.5f, 1.0f, 1.0f, 1.0f, 1.0f, 0.0f, 0.5f, 1.0f }}, // Psychic
        {{ 1.0f, 0.5f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 0.5f, 1.0f, 0.5f, 2.0f, 1.0f, 1.0f, 0.5f, 1.0f, 2.0f, 0.5f, 0.5f }}, // Bug
        {{ 1.0f, 2.0f, 1.0f, 1.0f, 1.0f, 2.0f, 0.5f, 1.0f, 0.5f, 2.0f, 1.0f, 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 0.5f, 1.0f }}, // Rock
        {{ 0.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 1.0f, 1.0f }}, // Ghost
        {{ 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 0.0f }}, // Dragon
        {{ 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 0.5f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 1.0f, 2.0f, 1.0f, 0.5f, 1.0f, 0.5f }}, // Dark
        {{ 1.0f, 0.5f, 0.5f, 0.5f, 1.0f, 2.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 1.0f, 1.0f, 1.0f, 0.5f, 2.0f }}, // Steel
        {{ 1.0f, 0.5f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 0.5f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 1.0f, 2.0f, 2.0f, 0.5f, 1.0f }}  // Fairy
    }};

    constexpr float ComputePokemonTypeEffectiveness(
        PkType atk, PkType def1, PkType def2 = PkType::None) noexcept
    {
        const auto a = static_cast<size_t>(atk);
        const auto d1 = static_cast<size_t>(def1);
        if (a >= kNumPokemonTypes || d1 >= kNumPokemonTypes) return 1.0f;
        float mult = kTypeChart[a][d1];
        if (def2 != PkType::None && def2 != def1)
        {
            const auto d2 = static_cast<size_t>(def2);
            if (d2 < kNumPokemonTypes) mult *= kTypeChart[a][d2];
        }
        return mult;
    }

    /** Official Ace extra 1.5x S.T.A.B. multiplier stacked atop base 1.5x S.T.A.B. (= 2.25x). */
    constexpr float ComputeStabMultiplier(bool bSameType, bool bIsLockedInAce) noexcept
    {
        if (!bSameType) return 1.0f;
        return bIsLockedInAce ? (1.5f * 1.5f) : 1.5f;
    }

    /** Distance x Weapon range synergy multiplier (matches src/data/openWorldExtras.ts). */
    constexpr float ComputeDistanceWeaponMultiplier(Distance d, WeaponRange wr) noexcept
    {
        if (wr == WeaponRange::None) return 1.0f;
        if (d == Distance::Close)
            return wr == WeaponRange::Close ? 1.18f : (wr == WeaponRange::Mid ? 1.02f : 0.88f);
        if (d == Distance::Mid)
            return wr == WeaponRange::Mid ? 1.15f : 1.0f;
        return wr == WeaponRange::Long ? 1.20f : (wr == WeaponRange::Mid ? 1.04f : 0.86f);
    }

    /** Official Assessment I ban predicate: 0 lives OR reaching Level 0 (< 1). */
    constexpr bool ShouldBanPlayer(int lives, int lowestSquadLevel) noexcept
    {
        return lives <= 0 || lowestSquadLevel < 1;
    }

    /** Startup Mode B: Form 1..10 -> Level (Form 10 = Lv. 100 Sovereign). */
    constexpr int ConvertFormRankToLevel(int formRank) noexcept
    {
        const int c = std::clamp(formRank, 1, 10);
        return (c == 1) ? 5 : c * 10;
    }

    /** Wild Dimensional Rift Aurel Orb / Sovereign Orb capture probability [0.12 .. 0.96]. */
    inline float ComputeCaptureChance(int curHp, int maxHp, float orbPower, int luckStat) noexcept
    {
        const float hpRatio = std::clamp(static_cast<float>(curHp) / static_cast<float>(std::max(1, maxHp)), 0.0f, 1.0f);
        const float missingFactor = 1.0f - hpRatio * 0.78f;
        const float luckBonus = (static_cast<float>(std::clamp(luckStat, 0, 100)) / 100.0f) * 0.14f;
        const float lowHpBonus = (hpRatio < 0.25f) ? 0.18f : 0.0f;
        return std::clamp(0.24f * orbPower * missingFactor + luckBonus + lowHpBonus, 0.12f, 0.96f);
    }

    /** Converts continuous heat value [0..500] into 0..5 City Spotlight Stars. */
    constexpr int ComputeHeatStars(float heatValue) noexcept
    {
        if (heatValue <= 0.0f) return 0;
        const int stars = static_cast<int>(heatValue / 100.0f);
        return std::clamp(stars, 0, 5);
    }

    /** Computes Stunt Jump payout in Aurels from jump distance (meters). */
    constexpr int ComputeStuntJumpReward(int distanceMeters) noexcept
    {
        const int safeD = std::max(10, distanceMeters);
        return std::min(450, 120 + safeD * 4);
    }

    /** Garage tier multiplier for top speed / handling. */
    constexpr float ComputeGarageEngineMult(int tier) noexcept
    {
        return tier >= 3 ? 1.18f : (tier == 2 ? 1.09f : 1.0f);
    }

    /** Deterministic core damage computation (for both UE5 & C++ regression verification). */
    inline int ComputeDeterministicDamage(
        int level,
        int movePower,
        int atk,
        int def,
        float typeMult,
        bool bSameType,
        bool bAceLockedIn,
        Distance dist,
        WeaponRange wRange,
        Dimension dim,
        int resolveStat,
        bool bCrit,
        int evolutionStage,
        bool bUltimate) noexcept
    {
        if (typeMult <= 0.0f) return 0;
        const auto dm = GetDimensionMods(dim);
        const float stab = ComputeStabMultiplier(bSameType, bAceLockedIn);
        const float distMult = ComputeDistanceWeaponMultiplier(dist, wRange);
        const float atkScale = dm.AtkMult * (bAceLockedIn ? 1.18f : 1.0f);
        const float defScale = dm.DefMult;
        const float resolveShield = 1.0f - (std::clamp(resolveStat, 0, 100) / 100.0f) * 0.08f;
        const float ultBonus = bUltimate ? (evolutionStage >= 3 ? 1.24f : (evolutionStage == 2 ? 1.12f : 1.0f)) : 1.0f;
        const float effAtk = static_cast<float>(atk) * atkScale;
        const float effDef = std::max(18.0f, static_cast<float>(def) * defScale * 1.45f);
        const float raw = ((movePower * ultBonus * effAtk) / effDef) * (0.95f + level * 0.012f);
        const float total = raw * typeMult * stab * distMult * resolveShield * (bCrit ? 1.45f : 1.0f);
        return std::max(8, static_cast<int>(std::lround(total)));
    }
}
