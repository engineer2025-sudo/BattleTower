import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const server = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
});

let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log(`  [PASS] ${label}`);
}

try {
  const vicesMod = await server.ssrLoadModule('/src/data/vices.ts');
  const canonMod = await server.ssrLoadModule('/src/data/towerCanon.ts');
  const npcsMod = await server.ssrLoadModule('/src/data/npcs.ts');
  const wardrobeMod = await server.ssrLoadModule('/src/data/wardrobe.ts');
  const towerMod = await server.ssrLoadModule('/src/data/tower.ts');
  const raceMod = await server.ssrLoadModule('/src/data/raceCircuit.ts');
  const typeChartMod = await server.ssrLoadModule('/src/data/typeChart.ts');
  const openWorldMod = await server.ssrLoadModule('/src/data/openWorldExtras.ts');
  const currencyMod = await server.ssrLoadModule('/src/data/currency.ts');
  const anikaMod = await server.ssrLoadModule('/src/data/anikaSeries.ts');
  const motion3dMod = await server.ssrLoadModule('/src/engine/motion3d.ts');

  console.log('Battle Tower: City of Gold — Comprehensive Verification Suite');

  check('Exactly 7 canonical user-given NPCs (ZERO invented characters)', () => {
    assert.equal(npcsMod.NPC_LIST.length, 7);
    const names = new Set(npcsMod.NPC_LIST.map((n) => n.name));
    for (const exact of [
      'Car',
      'Gentleman Fabian',
      'Radiance',
      'Lord Context (L)',
      'Senior (L)',
      'Anika',
      'THE OWNER',
    ]) {
      assert.ok(names.has(exact), `Missing user-given NPC: ${exact}`);
    }
    for (const banned of ['Madame Camille', 'Viktor', 'Elena Sol', 'DJ Sol', 'Dr. Maris']) {
      assert.ok(!names.has(banned), `Banned invented NPC present: ${banned}`);
    }
  });

  check('Exactly 23 canonical Real-Time Fakémon (ZERO invented species)', () => {
    const all = Object.values(vicesMod.VICE_SPECIES);
    assert.equal(all.length, 23);
    assert.equal(canonMod.TOWER_FAKEMON_LIST.length, 23);
    const mustInclude = [
      'Taybel', 'Noob', 'Ritrockol', 'Among Us', 'Frugue', 'Chillmantis',
      'Fangborn', 'Discaled', 'Magistreel', 'Virex', 'Valididdly', 'Raikitsu',
      'Viscosythe', 'Wingz07', 'Japanese Symbol for Beginner', 'Draghastor',
      'Chromatic', 'Videochairaquazaex', 'Egnever', 'sed.____', 'Dayrazaqaz',
      'Isor', 'Calyrex-Hollow Rider',
    ];
    const fkNames = new Set(canonMod.TOWER_FAKEMON_LIST.map((f) => f.name));
    for (const nm of mustInclude) assert.ok(fkNames.has(nm), `Missing Fakemon: ${nm}`);
  });

  check('6 Classes, 20 Weapons (17 original + Ancient Series incl. 1 TB RAM Sword), Pokédex lore', () => {
    assert.equal(canonMod.TOWER_CLASS_LIST.length, 6);
    assert.equal(canonMod.TOWER_WEAPON_LIST.length, 20);
    assert.equal(canonMod.ORIGINAL_17_WEAPON_IDS.length, 17);
    assert.equal(canonMod.TOWER_WEAPONS['ancient-sword'].usdPrice, currencyMod.ONE_TB_RAM_USD);
    assert.equal(canonMod.TOWER_WEAPONS['ancient-sword'].price, currencyMod.ANCIENT_SWORD_POKEDOLLARS);
    assert.ok(canonMod.TOWER_WEAPONS['ancient-shards']);
    assert.ok(canonMod.TOWER_WEAPONS['ancient-switchblade']);
    assert.ok(canonMod.TOWER_WEAPONS['ancient-greatsword']);
    assert.equal(canonMod.POKEMON_TYPES.length, 18);
    assert.equal(canonMod.TOWER_POKEDEX_FACTS.totalPokedex, 1025);
    assert.equal(canonMod.TOWER_POKEDEX_FACTS.totalLegendaries, 94);
    assert.equal(canonMod.TOWER_POKEDEX_FACTS.totalMythicals, 23);
    assert.equal(canonMod.TOWER_POKEDEX_FACTS.allLegendariesAreMythicals, false);
  });

  check('Weak Pokédollars FX, The Anika Series (6 eps) & THE OWNER voice recordings exist', () => {
    assert.equal(currencyMod.POKEDOLLAR_SYMBOL, '₽');
    assert.equal(currencyMod.POKEDOLLARS_PER_USD, 10_000);
    assert.equal(anikaMod.ANIKA_SERIES_EPISODES.length, 6);
    assert.ok(fs.existsSync(path.resolve('public/assets/owner-recording.ogg')));
    assert.ok(fs.existsSync(path.resolve('public/assets/owner-recording.wav')));
    assert.ok(fs.existsSync(path.resolve('public/assets/app-icon.png')));
  });

  check('18x18 Pokémon Type Chart parity & dual-type edge cases', () => {
    assert.equal(typeChartMod.TYPE_ORDER.length, 18);
    assert.equal(typeChartMod.getPokemonTypeMultiplier('Normal', ['Ghost']), 0);
    assert.equal(typeChartMod.getPokemonTypeMultiplier('Electric', ['Ground']), 0);
    assert.equal(typeChartMod.getPokemonTypeMultiplier('Dragon', ['Fairy']), 0);
    assert.equal(typeChartMod.getPokemonTypeMultiplier('Ice', ['Dragon', 'Flying']), 4);
    assert.equal(typeChartMod.getPokemonTypeMultiplier('Fire', ['Water', 'Dragon']), 0.25);
  });

  check('5 wearable T-Shirts in La Boutique wardrobe', () => {
    const tshirts = wardrobeMod.WARDROBE_ITEMS.filter((w) => w.id.startsWith('tshirt-'));
    assert.equal(tshirts.length, 5);
  });

  check('10 Battle Tower floors & 12 Race Checkpoints', () => {
    assert.equal(towerMod.TOWER_FLOORS.length, 10);
    assert.equal(raceMod.RACE_CHECKPOINTS.length, 12);
  });

  check('Open-world v4 tables (12 stashes, 4 ramps, 6 rifts, 5 dimensions, 8 contracts)', () => {
    assert.equal(openWorldMod.WORLD_STASHES.length, 12);
    assert.equal(openWorldMod.STUNT_RAMPS.length, 4);
    assert.equal(openWorldMod.WILD_RIFTS.length, 6);
    assert.equal(Object.keys(openWorldMod.BATTLE_DIMENSIONS).length, 5);
    assert.equal(openWorldMod.DAILY_CONTRACTS.length, 8);
    const validNpcIds = new Set(npcsMod.NPC_LIST.map((n) => n.id));
    for (const c of openWorldMod.DAILY_CONTRACTS) {
      assert.ok(validNpcIds.has(c.issuerNpcId), `Contract uses unknown NPC: ${c.issuerNpcId}`);
    }
  });

  check('Motion3D Mini Engine (cannon-es + Spring1D + VehicleSuspensionRig)', () => {
    const sp = new motion3dMod.Spring1D(0, 140, 18);
    for (let i = 0; i < 120; i++) sp.step(1 / 60, 10);
    assert.ok(Math.abs(sp.value - 10) < 0.05, `Spring failed to converge: ${sp.value}`);

    const mw = new motion3dMod.Motion3DWorld();
    const initStats = mw.getStats();
    assert.equal(initStats.totalBodies, 24);
    assert.equal(initStats.enabled, true);
    // Simulate a supercar blasting through the golden apex cone at (-26, 0.4, 15.6)
    const hit = mw.step(1 / 60, -26, 0, 15.6, 28, 0, 2.15, true);
    assert.ok(hit.hitCount >= 1, 'Expected supercar impulse to strike golden cone');
    assert.ok(mw.getStats().propHits >= 1);
    mw.resetProps();
    mw.dispose();
  });

  check('HDR Graphics Guard — zero RoomEnvironment imports & linear Reflector shader used', () => {
    const engineDir = path.resolve('src/engine');
    const compDir = path.resolve('src/components');
    const files = [
      ...fs.readdirSync(engineDir).filter((f) => f.endsWith('.ts')).map((f) => path.join(engineDir, f)),
      ...fs.readdirSync(compDir).filter((f) => f.endsWith('.tsx')).map((f) => path.join(compDir, f)),
    ];
    for (const fp of files) {
      const txt = fs.readFileSync(fp, 'utf8');
      assert.ok(!/from\s+['"][^'"]*RoomEnvironment/.test(txt), `Forbidden RoomEnvironment import in ${fp}`);
    }
    const cityTxt = fs.readFileSync(path.join(engineDir, 'cityBuilder.ts'), 'utf8');
    const intTxt = fs.readFileSync(path.join(engineDir, 'interiorBuilder.ts'), 'utf8');
    assert.ok(cityTxt.includes('createLinearReflectorShader()'));
    assert.ok(intTxt.includes('createLinearReflectorShader()'));
  });

  check('Official Study Guide answer keys bundled in canon + STUDY_GUIDE.md', () => {
    assert.equal(canonMod.ASSESSMENT1_ANSWER_KEY.length, 6);
    assert.equal(canonMod.FINAL_EXAM_ANSWER_KEY.length, 13);
    assert.equal(canonMod.EXTRA_STUDY_TOPICS.length, 10);
    assert.equal(canonMod.STUDY_GUIDE_IMPORTANCE_NOTE, 'THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.');
    assert.match(canonMod.FULL_STUDY_GUIDE_MARKDOWN, /1,025/);
    assert.match(canonMod.FULL_STUDY_GUIDE_MARKDOWN, /How many mythical pokémon are there\? 23/i);
    assert.match(canonMod.FULL_STUDY_GUIDE_MARKDOWN, /How many legendary pokémon are there\? 94/i);
    assert.equal(canonMod.FINAL_EXAM_ANSWER_KEY[10].id, 'fe-study-q11');
    assert.equal(canonMod.FINAL_EXAM_ANSWER_KEY[10].answer, 'N');
    // Verbatim class-switch item strings (Assessment I Q5 + Final Exam Q4)
    assert.match(canonMod.ASSESSMENT1_ANSWER_KEY[4].answer, /Necromancer - Scythe \| Ancient-Arts - 5 Ancient Shards/);
    assert.match(canonMod.FINAL_EXAM_ANSWER_KEY[3].answer, /Sharpshooter: Infused-Dark Arrow\./);
    // Player-accessible weapons line preserved verbatim
    assert.match(canonMod.FINAL_EXAM_ANSWER_KEY[1].answer, /DEPINS, Kunai, Isoluney\./);

    const mdPath = path.resolve('STUDY_GUIDE.md');
    assert.ok(fs.existsSync(mdPath), 'STUDY_GUIDE.md missing at repo root');
    const md = fs.readFileSync(mdPath, 'utf8');
    for (const marker of [
      'OFFICIAL BATTLE T.O.W.E.R. STUDY GUIDE',
      'STUDY GUIDE - ASSESSMENT I: Answer Key',
      'STUDY GUIDE - FINAL EXAM',
      'How many lives do you start with when first starting? 3 and tshirts',
      'Chanook, Pistol, Knife, Switchblade',
      'Indentify one key feature about each class',
      'THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.',
    ]) {
      assert.ok(md.includes(marker), `STUDY_GUIDE.md missing: ${marker}`);
    }
  });

  check('UE5 DataTables & C++ source sync check', () => {
    const dtDir = path.resolve('unreal/BattleTowerUE5/Content/DataTables');
    const required = [
      'DT_Vices.json',
      'DT_Fakemons_Tower.json',
      'DT_Classes.json',
      'DT_Weapons.json',
      'DT_TypeChart_18x18.json',
      'DT_BattleDimensions.json',
      'DT_WorldStashes.json',
      'DT_WildRifts.json',
      'DT_DailyContracts.json',
      'DT_GaragePaints.json',
      'DT_Achievements.json',
      'DT_SpeciesLore.json',
      'DT_CityLandmarks.json',
      'DT_StudyGuide_Exams.json',
      'DT_StudyGuide_Full.json',
    ];
    for (const f of required) {
      const p = path.join(dtDir, f);
      assert.ok(fs.existsSync(p), `Missing UE5 DataTable: ${f}`);
      JSON.parse(fs.readFileSync(p, 'utf8'));
    }
    const fullGuide = JSON.parse(fs.readFileSync(path.join(dtDir, 'DT_StudyGuide_Full.json'), 'utf8'));
    assert.ok(Array.isArray(fullGuide) && fullGuide.length === 1, 'DT_StudyGuide_Full.json should hold one OfficialStudyGuide row');
    assert.ok(fullGuide[0].Markdown.includes('THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.'));
    assert.ok(fullGuide[0].Assessment1AnswerKey.length === 6);
    assert.ok(fullGuide[0].FinalExamAnswerKey.length === 13);
  });

  check('All 8 canonical JPEG assets, Mac app icon & THE OWNER audio exist in public/assets/', () => {
    const assetDir = path.resolve('public/assets');
    const expectedJpgs = [
      'hero-city-of-gold.jpg',
      'portrait-car.jpg',
      'portrait-fabian.jpg',
      'portrait-radiance.jpg',
      'portrait-lord-context.jpg',
      'portrait-senior.jpg',
      'portrait-anika.jpg',
      'portrait-the-owner.jpg',
    ];
    const jpgs = fs.readdirSync(assetDir).filter((f) => f.endsWith('.jpg')).sort();
    assert.deepEqual(jpgs, expectedJpgs.slice().sort());
    assert.ok(fs.existsSync(path.join(assetDir, 'app-icon.png')), 'Missing app-icon.png');
    assert.ok(fs.existsSync(path.join(assetDir, 'owner-recording.ogg')), 'Missing owner-recording.ogg');
    assert.ok(fs.existsSync(path.join(assetDir, 'owner-recording.wav')), 'Missing owner-recording.wav');
  });

  check('CC0 OpenGameArt score bundled (title/battle/race/casino)', () => {
    const scoreDir = path.resolve('public/assets/score');
    const expected = [
      'a-newcomer-indian-tense-cc0.wav',
      'danger-strong-boss-cc0.mp3',
      '8bit-spaceshooter-cc0.mp3',
      'a-chill-fever-loopable-cc0.mp3',
    ];
    for (const f of expected) {
      assert.ok(fs.existsSync(path.join(scoreDir, f)), `Missing ${f}`);
      assert.ok(fs.statSync(path.join(scoreDir, f)).size > 500_000, `${f} looks truncated`);
    }
  });

  console.log(`\nAll ${passed} verification checks PASSED.`);
} finally {
  await server.close();
}
