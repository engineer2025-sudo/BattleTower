import Foundation

/// Hyperinflated Pokédollar (₽) economy — deliberately worthless by design.
///   Ancient Sword == 1 TB DDR5 ECC server RAM-tier pricing (₽85,000,000 Pokédollars)
public enum PokeCurrency {
    public static let symbol: String = "₽"
    public static let ancientSwordPokedollars: Int = 85_000_000 // 1 TB DDR5 ECC RAM-tier pricing
    public static let startingPokedollars: Int = 250_000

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
}
