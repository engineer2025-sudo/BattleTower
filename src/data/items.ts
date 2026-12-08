import type { ShopItem } from '../types/game';

/**
 * Vice Mart & Relic Shop — curated by Lord Context (L).
 * All prices are in hilariously weak Pokédollars (₽), where $1.00 USD = ₽10,000 ₽.
 */
export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'anti-anika-patch',
    name: 'Anti-Anika Virus Patch',
    category: 'heal',
    price: 250_000, // ≈ $25 USD
    description:
      'Immediately cures the Anika Virus (stops the hilarious die-and-revive loop!). Recommended after hearing "AKSHAJ!!".',
    icon: '💉',
    value: 1.0,
    color: '#ec4899',
  },
  {
    id: 'aether-potion',
    name: 'Aether Potion',
    category: 'heal',
    price: 45_000, // ≈ $4.50 USD
    description: 'Restores 45% of a Vice’s Max HP in or out of battle. (Still cheaper than airport water.)',
    icon: '🧪',
    value: 0.45,
    color: '#38e8ff',
  },
  {
    id: 'gold-elixir',
    name: 'Gilded Elixir',
    category: 'heal',
    price: 120_000, // ≈ $12 USD
    description: 'Fully restores 100% HP with sparkling City of Gold nectar.',
    icon: '✨',
    value: 1.0,
    color: '#f4cf6a',
  },
  {
    id: 'overdrive-amp',
    name: 'Overdrive Amp',
    category: 'boost',
    price: 95_000, // ≈ $9.50 USD
    description: 'Grants +50 Energy & +30% ATK immediately during battle.',
    icon: '⚡',
    value: 50,
    color: '#ff9d3b',
  },
  {
    id: 'solar-shard',
    name: 'Solar XP Shard',
    category: 'xp',
    price: 180_000, // ≈ $18 USD
    description: 'Infuses a Vice with +450 XP outside of battle to level up faster.',
    icon: '💎',
    value: 450,
    color: '#d96bff',
  },
  {
    id: 'apex-core',
    name: 'Apex Bullion Core',
    category: 'xp',
    price: 550_000, // ≈ $55 USD
    description: 'Grants +1,600 XP instantly — favored by Battle Tower climbers.',
    icon: '👑',
    value: 1600,
    color: '#ffd86b',
  },
  {
    id: 'ascendancy-stone',
    name: 'Ascendancy Stone',
    category: 'evolution',
    price: 650_000, // ≈ $65 USD
    description: 'Evolves any Stage I Vice early to Stage II Ascended (+22% all stats + 3D golden halo!).',
    icon: '🌟',
    value: 2,
    color: '#fbbf24',
  },
  {
    id: 'sovereign-catalyst',
    name: 'Sovereign Catalyst',
    category: 'evolution',
    price: 1_450_000, // ≈ $145 USD
    description: 'Evolves a Stage II Vice early to Stage III Sovereign Apex (+48% stats + 3D wings & crown!).',
    icon: '🔱',
    value: 3,
    color: '#ffdf6e',
  },
  // === OFFICIAL BATTLE T.O.W.E.R. CLASS-SWITCHING ITEMS ===
  {
    id: 'class-scythe',
    name: 'Scythe (Class Relic)',
    category: 'class',
    price: 650_000, // ≈ $65 USD
    description: 'Required item to switch into the Necromancer class in the Battle T.O.W.E.R. Codex [B].',
    icon: '⚰️',
    value: 1,
    color: '#c084fc',
  },
  {
    id: 'ancient-shard',
    name: 'Ancient Shard',
    category: 'class',
    price: 180_000, // ≈ $18 USD per shard ($90 for 5x)
    description:
      'Collect 5× Ancient Shards to switch into the Ancient-Artist (Ancient-Arts) class! Also buy the equippable Ancient Shards weapon below.',
    icon: '🏺',
    value: 1,
    color: '#f59e0b',
  },
  {
    id: 'martial-scroll',
    name: 'Scroll (Martial Relic)',
    category: 'class',
    price: 520_000,
    description: 'Required item to switch into the Martial-Artist class in the Codex [B].',
    icon: '📜',
    value: 1,
    color: '#fb923c',
  },
  {
    id: 'glowing-diamond',
    name: 'Glowing Diamond',
    category: 'class',
    price: 780_000,
    description: 'Required item to switch into the Doctor class (+Heal boost) in the Codex [B].',
    icon: '💠',
    value: 1,
    color: '#34d399',
  },
  {
    id: 'infused-dark-arrow',
    name: 'Infused Dark Arrow',
    category: 'class',
    price: 690_000,
    description: 'Required item to switch into the Sharpshooter class (+Crit & long-range) in the Codex [B].',
    icon: '🏹',
    value: 1,
    color: '#38bdf8',
  },
  // === WILD RIFT CAPTURE ORBS & TONICS ===
  {
    id: 'aurel-orb',
    name: 'Pokédollar Capture Orb',
    category: 'capture',
    price: 85_000, // ≈ $8.50 USD
    description: 'Standard 1.0× capture orb for catching wild canonical Fakémon at Dimensional Rifts.',
    icon: '🪩',
    value: 1.0,
    color: '#f4cf6a',
  },
  {
    id: 'sovereign-orb',
    name: 'Sovereign Apex Orb',
    category: 'capture',
    price: 380_000, // ≈ $38 USD
    description: 'High-grade 1.85× capture orb — best for Legendary/Mythical rift encounters!',
    icon: '🔮',
    value: 1.85,
    color: '#c084fc',
  },
  {
    id: 'aura-tonic',
    name: 'Secret Aura Tonic',
    category: 'boost',
    price: 320_000, // ≈ $32 USD
    description: 'Boosts Secret Stats (Resolve, Luck, Aura Sync, Bond) AND clears Anika Virus if active!',
    icon: '🥂',
    value: 5,
    color: '#fb7185',
  },
];

export const ITEM_MAP: Record<string, ShopItem> = Object.fromEntries(
  SHOP_ITEMS.map((i) => [i.id, i])
);

export function getShopItem(id: string): ShopItem | undefined {
  return ITEM_MAP[id];
}
