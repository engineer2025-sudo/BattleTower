import Foundation

/// Complete 18x18 canonical Pokémon Type Effectiveness Matrix (324 exact entries).
/// Order matches `PokemonType.allCases`:
/// Nor, Fir, Wat, Ele, Gra, Ice, Fig, Poi, Gro, Fly, Psy, Bug, Roc, Gho, Dra, Dar, Ste, Fai.
public enum PokemonTypeChart {
    private static let indexMap: [PokemonType: Int] = {
        var map: [PokemonType: Int] = [:]
        for (i, t) in PokemonType.allCases.enumerated() {
            map[t] = i
        }
        return map
    }()

    // 18 rows (attacker) x 18 cols (defender)
    public static let matrix: [[Double]] = [
        // Nor  Fir  Wat  Ele  Gra  Ice  Fig  Poi  Gro  Fly  Psy  Bug  Roc  Gho  Dra  Dar  Ste  Fai
        [  1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1, 0.5,   0,   1,   1, 0.5,   1 ], // Normal
        [  1, 0.5, 0.5,   1,   2,   2,   1,   1,   1,   1,   1,   2, 0.5,   1, 0.5,   1,   2,   1 ], // Fire
        [  1,   2, 0.5,   1, 0.5,   1,   1,   1,   2,   1,   1,   1,   2,   1, 0.5,   1,   1,   1 ], // Water
        [  1,   1,   2, 0.5, 0.5,   1,   1,   1,   0,   2,   1,   1,   1,   1, 0.5,   1,   1,   1 ], // Electric
        [  1, 0.5,   2,   1, 0.5,   1,   1, 0.5,   2, 0.5,   1, 0.5,   2,   1, 0.5,   1, 0.5,   1 ], // Grass
        [  1, 0.5, 0.5,   1,   2, 0.5,   1,   1,   2,   2,   1,   1,   1,   1,   2,   1, 0.5,   1 ], // Ice
        [  2,   1,   1,   1,   1,   2,   1, 0.5,   1, 0.5, 0.5, 0.5,   2,   0,   1,   2,   2, 0.5 ], // Fighting
        [  1,   1,   1,   1,   2,   1,   1, 0.5, 0.5,   1,   1,   1, 0.5, 0.5,   1,   1,   0,   2 ], // Poison
        [  1,   2,   1,   2, 0.5,   1,   1,   2,   1,   0,   1, 0.5,   2,   1,   1,   1,   2,   1 ], // Ground
        [  1,   1,   1, 0.5,   2,   1,   2,   1,   1,   1,   1,   2, 0.5,   1,   1,   1, 0.5,   1 ], // Flying
        [  1,   1,   1,   1,   1,   1,   2,   2,   1,   1, 0.5,   1,   1,   1,   1,   0, 0.5,   1 ], // Psychic
        [  1, 0.5,   1,   1,   2,   1, 0.5, 0.5,   1, 0.5,   2,   1,   1, 0.5,   1,   2, 0.5, 0.5 ], // Bug
        [  1,   2,   1,   1,   1,   2, 0.5,   1, 0.5,   2,   1,   2,   1,   1,   1,   1, 0.5,   1 ], // Rock
        [  0,   1,   1,   1,   1,   1,   1,   1,   1,   1,   2,   1,   1,   2,   1, 0.5,   1,   1 ], // Ghost
        [  1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   2,   1, 0.5,   0 ], // Dragon
        [  1,   1,   1,   1,   1,   1, 0.5,   1,   1,   1,   2,   1,   1,   2,   1, 0.5,   1, 0.5 ], // Dark
        [  1, 0.5, 0.5, 0.5,   1,   2,   1,   1,   1,   1,   1,   1,   2,   1,   1,   1, 0.5,   2 ], // Steel
        [  1, 0.5,   1,   1,   1,   1,   2, 0.5,   1,   1,   1,   1,   1,   1,   2,   2, 0.5,   1 ]  // Fairy
    ]

    public static func multiplier(attack: PokemonType, against defenders: [PokemonType]) -> Double {
        guard let r = indexMap[attack] else { return 1.0 }
        var total = 1.0
        for d in defenders {
            if let c = indexMap[d] {
                total *= matrix[r][c]
            }
        }
        return total
    }

    public static func label(for multiplier: Double) -> String? {
        if multiplier == 0 { return "0× IMMUNE" }
        if multiplier >= 4.0 { return "4× ULTRA EFFECTIVE!" }
        if multiplier >= 2.0 { return "2× SUPER EFFECTIVE!" }
        if multiplier <= 0.25 { return "0.25× QUAD RESIST" }
        if multiplier < 1.0 { return "0.5× RESISTED" }
        return nil
    }
}
