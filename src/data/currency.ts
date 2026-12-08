/**
 * Official City of Gold Pokédollar (₽) Weak-Currency Economy
 *
 * Pokédollars are notoriously weak:
 *   $1.00 USD = ₽10,000 Pokédollars  (1 Pokédollar = $0.0001 USD)
 *
 * Benchmark:
 *   1 TB DDR5 ECC Server RAM ≈ $8,500 USD = ₽85,000,000 Pokédollars
 *   Ancient Sword Price      = Cost of 1 TB RAM ($8,500 USD = ₽85,000,000 ₽)
 */

export const POKEDOLLAR_SYMBOL = '₽';
export const POKEDOLLAR_NAME = 'Pokédollars';
export const POKEDOLLARS_PER_USD = 10_000;

/** Current real-world enterprise 1 TB DDR5 ECC RAM kit benchmark in USD. */
export const ONE_TB_RAM_USD = 8_500;
/** Ancient Sword costs EXACTLY 1 TB of RAM in USD, converted to weak Pokédollars! */
export const ANCIENT_SWORD_POKEDOLLARS = ONE_TB_RAM_USD * POKEDOLLARS_PER_USD; // ₽85,000,000

/** Multiplier used once when migrating pre-v5 Aurel saves to weak Pokédollars. */
export const LEGACY_AUREL_TO_POKEDOLLAR = 1_000;

/** Starting cash for a new player (₽250,000 = $25.00 USD — barely lunch in City of Gold). */
export const STARTING_POKEDOLLARS = 250_000;

/** Convert weak Pokédollars to USD. */
export function pokeToUsd(amount: number): number {
  return amount / POKEDOLLARS_PER_USD;
}

/** Convert USD to weak Pokédollars. */
export function usdToPoke(usd: number): number {
  return Math.round(usd * POKEDOLLARS_PER_USD);
}

/** Exact formatted Pokédollar string, e.g. "₽85,000,000". */
export function formatPoke(amount: number): string {
  return `${POKEDOLLAR_SYMBOL}${Math.round(amount).toLocaleString()}`;
}

/** Compact formatted Pokédollar string for tight HUD badges, e.g. "₽85.0M" or "₽450K". */
export function formatPokeCompact(amount: number): string {
  const n = Math.round(amount);
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${POKEDOLLAR_SYMBOL}${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${POKEDOLLAR_SYMBOL}${(n / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2)}M`;
  if (abs >= 100_000) return `${POKEDOLLAR_SYMBOL}${Math.round(n / 1_000)}K`;
  return `${POKEDOLLAR_SYMBOL}${n.toLocaleString()}`;
}

/** Humorous USD conversion string showing just how weak Pokédollars are. */
export function formatUsdEquiv(amount: number): string {
  const usd = pokeToUsd(amount);
  if (Math.abs(usd) >= 100) return `$${Math.round(usd).toLocaleString()} USD`;
  if (Math.abs(usd) >= 1) return `$${usd.toFixed(2)} USD`;
  if (Math.abs(usd) >= 0.01) return `$${usd.toFixed(2)} USD`;
  return `$${usd.toFixed(4)} USD`;
}

export const INFLATION_TICKER_LINES: string[] = [
  'FX LIVE: $1.00 USD = ₽10,000 Pokédollars (down 99.99% since Taybel sat on the stock market)',
  '1 TB DDR5 RAM = $8,500 USD = ₽85,000,000 Pokédollars — EXACT price of the Ancient Sword!',
  'A single stick of gum costs ₽15,000 Pokédollars. Please bring a wheelbarrow to the Mart.',
  'Lord Context (L) says: "Technically Pokédollars are backed by pure vibes and 3 Noobs."',
  'BREAKING: Anika spotted screaming "AKSHAJ!!" on the boulevard — keep Anti-Anika Patches ready!',
  'Rumor says THE OWNER leaves a 6-second voice message and immediately vanishes into gold dust.',
];
