import type { NpcId, PhotoFilter, TimeOfDay } from '../types/game';

export interface CityLandmarkGuide {
  id: string;
  name: string;
  district: string;
  coords: [number, number]; // [x, z]
  architectureStyle: string;
  residentNpcId?: NpcId;
  hasWalkInInterior: boolean;
  bestTimeOfDay: TimeOfDay;
  recommendedFilter: PhotoFilter;
  summary: string;
  insiderTip: string;
}

export interface SnapmaticChallenge {
  id: string;
  title: string;
  landmarkId: string;
  hint: string;
  recommendedTod: TimeOfDay;
  recommendedFilter: PhotoFilter;
  rewardNote: string;
}

/**
 * Architectural guide & photo coordinates for every major location in the City of Gold.
 * Strictly references existing canonical landmarks and the 7 existing NPCs.
 */
export const CITY_LANDMARKS: CityLandmarkGuide[] = [
  {
    id: 'battle-tower',
    name: 'The Grand Battle Tower',
    district: 'Northern Crown Plaza',
    coords: [0, -34],
    architectureStyle: 'Neo-Art-Deco Obsidian & Brushed 24k Gold Spire',
    residentNpcId: 'fabian',
    hasWalkInInterior: true,
    bestTimeOfDay: 'golden',
    recommendedFilter: 'golden',
    summary:
      'Rising above Pokédollaria Boulevard, the ten-floor Battle Tower hosts rotating Dimensional combat arenas culminating in Gentleman Fabian’s Penthouse Suite.',
    insiderTip:
      'Floors cycle through 5 Battle Dimensions in pairs: Sky-Deck, Ancient Sanctuary, Abyssal Mirror, Crimson Rift, and Solar Sanctum.',
  },
  {
    id: 'la-boutique',
    name: 'La Boutique Atelier',
    district: 'West Couture Promenade',
    coords: [-25, -10],
    architectureStyle: 'Parisian Travertine Marble Salon w/ Planar Dressing Mirror',
    residentNpcId: 'radiance',
    hasWalkInInterior: true,
    bestTimeOfDay: 'golden',
    recommendedFilter: 'none',
    summary:
      'Curated by Radiance, La Boutique showcases 27 luxury wardrobe pieces including 5 wearable short-sleeve 3D T-Shirts and a full-height live mirror.',
    insiderTip:
      'Equipping high-tier couture boosts your style score and impresses Gentleman Fabian for a bonus quest reward.',
  },
  {
    id: 'el-dorado-casino',
    name: 'El Dorado Grand Casino',
    district: 'East Velvet Mile',
    coords: [25, -10],
    architectureStyle: 'Mid-Century Neon Marquee & Crimson Velvet Rotunda',
    residentNpcId: 'fabian',
    hasWalkInInterior: true,
    bestTimeOfDay: 'midnight',
    recommendedFilter: 'neon',
    summary:
      'Run by Gentleman Fabian, El Dorado pairs chasing gold marquee bulbs with playable Slots, Blackjack, and European Roulette tables inside.',
    insiderTip:
      'Raising your Secret Stat Luck via Aura Tonics and trophies adds extra bragging rights on high-roller nights.',
  },
  {
    id: 'aurum-mart',
    name: 'Aurum Vice Mart & Clinic',
    district: 'Northwest Botanical Court',
    coords: [-25, -35],
    architectureStyle: 'Emerald Glass Pavilion & Brass Apothecary',
    residentNpcId: 'lord_context',
    hasWalkInInterior: true,
    bestTimeOfDay: 'noon',
    recommendedFilter: 'vivid',
    summary:
      'Lord Context (L) provides free full-squad healing alongside Pokédollar Orbs, Sovereign Orbs, Aura Tonics, Evolution Stones, and all 5 Class-Switch Items.',
    insiderTip:
      'Remember the exact canonical class switch items: Scythe, 5× Ancient Shards, Scroll, Glowing Diamond, and Infused Dark Arrow (Ace requires NONE).',
  },
  {
    id: 'central-fountain',
    name: 'Pokédollaria Fountain Plaza',
    district: 'Midtown Heart',
    coords: [0, 12],
    architectureStyle: 'Octagonal Travertine Deck w/ Luminous Jet Basin',
    residentNpcId: 'senior',
    hasWalkInInterior: false,
    bestTimeOfDay: 'sunset',
    recommendedFilter: 'golden',
    summary:
      'The symmetrical centerpiece linking the Marina Boardwalk to the Battle Tower, ringed with brass curbs, Art-Deco crosswalks, and Senior (L)’s terrace.',
    insiderTip:
      'Use [Q] and [C] or mouse drag in Photo Mode [P] to frame the Battle Tower spire reflected in the rain-slick boulevard puddles.',
  },
  {
    id: 'carr-strip',
    name: 'Carr’s V12 Speed Strip',
    district: 'Pokédollaria Crosstown Strip',
    coords: [12, 22],
    architectureStyle: 'Rain-Slick Asphalt Dragway & Neon Checkpoints',
    residentNpcId: 'carr',
    hasWalkInInterior: false,
    bestTimeOfDay: 'sunset',
    recommendedFilter: 'vivid',
    summary:
      'Starting line of Carr’s 12-Checkpoint Street Race, lined with interactive Motion3D golden apex cones you can scatter with your supercar.',
    insiderTip:
      'Upgrade Engine, Nitro, Handling & Armor to Tier 3 inside your AurumOS Phone [Tab] before hunting Carr’s official lap record.',
  },
  {
    id: 'sunset-marina',
    name: 'South Marina Boardwalk',
    district: 'Coastal Promenade',
    coords: [0, 48],
    architectureStyle: 'Gilded Balustrade Seawall w/ Luxury Yacht Horizon',
    residentNpcId: 'anika',
    hasWalkInInterior: false,
    bestTimeOfDay: 'golden',
    recommendedFilter: 'golden',
    summary:
      'Anika’s oceanside stage overlooking cruising superyachts, coastal gull flocks, animated surf foam, and buoyant neon beach balls powered by Motion3D physics.',
    insiderTip:
      'Switch Aurum FM stations right on your AurumOS Phone [Tab] while cruising the boardwalk at midnight.',
  },
];

export const SNAPMATIC_CHALLENGES: SnapmaticChallenge[] = [
  {
    id: 'snap-tower-reflection',
    title: 'Mirror of Gold',
    landmarkId: 'central-fountain',
    hint: 'Frame the Battle Tower reflected across wet asphalt puddles during Drizzle weather.',
    recommendedTod: 'golden',
    recommendedFilter: 'golden',
    rewardNote: 'Classic GTA-6 sunset postcard angle.',
  },
  {
    id: 'snap-boutique-mirror',
    title: 'Runway Twin',
    landmarkId: 'la-boutique',
    hint: 'Walk up to the live gilded wall mirror wearing a La Boutique short-sleeve T-Shirt.',
    recommendedTod: 'golden',
    recommendedFilter: 'none',
    rewardNote: 'Captures both your avatar and companion Vice in real-time reflection.',
  },
  {
    id: 'snap-casino-neon',
    title: 'Velvet Midnight',
    landmarkId: 'el-dorado-casino',
    hint: 'Shoot El Dorado’s marquee under Neon Midnight skies with the Neon Snapmatic lens.',
    recommendedTod: 'midnight',
    recommendedFilter: 'neon',
    rewardNote: 'High-contrast cyan/magenta glow without washed-out bloom.',
  },
  {
    id: 'snap-noir-tower',
    title: 'Obsidian Noir',
    landmarkId: 'battle-tower',
    hint: 'Toggle Moody Noir preset in Graphics Studio [G] plus Noir filter in Snapmatic.',
    recommendedTod: 'midnight',
    recommendedFilter: 'noir',
    rewardNote: 'Timeless 35mm architectural monochrome.',
  },
  {
    id: 'snap-cone-scatter',
    title: 'Apex Chaos',
    landmarkId: 'carr-strip',
    hint: 'Blast through Carr’s golden traffic cones in a supercar with nitro flames lit.',
    recommendedTod: 'sunset',
    recommendedFilter: 'vivid',
    rewardNote: 'Showcases real-time cannon-es rigid-body motion.',
  },
  {
    id: 'snap-marina-yachts',
    title: 'Coastal Horizon',
    landmarkId: 'sunset-marina',
    hint: 'Stand beside the brass seawall with cruising yachts and soaring gulls behind your Vice.',
    recommendedTod: 'golden',
    recommendedFilter: 'golden',
    rewardNote: 'Rich coastal golden-hour framing.',
  },
];
