import Foundation

/// Ultra-weak Pokédollar (₽) economy with live USD benchmark comparison.
///   $1.00 USD == ₽10,000 Pokédollars
///   Ancient Sword == cost of 1 TB DDR5 ECC server RAM ($8,500 USD == ₽85,000,000 Pokédollars)
public enum PokeCurrency {
    public static let symbol: String = "₽"
    public static let pokedollarsPerUSD: Int = 10_000
    public static let oneTbRamUSD: Int = 8_500
    public static let ancientSwordPokedollars: Int = oneTbRamUSD * pokedollarsPerUSD // ₽85,000,000
    public static let startingPokedollars: Int = 250_000 // ≈ $25.00 USD

    private static let intFormatter: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .decimal
        f.groupingSeparator = ","
        return f
    }()

    public static func format(_ amount: Int) -> String {
        let str = intFormatter.string(from: NSNumber(value: amount)) ?? "\(amount)"
        return "\(symbol)\(str)"
    }

    public static func formatCompact(_ amount: Int) -> String {
        let absVal = Double(abs(amount))
        let sign = amount < 0 ? "-" : ""
        if absVal >= 1_000_000_000 {
            return String(format: "%@%@%.2fB", sign, symbol, absVal / 1_000_000_000)
        } else if absVal >= 1_000_000 {
            return String(format: "%@%@%.2fM", sign, symbol, absVal / 1_000_000)
        } else if absVal >= 10_000 {
            return String(format: "%@%@%.0fK", sign, symbol, absVal / 1_000)
        }
        return format(amount)
    }

    public static func toUSD(_ amount: Int) -> Double {
        Double(amount) / Double(pokedollarsPerUSD)
    }

    public static func formatUSD(_ amount: Int) -> String {
        let usd = toUSD(amount)
        if usd >= 1_000 {
            let str = intFormatter.string(from: NSNumber(value: Int(usd.rounded()))) ?? "\(Int(usd))"
            return "$\(str) USD"
        }
        return String(format: "$%.2f USD", usd)
    }
}
