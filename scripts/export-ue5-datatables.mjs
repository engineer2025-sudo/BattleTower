import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const OUT_DIR = path.resolve('unreal/BattleTowerUE5/Content/DataTables');
fs.mkdirSync(OUT_DIR, { recursive: true });

function csvEscape(v) {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function writeCsv(filename, rows, columns) {
  const header = ['---', ...columns].join(',');
  const lines = rows.map((row) =>
    [row.Name, ...columns.map((c) => csvEscape(row[c]))].join(',')
  );
  fs.writeFileSync(path.join(OUT_DIR, filename), [header, ...lines].join('\n') + '\n', 'utf8');
}

function writeJson(filename, data) {
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(data, null, 2) + '\n', 'utf8');
}

const server = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const vicesMod = await server.ssrLoadModule('/src/data/vices.ts');
  const canonMod = await server.ssrLoadModule('/src/data/towerCanon.ts');
  const wardrobeMod = await server.ssrLoadModule('/src/data/wardrobe.ts');
  const npcsMod = await server.ssrLoadModule('/src/data/npcs.ts');
  const towerMod = await server.ssrLoadModule('/src/data/tower.ts');
  const raceMod = await server.ssrLoadModule('/src/data/raceCircuit.ts');
  const typeChartMod = await server.ssrLoadModule('/src/data/typeChart.ts');
  const openWorldMod = await server.ssrLoadModule('/src/data/openWorldExtras.ts');
  const achMod = await server.ssrLoadModule('/src/data/achievements.ts');
  const loreMod = await server.ssrLoadModule('/src/data/speciesLore.ts');
  const landmarksMod = await server.ssrLoadModule('/src/data/cityLandmarks.ts');

  const mapViceRow = (v) => ({
    Name: v.id,
    Id: v.id,
    DisplayName: v.name,
    Title: v.title,
    Element: v.element,
    bIsFakemon: Boolean(v.isFakemon),
    PokemonTypes: (v.pokemonTypes ?? []).join('/'),
    AdoptPrice: v.adoptPrice,
    BaseHP: v.baseStats.hp,
    BaseATK: v.baseStats.atk,
    BaseDEF: v.baseStats.def,
    BaseSPD: v.baseStats.spd,
    Stage2Name: v.evolutions[1]?.formName ?? '',
    Stage3Name: v.evolutions[2]?.formName ?? '',
    Lore: v.lore,
    PortraitAsset: v.portrait ?? '',
  });

  const viceCols = [
    'Id',
    'DisplayName',
    'Title',
    'Element',
    'bIsFakemon',
    'PokemonTypes',
    'AdoptPrice',
    'BaseHP',
    'BaseATK',
    'BaseDEF',
    'BaseSPD',
    'Stage2Name',
    'Stage3Name',
    'Lore',
    'PortraitAsset',
  ];

  // 1. Canonical Playable Vices (all 23 Real-Time Fakémon — ZERO invented species)
  const coreViceRows = vicesMod.ALL_VICE_LIST.map(mapViceRow);
  writeJson('DT_Vices.json', coreViceRows);
  writeCsv('DT_Vices.csv', coreViceRows, viceCols);

  // 2. Real-Time Battle T.O.W.E.R. Fakémon (23)
  const fakemonRows = canonMod.TOWER_FAKEMON_LIST.map(mapViceRow);
  writeJson('DT_Fakemons_Tower.json', fakemonRows);
  writeCsv('DT_Fakemons_Tower.csv', fakemonRows, viceCols);

  // 3. Canonical Classes (6)
  const classRows = canonMod.TOWER_CLASS_LIST.map((c) => ({
    Name: c.id,
    Id: c.id,
    DisplayName: c.name,
    ShortCode: c.shortCode,
    RequiredItemLabel: c.requiredItemLabel,
    RequiredItemId: c.requiredItemId ?? '',
    RequiredItemQty: c.requiredItemQty,
    MaxAces: c.maxAces,
    PassiveLabel: c.passiveLabel,
    Summary: c.summary,
  }));
  writeJson('DT_Classes.json', classRows);
  writeCsv('DT_Classes.csv', classRows, [
    'Id',
    'DisplayName',
    'ShortCode',
    'RequiredItemLabel',
    'RequiredItemId',
    'RequiredItemQty',
    'MaxAces',
    'PassiveLabel',
    'Summary',
  ]);

  // 4. Player-Accessible Weapons (17)
  const weaponRows = canonMod.TOWER_WEAPON_LIST.map((w) => ({
    Name: w.id,
    Id: w.id,
    DisplayName: w.name,
    Category: w.category,
    RangeTag: w.rangeTag,
    Price: w.price,
    AtkBonus: w.atkBonus,
    DefBonus: w.defBonus,
    SpdBonus: w.spdBonus,
    CritBonus: w.critBonus,
    HealBonus: w.healBonus ?? 0,
    SynergyClass: w.synergyClass ?? '',
    Description: w.description,
  }));
  writeJson('DT_Weapons.json', weaponRows);
  writeCsv('DT_Weapons.csv', weaponRows, [
    'Id',
    'DisplayName',
    'Category',
    'RangeTag',
    'Price',
    'AtkBonus',
    'DefBonus',
    'SpdBonus',
    'CritBonus',
    'HealBonus',
    'SynergyClass',
    'Description',
  ]);

  // 5. La Boutique Wardrobe (Suits, Jackets, 5 T-Shirts, Trousers, Headwear, Accessories)
  const wardrobeRows = wardrobeMod.WARDROBE_ITEMS.map((item) => ({
    Name: item.id,
    Id: item.id,
    DisplayName: item.name,
    Slot: item.slot,
    ModelVariant: item.modelVariant,
    Price: item.price,
    Elegance: item.elegance,
    PrimaryColorHex: item.primaryColor,
    TrimColorHex: item.trimColor,
    Description: item.description,
  }));
  writeJson('DT_Wardrobe_LaBoutique.json', wardrobeRows);

  // 6. NPCs (7 existing)
  const npcRows = npcsMod.NPC_LIST.map((n) => ({
    Name: n.id,
    Id: n.id,
    DisplayName: n.name,
    Role: n.role,
    District: n.district,
    WorldX_cm: Math.round(n.position[0] * 100),
    WorldY_cm: Math.round(n.position[2] * 100),
    bCanBattle: n.canBattle,
    RewardAurels: n.rewardAurels,
    PortraitAsset: n.portrait ?? '',
    ActionShortcut: n.actionShortcut ?? '',
    Greeting: n.greeting,
  }));
  writeJson('DT_NPCs.json', npcRows);

  // 7. Battle Tower Floors (10)
  const floorRows = towerMod.TOWER_FLOORS.map((f) => ({
    Name: `floor_${String(f.floor).padStart(2, '0')}`,
    Floor: f.floor,
    Title: f.name,
    Subtitle: f.subtitle,
    TrainerName: f.trainerName,
    TrainerRole: f.trainerRole,
    BaseLevel: f.baseLevel,
    RewardAurels: f.rewardAurels,
    RewardXp: f.rewardXp,
    TeamSpecies: f.team.map((t) => `${t.speciesId}:stg${t.evolutionStage ?? 1}`).join('|'),
  }));
  writeJson('DT_TowerFloors.json', floorRows);

  // 8. Car's 12-Checkpoint Street Race Circuit (scaled 100cm = 1m)
  const raceRows = raceMod.RACE_CHECKPOINTS.map((cp) => ({
    Name: `cp_${String(cp.index + 1).padStart(2, '0')}`,
    Index: cp.index,
    Label: cp.label,
    WorldX_cm: Math.round(cp.x * 100),
    WorldY_cm: Math.round(cp.z * 100),
    YawDegrees: Math.round((cp.yaw * 180) / Math.PI),
    GateWidth_cm: Math.round(cp.width * 100),
  }));
  writeJson('DT_StreetRaceCircuit.json', raceRows);

  // 9. All 18 Canonical Pokémon Types + Facts
  writeJson('DT_PokemonTypes.json', {
    facts: canonMod.TOWER_POKEDEX_FACTS,
    types: canonMod.POKEMON_TYPES,
  });

  // 10. Official Study Guide Exams (Assessment I & Final Exam) + Full official answer key
  writeJson('DT_StudyGuide_Exams.json', canonMod.EXAM_QUESTIONS);
  writeJson('DT_StudyGuide_Full.json', [
    {
      Name: 'OfficialStudyGuide',
      Title: 'BATTLE T.O.W.E.R. Study Guide — Assessment I & Final Exam',
      Markdown: canonMod.FULL_STUDY_GUIDE_MARKDOWN,
      Assessment1AnswerKey: canonMod.ASSESSMENT1_ANSWER_KEY,
      FinalExamAnswerKey: canonMod.FINAL_EXAM_ANSWER_KEY,
      ExtraStudyTopics: canonMod.EXTRA_STUDY_TOPICS,
      ImportanceNote: canonMod.STUDY_GUIDE_IMPORTANCE_NOTE,
    },
  ]);

  // 11. Full 18x18 Pokémon Type Effectiveness Matrix (v4)
  const typeMatrixRows = typeChartMod.exportTypeChartRows().map((r) => ({
    Name: r.Name,
    AttackType: r.AttackType,
    ...Object.fromEntries(typeChartMod.TYPE_ORDER.map((t) => [t, r[t]])),
  }));
  writeJson('DT_TypeChart_18x18.json', typeMatrixRows);
  writeCsv('DT_TypeChart_18x18.csv', typeMatrixRows, ['AttackType', ...typeChartMod.TYPE_ORDER]);

  // 12. Battle Dimensions (v4 — 5 realms cycling across Tower floors & Wild Rifts)
  const dimRows = Object.values(openWorldMod.BATTLE_DIMENSIONS).map((d) => ({
    Name: d.id,
    Id: d.id,
    DisplayName: d.name,
    Subtitle: d.subtitle,
    RuleTag: d.ruleTag,
    AtkMult: d.atkMult,
    DefMult: d.defMult,
    EnergyGainBonus: d.energyGainBonus,
    SkyTopHex: d.skyTop,
    SkyMidHex: d.skyMid,
    SkyHorizonHex: d.skyHorizon,
    RimColorHex: d.rimColor,
    RingColorHex: d.ringColor,
  }));
  writeJson('DT_BattleDimensions.json', dimRows);

  // 13. 12 Collectible Golden Aurel Vault Stashes (scaled 100cm = 1m)
  const stashRows = openWorldMod.WORLD_STASHES.map((s) => ({
    Name: s.id,
    Id: s.id,
    DisplayName: s.name,
    District: s.district,
    WorldX_cm: Math.round(s.x * 100),
    WorldY_cm: Math.round(s.z * 100),
    RewardAurels: s.rewardAurels,
    BonusItemId: s.bonusItemId ?? '',
  }));
  writeJson('DT_WorldStashes.json', stashRows);

  // 14. 6 Wild Dimensional Rifts (catch Vices & Real-Time Fakémon with Aurel/Sovereign Orbs)
  const riftRows = openWorldMod.WILD_RIFTS.map((r) => ({
    Name: r.id,
    Id: r.id,
    DisplayName: r.name,
    District: r.district,
    DimensionId: r.dimension,
    WorldX_cm: Math.round(r.x * 100),
    WorldY_cm: Math.round(r.z * 100),
    MinLevel: r.levelMin,
    MaxLevel: r.levelMax,
    AccentColorHex: r.color,
    SpeciesPool: r.pool.join('|'),
  }));
  writeJson('DT_WildRifts.json', riftRows);

  // 15. 8 Daily City Contracts (strictly existing canonical NPCs)
  const contractRows = openWorldMod.DAILY_CONTRACTS.map((c) => ({
    Name: c.id,
    Id: c.id,
    Title: c.title,
    Description: c.description,
    IssuerNpcId: c.issuerNpcId,
    IssuerName: c.issuerName,
    Metric: c.metric,
    Target: c.target,
    RewardAurels: c.rewardAurels,
    RewardItemId: c.rewardItemId ?? '',
    RewardItemQty: c.rewardItemQty ?? 0,
  }));
  writeJson('DT_DailyContracts.json', contractRows);

  // 16. Car's Garage Paints & Underglows
  writeJson('DT_GaragePaints.json', {
    paints: openWorldMod.GARAGE_PAINTS,
    underglows: openWorldMod.GARAGE_UNDERGLOWS,
    upgradeCosts: openWorldMod.GARAGE_UPGRADE_COSTS,
  });

  // 17. 36 Canonical Achievements & 8 Prestige Ranks
  const achRows = achMod.ACHIEVEMENTS.map((a) => ({
    Name: a.id,
    Id: a.id,
    Title: a.title,
    Description: a.description,
    Category: a.category,
    Rarity: a.rarity,
    Points: a.points,
    RewardAurels: a.rewardAurels,
    Target: a.target,
  }));
  writeJson('DT_Achievements.json', achRows);

  // 18. 29 Species Archival Field Notes (6 Core Vices + 23 Real-Time Fakémon)
  const loreRows = Object.values(loreMod.SPECIES_FIELD_NOTES).map((n) => ({
    Name: n.speciesId,
    SpeciesId: n.speciesId,
    Classification: n.classification,
    Habitat: n.habitat,
    CombatRole: n.combatRole,
    RecommendedClass: n.recommendedClass,
    RecommendedWeapon: n.recommendedWeapon,
    OptimalDistance: n.optimalDistance,
    SignatureTip: n.signatureTip,
    ArchiveEntry: n.archiveEntry,
  }));
  writeJson('DT_SpeciesLore.json', loreRows);

  // 19. City of Gold Architectural Guide & Snapmatic Challenges
  writeJson('DT_CityLandmarks.json', {
    landmarks: landmarksMod.CITY_LANDMARKS.map((l) => ({
      ...l,
      WorldX_cm: Math.round(l.coords[0] * 100),
      WorldY_cm: Math.round(l.coords[1] * 100),
    })),
    snapmaticChallenges: landmarksMod.SNAPMATIC_CHALLENGES,
  });

  // 20. Empty Template ready for user's future custom characters
  writeJson('DT_CustomCharacters_Template.json', [
    {
      _instructions:
        'Add your own custom NPC rows here (and mirror in src/data/customRegistry.ts). Zero unrequested characters are pre-populated.',
      Name: 'example_slot_replace_me',
      DisplayName: '',
      Role: '',
      District: '',
      Greeting: '',
      bCanBattle: false,
      RewardAurels: 0,
      PortraitAsset: '',
    },
  ]);

  console.log(
      `Exported UE5 DataTables -> ${OUT_DIR} (${coreViceRows.length} Core Vices, ${fakemonRows.length} Real-Time Fakémon, ${classRows.length} Classes, ${weaponRows.length} Weapons, ${wardrobeRows.length} Wardrobe items incl. T-Shirts, ${npcRows.length} NPCs, ${floorRows.length} Tower Floors, ${raceRows.length} Race Checkpoints, ${typeMatrixRows.length}x18 Type Matrix, ${dimRows.length} Dimensions, ${stashRows.length} Stashes, ${riftRows.length} Wild Rifts, ${contractRows.length} Contracts, ${canonMod.EXAM_QUESTIONS.length} Exam Questions, 1 Full Study Guide)`
  );
} finally {
  await server.close();
}
