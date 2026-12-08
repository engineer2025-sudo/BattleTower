import type { RaceCheckpoint } from '../types/game';

/**
 * Carr's "City of Gold Grand Prix" — 12-Checkpoint Supercar Street Racing Circuit.
 * Carefully routed clear of every building collider and the central Golden Sun Fountain.
 */
export const CARR_RACE_START = {
  x: 11,
  z: 22,
  yaw: -Math.PI / 2, // Faces West down the Marina cross-boulevard for a fast launch!
  padX: 11,
  padZ: 18.5,
};

export const RACE_CHECKPOINTS: RaceCheckpoint[] = [
  { index: 0, x: -4, z: 22, yaw: -Math.PI / 2, width: 10, label: 'Marina Straight' },
  { index: 1, x: -20, z: 22, yaw: -Math.PI / 2, width: 10, label: 'West Palm Entry' },
  { index: 2, x: -21, z: 7, yaw: Math.PI, width: 9.5, label: 'La Boutique Approach' },
  { index: 3, x: -19, z: -10, yaw: Math.PI, width: 9.5, label: 'Couture Sweep' },
  { index: 4, x: -18, z: -26, yaw: Math.PI, width: 9.5, label: 'Aurum Mart Chicane' },
  { index: 5, x: -12, z: -33, yaw: Math.PI / 2, width: 9.5, label: 'Tower West Hairpin' },
  { index: 6, x: 10, z: -33, yaw: Math.PI / 2, width: 9.5, label: 'Tower Plaza Apex' },
  { index: 7, x: 19, z: -24, yaw: 0, width: 9.5, label: 'Caffè Aurelia Bend' },
  { index: 8, x: 19, z: -9, yaw: 0, width: 9.5, label: 'El Dorado Neon Run' },
  { index: 9, x: 19, z: 8, yaw: 0, width: 9.5, label: 'Casino Strip Sprint' },
  { index: 10, x: 15, z: 39, yaw: -Math.PI / 2, width: 11, label: 'Oceanfront Drift' },
  { index: 11, x: 0, z: 39, yaw: Math.PI, width: 11, label: 'Boardwalk Finish Gate' },
];

export function evaluateRaceMedal(timeSeconds: number, laps: number) {
  const mult = laps === 2 ? 1.92 : 1.0;
  if (timeSeconds <= 34 * mult) {
    return {
      medal: 'record' as const,
      medalLabel: "CARR'S RECORD BEATEN",
      rewardAurels: Math.round(1400 * mult),
    };
  }
  if (timeSeconds <= 42 * mult) {
    return {
      medal: 'gold' as const,
      medalLabel: 'GOLD TROPHY',
      rewardAurels: Math.round(950 * mult),
    };
  }
  if (timeSeconds <= 54 * mult) {
    return {
      medal: 'silver' as const,
      medalLabel: 'SILVER TROPHY',
      rewardAurels: Math.round(600 * mult),
    };
  }
  return {
    medal: 'bronze' as const,
    medalLabel: 'BRONZE FINISH',
    rewardAurels: Math.round(320 * mult),
  };
}
