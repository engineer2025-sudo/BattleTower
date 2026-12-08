import { describe, expect, it } from 'vitest';
import {
  CharacterMotionRig,
  Motion3DWorld,
  Spring1D,
  Spring3D,
  VehicleSuspensionRig,
} from '../../src/engine/motion3d';

describe('Motion3D Mini Engine (cannon-es + Spring Kinematics)', () => {
  it('converges Spring1D smoothly without divergence on large dt spikes', () => {
    const s = new Spring1D(0, 140, 18);
    // Feed an extreme lag spike (1.5s) — internal clamp protects against numerical blow-up
    s.step(1.5, 5);
    expect(Number.isFinite(s.value)).toBe(true);
    expect(Math.abs(s.value)).toBeLessThan(10);

    for (let i = 0; i < 150; i++) s.step(1 / 60, 12);
    expect(s.value).toBeCloseTo(12, 1);
  });

  it('handles Spring3D directional recoil impulse and snaps cleanly', () => {
    const sp = new Spring3D(200, 20);
    sp.impulse(4, -3, 2);
    const [x1, y1, z1] = sp.step(1 / 60, 0, 0, 0);
    expect(x1).toBeGreaterThan(0);
    expect(y1).toBeLessThan(0);
    expect(z1).toBeGreaterThan(0);
    sp.snap(0, 0, 0);
    expect(sp.x.value).toBe(0);
    expect(sp.y.velocity).toBe(0);
  });

  it('drives realistic supercar suspension pitch, drift roll, landing heave & nitro FOV', () => {
    const rig = new VehicleSuspensionRig();
    let last = rig.update(1 / 60, 0, 0, false, false, false, 0);
    for (let i = 0; i < 60; i++) {
      last = rig.update(1 / 60, 38, 1, true, true, false, 0);
    }
    expect(last.fov).toBeGreaterThan(62);
    expect(Math.abs(last.roll)).toBeGreaterThan(0.03);

    rig.triggerLanding(-22);
    const postLand = rig.update(1 / 60, 25, 0, false, false, false, 0);
    expect(postLand.heave).toBeLessThan(0);
    rig.reset();
    expect(rig.fov.value).toBe(52);
  });

  it('computes on-foot CharacterMotionRig lean & hop', () => {
    const cm = new CharacterMotionRig();
    let res = cm.update(1 / 60, 0, 0, false, 0);
    for (let i = 0; i < 30; i++) {
      res = cm.update(1 / 60, 1, 1.5, true, i * (1 / 60));
    }
    expect(res.pitch).toBeGreaterThan(0.05);
    expect(res.roll).toBeLessThan(0);
  });

  it('simulates 24 cannon-es dynamic boulevard props with impulse knockback, toggle & reset', () => {
    const world = new Motion3DWorld();
    const initial = world.getStats();
    expect(initial.enabled).toBe(true);
    expect(initial.totalBodies).toBe(24);
    expect(initial.awakeBodies).toBe(0); // All props sleep at boot for near-zero CPU cost

    // Blast a supercar through the golden apex cone at (-26, 0.4, 15.6)
    const hit = world.step(1 / 60, -26, 0, 15.6, 30, 4, 2.15, true);
    expect(hit.hitCount).toBeGreaterThanOrEqual(1);
    expect(hit.impactStrength).toBeGreaterThan(0.5);
    expect(world.getStats().awakeBodies).toBeGreaterThanOrEqual(1);
    expect(world.getStats().propHits).toBeGreaterThanOrEqual(1);

    // Step physics forward 20 frames so cone launches smoothly in 3D space
    for (let i = 0; i < 20; i++) {
      world.step(1 / 60, 0, 0, 0, 0, 0, 1, false);
    }

    // Disabling returns 0 hits and hides root mesh group
    world.setEnabled(false);
    expect(world.root.visible).toBe(false);
    expect(world.step(1 / 60, 18, 0, 15.6, 30, 0, 2.15, true).hitCount).toBe(0);

    // Reset puts all props back to sleep at original transforms
    world.setEnabled(true);
    world.resetProps();
    expect(world.getStats().awakeBodies).toBe(0);

    world.dispose();
  });
});
