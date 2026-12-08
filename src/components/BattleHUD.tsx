import { useEffect, useState } from 'react';
import { Crown, Flag, Package, RefreshCw, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import {
  ELEMENT_META,
  VICE_SPECIES,
  getEvolutionTier,
  getTypeMultiplier,
} from '../data/vices';
import { SHOP_ITEMS } from '../data/items';
import { TOWER_CLASSES, TOWER_WEAPONS } from '../data/towerCanon';
import {
  ELEMENT_TO_POKEMON_TYPE,
  getEffectivenessLabel,
  getPokemonTypeMultiplier,
} from '../data/typeChart';
import {
  BATTLE_DIMENSIONS,
  DISTANCE_META,
  calculateCaptureChance,
  getDistanceWeaponMultiplier,
} from '../data/openWorldExtras';
import { VicePortrait } from './VicePortrait';
import { soundEngine } from '../audio/soundEngine';
import type {
  BattleConfig,
  CombatDistance,
  EvolutionStage,
  FloatingDamage,
  Inventory,
  OwnedVice,
  SecretStats,
  TowerClassId,
  ViceElement,
  ViceId,
  ViceMove,
  WeaponId,
} from '../types/game';

interface Props {
  battle: BattleConfig;
  playerName: string;
  squad: OwnedVice[];
  initialActiveIndex: number;
  inventory: Inventory;
  activeClass: TowerClassId;
  aceViceUid: string | null;
  equippedWeapon: WeaponId | null;
  secretStats?: SecretStats;
  onPlayVfx: (
    attacker: 'player' | 'enemy',
    element: ViceElement,
    category: 'attack' | 'special' | 'heal' | 'buff' | 'ultimate'
  ) => void;
  onSwapArenaVices: (
    playerVice: ViceId,
    enemyVice: ViceId,
    playerStage?: EvolutionStage,
    enemyStage?: EvolutionStage
  ) => void;
  onConsumeItem: (itemId: string) => void;
  onComplete: (result: {
    won: boolean;
    updatedSquad: OwnedVice[];
    activeIndex: number;
    rewardAurels: number;
    rewardXp: number;
    capturedVice?: OwnedVice;
  }) => void;
  onRetreat: (updatedSquad: OwnedVice[]) => void;
}

export function BattleHUD({
  battle,
  playerName,
  squad,
  initialActiveIndex,
  inventory,
  activeClass,
  aceViceUid,
  equippedWeapon,
  secretStats = { resolve: 18, luck: 18, auraSync: 18, bond: 24 },
  onPlayVfx,
  onSwapArenaVices,
  onConsumeItem,
  onComplete,
  onRetreat,
}: Props) {
  const [aceToughOutUsed, setAceToughOutUsed] = useState(false);
  const [distance, setDistance] = useState<CombatDistance>('mid');
  const [movedThisTurn, setMovedThisTurn] = useState(false);
  const [capturedTarget, setCapturedTarget] = useState<OwnedVice | null>(null);
  const dimensionDef = BATTLE_DIMENSIONS[battle.dimension ?? 'sky_deck'];
  const weaponDef = equippedWeapon ? TOWER_WEAPONS[equippedWeapon] : null;
  const classDef = TOWER_CLASSES[activeClass];
  const [pSquad, setPSquad] = useState<OwnedVice[]>(() => squad.map((v) => ({ ...v })));
  const [pIdx, setPIdx] = useState(() => {
    if (squad[initialActiveIndex]?.currentHp > 0) return initialActiveIndex;
    const firstAlive = squad.findIndex((v) => v.currentHp > 0);
    return firstAlive >= 0 ? firstAlive : 0;
  });

  const [eTeam, setETeam] = useState<OwnedVice[]>(() => battle.enemyTeam.map((v) => ({ ...v })));
  const [eIdx, setEIdx] = useState(0);

  const [pEnergy, setPEnergy] = useState(40);
  const [eEnergy, setEEnergy] = useState(30);
  const [pAtkMult, setPAtkMult] = useState(1);
  const [pDefMult, setPDefMult] = useState(1);
  const [eAtkMult, setEAtkMult] = useState(1);
  const [eDefMult, setEDefMult] = useState(1);

  const [busy, setBusy] = useState(false);
  const [subMenu, setSubMenu] = useState<'moves' | 'bag' | 'switch'>('moves');
  const [log, setLog] = useState<string>(`${battle.opponentName}: “${battle.onLoseQuote ? battle.subtitle : 'Show me your Vice!'}”`);
  const [popups, setPopups] = useState<FloatingDamage[]>([]);
  const [shake, setShake] = useState(false);
  const [outcome, setOutcome] = useState<'win' | 'lose' | null>(null);

  const pVice = pSquad[pIdx];
  const eVice = eTeam[eIdx];
  const pSp = VICE_SPECIES[pVice.speciesId];
  const eSp = VICE_SPECIES[eVice.speciesId];
  const pEl = ELEMENT_META[pSp.element];
  const eEl = ELEMENT_META[eSp.element];

  useEffect(() => {
    setLog(`${battle.opponentName} deployed ${VICE_SPECIES[battle.enemyTeam[0].speciesId].name} (Lv.${battle.enemyTeam[0].level})!`);
  }, [battle]);

  const spawnPopup = (side: 'player' | 'enemy', text: string, color: string, subtext?: string) => {
    const id = Date.now() + Math.random();
    setPopups((prev) => [...prev, { id, side, text, subtext, color }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1150);
  };

  const isPlayerAceLockedIn = activeClass === 'ace' && pVice.uid === aceViceUid;

  const getCanonicalMoveMult = (moveEl: ViceElement, defId: ViceId): number => {
    const defSp = VICE_SPECIES[defId];
    if (defSp.pokemonTypes && defSp.pokemonTypes.length > 0) {
      const atkPkType = ELEMENT_TO_POKEMON_TYPE[moveEl];
      const raw = getPokemonTypeMultiplier(atkPkType, defSp.pokemonTypes);
      // Preserve authentic 18x18 chart including 4x, 2x, 0.5x, 0.25x & 0x!
      return raw;
    }
    return getTypeMultiplier(moveEl, defSp.element);
  };

  const calcDamage = (
    attacker: OwnedVice,
    defender: OwnedVice,
    move: ViceMove,
    atkMult: number,
    defMult: number,
    isPlayerAttacking = false
  ) => {
    const atkSp = VICE_SPECIES[attacker.speciesId];
    const typeMult = getCanonicalMoveMult(move.element, defender.speciesId);
    const isAceAtk = isPlayerAttacking && activeClass === 'ace' && attacker.uid === aceViceUid;
    const isAceDef = !isPlayerAttacking && activeClass === 'ace' && defender.uid === aceViceUid;

    // Official Battle T.O.W.E.R. S.T.A.B. (1.5x base) + ACE EXTRA 1.5x S.T.A.B. (= 2.25x total!)
    const hasStab = move.element === atkSp.element;
    const stabMult = hasStab ? (isAceAtk ? 1.5 * 1.5 : 1.18) : 1.0;

    // Weapon, Distance, Dimension & Secret Stat modifiers
    const wAtk = isPlayerAttacking && weaponDef ? weaponDef.atkBonus : 0;
    const wDef = !isPlayerAttacking && weaponDef ? weaponDef.defBonus : 0;
    const wCrit = isPlayerAttacking && weaponDef ? weaponDef.critBonus : 0;
    const distMult = isPlayerAttacking ? getDistanceWeaponMultiplier(distance, weaponDef?.rangeTag) : 1.0;
    const bondBoost = 1 + (secretStats.bond / 100) * 0.08;
    const resolveShield = !isPlayerAttacking ? 1 - (secretStats.resolve / 100) * 0.08 : 1.0;
    const luckCrit = isPlayerAttacking ? (secretStats.luck / 100) * 0.08 : 0;

    let classAtkScale = dimensionDef.atkMult;
    let classDefScale = dimensionDef.defMult;
    let classCritBonus = luckCrit;
    let defIgnore = 1.0;

    if (isAceAtk) {
      classAtkScale *= 1.18 * bondBoost; // LOCKED-IN omni-boost + Bond scaling
      classCritBonus += 0.16;
    }
    if (isAceDef) {
      classDefScale *= 1.18;
    }
    if (isPlayerAttacking) {
      if (activeClass === 'ancient_artist' && (move.category === 'special' || move.category === 'ultimate')) {
        classAtkScale *= 1.18;
      }
      if (activeClass === 'martial_artist' && move.category === 'attack') {
        classAtkScale *= 1.22;
      }
      if (activeClass === 'sharpshooter') {
        classCritBonus += 0.16;
        defIgnore = 0.85;
      }
    } else if (activeClass === 'ancient_artist') {
      classDefScale *= 1.1;
    }

    if (typeMult === 0) {
      return { dmg: 0, typeMult: 0, crit: false, isAceStab: false };
    }

    const critChance = Math.min(0.68, 0.12 + classCritBonus + wCrit);
    const crit = Math.random() < critChance ? 1.45 : 1.0;
    const variance = 0.9 + Math.random() * 0.18;
    const atkTier = getEvolutionTier(attacker.speciesId, attacker.evolutionStage ?? 1);
    const ultBonus = move.category === 'ultimate' ? 1 + atkTier.ultimateBonus : 1;
    const effAtk = (attacker.atk + wAtk) * atkMult * classAtkScale;
    const effDef = Math.max(18, (defender.def + wDef) * defMult * classDefScale * defIgnore * 1.45);
    const raw =
      ((move.power * ultBonus * effAtk) / effDef) *
      (0.95 + attacker.level * 0.012);
    const dmg = Math.max(8, Math.round(raw * typeMult * stabMult * distMult * resolveShield * crit * variance));
    return { dmg, typeMult, crit: crit > 1, isAceStab: hasStab && isAceAtk };
  };

  const handleThrowOrb = (orbId: 'aurel-orb' | 'sovereign-orb') => {
    if (busy || !battle.isWildEncounter) return;
    const qty = inventory[orbId] ?? 0;
    if (qty <= 0) return;
    setBusy(true);
    setMovedThisTurn(false);
    onConsumeItem(orbId);
    const orbPower = orbId === 'sovereign-orb' ? 1.85 : 1.0;
    const orbLabel = orbId === 'sovereign-orb' ? 'Sovereign Prism Orb' : 'Aurel Capture Orb';
    const chance = calculateCaptureChance(eVice.currentHp, eVice.maxHp, orbPower, secretStats.luck);
    setLog(`${playerName} threw a ${orbLabel} (${Math.round(chance * 100)}% odds)...`);
    onPlayVfx('player', 'solar', 'special');
    soundEngine.playAttack('cyber', false);

    window.setTimeout(() => {
      if (Math.random() <= chance) {
        const caught: OwnedVice = {
          ...eVice,
          uid: `caught-${eVice.speciesId}-${Date.now()}`,
          currentHp: eVice.maxHp,
        };
        setCapturedTarget(caught);
        spawnPopup('enemy', 'CAPTURED!', '#ffd86b', `${eSp.name} joined!`);
        setLog(`LOCKED! Wild ${eSp.name} (Lv.${eVice.level}) was captured!`);
        soundEngine.playJackpot();
        setOutcome('win');
        setBusy(false);
      } else {
        spawnPopup('enemy', 'BROKE FREE!', '#fb7185', 'Weaken it more');
        setLog(`Oh no! Wild ${eSp.name} broke out of the ${orbLabel}!`);
        window.setTimeout(() => {
          runEnemyTurn(pSquad, pIdx, eTeam, eIdx, eEnergy, pDefMult, eAtkMult, eDefMult);
        }, 650);
      }
    }, 850);
  };

  const runEnemyTurn = (
    curPSquad: OwnedVice[],
    curPIdx: number,
    curETeam: OwnedVice[],
    curEIdx: number,
    curEEnergy: number,
    curPDef: number,
    curEAtk: number,
    curEDef: number
  ) => {
    const activeE = curETeam[curEIdx];
    const activeP = curPSquad[curPIdx];
    if (!activeE || activeE.currentHp <= 0 || !activeP) {
      setBusy(false);
      return;
    }

    const spE = VICE_SPECIES[activeE.speciesId];
    const affordable = spE.moves.filter((m) => m.energyCost <= curEEnergy);
    let chosen = affordable[0] ?? spE.moves[0];

    // Smart-ish AI
    const healMove = affordable.find((m) => m.category === 'heal');
    const ultMove = affordable.find((m) => m.category === 'ultimate');
    const specMove = affordable.find((m) => m.category === 'special');

    if (healMove && activeE.currentHp < activeE.maxHp * 0.36 && Math.random() < 0.65) {
      chosen = healMove;
    } else if (ultMove && Math.random() < 0.85) {
      chosen = ultMove;
    } else if (specMove && Math.random() < 0.65) {
      chosen = specMove;
    }

    const nextEEnergy = Math.min(100, Math.max(0, curEEnergy - chosen.energyCost + (chosen.energyGain ?? 0)));
    setEEnergy(nextEEnergy);
    setLog(`Enemy ${spE.name} used ${chosen.name}!`);
    onPlayVfx('enemy', chosen.element, chosen.category);
    if (chosen.category === 'heal' || chosen.category === 'buff') {
      soundEngine.playHeal();
    } else {
      soundEngine.playAttack(chosen.element, chosen.category === 'ultimate');
    }

    window.setTimeout(() => {
      if (chosen.category === 'heal' || chosen.category === 'buff') {
        const updatedE = curETeam.map((v, i) => {
          if (i !== curEIdx) return v;
          const healAmt = chosen.healRatio ? Math.round(v.maxHp * chosen.healRatio) : 0;
          if (healAmt > 0) spawnPopup('enemy', `+${healAmt}`, '#52e594', 'RESTORE');
          return { ...v, currentHp: Math.min(v.maxHp, v.currentHp + healAmt) };
        });
        if (chosen.atkBuff) {
          setEAtkMult((m) => Math.min(2.1, m + chosen.atkBuff!));
          spawnPopup('enemy', 'ATK ↑', '#ff9d3b', 'BOOST');
        }
        if (chosen.defBuff) {
          setEDefMult((m) => Math.min(2.1, m + chosen.defBuff!));
        }
        setETeam(updatedE);
        setBusy(false);
        return;
      }

      const targetIsLockedAce = activeClass === 'ace' && activeP.uid === aceViceUid;
      const farDodge = distance === 'far' ? 0.06 : 0;
      const luckDodge = (secretStats.luck / 100) * 0.04;

      // Ace LOCKED-IN Dodge chance (16%) + Far range & Luck evasion
      if ((targetIsLockedAce && Math.random() < 0.16 + farDodge + luckDodge) || (!targetIsLockedAce && farDodge > 0 && Math.random() < farDodge)) {
        spawnPopup('player', 'DODGED!', '#ffd86b', targetIsLockedAce ? 'ACE LOCKED-IN' : 'LONG RANGE');
        setLog(`${VICE_SPECIES[activeP.speciesId].name} dodged ${chosen.name}!`);
        setMovedThisTurn(false);
        setPEnergy((en) => Math.min(100, en + dimensionDef.energyGainBonus + Math.floor(secretStats.auraSync / 25)));
        setBusy(false);
        return;
      }

      const { dmg, typeMult, crit } = calcDamage(activeE, activeP, chosen, curEAtk, curPDef, false);
      setMovedThisTurn(false);
      setPEnergy((en) => Math.min(100, en + dimensionDef.energyGainBonus + Math.floor(secretStats.auraSync / 25)));
      setShake(true);
      window.setTimeout(() => setShake(false), 320);

      let finalHp = Math.max(0, activeP.currentHp - dmg);
      let toughedOut = false;
      // Ace LOCKED-IN Tough-Out fatal attack at 1 HP (once per battle!)
      if (targetIsLockedAce && finalHp <= 0 && activeP.currentHp > 1 && !aceToughOutUsed) {
        finalHp = 1;
        toughedOut = true;
        setAceToughOutUsed(true);
      }

      const sub = toughedOut
        ? 'TOUGHED IT OUT (1 HP)!'
        : typeMult > 1.2
          ? 'SUPER EFFECTIVE!'
          : typeMult < 0.8
            ? 'RESISTED'
            : crit
              ? 'CRITICAL!'
              : undefined;
      spawnPopup('player', `-${dmg}`, toughedOut ? '#ffd86b' : typeMult > 1.2 ? '#ff5e5e' : '#ffe8a3', sub);
      if (toughedOut) {
        setLog(`${VICE_SPECIES[activeP.speciesId].name} is LOCKED-IN and toughed out the fatal hit at 1 HP!`);
      }

      // Doctor class passive: +6% Max HP end-of-turn recovery if still standing
      if (finalHp > 0 && activeClass === 'doctor') {
        const regen = Math.max(4, Math.round(activeP.maxHp * 0.06));
        finalHp = Math.min(activeP.maxHp, finalHp + regen);
        spawnPopup('player', `+${regen}`, '#34d399', 'DOC REGEN');
      }

      const nextPSquad = curPSquad.map((v, i) =>
        i === curPIdx ? { ...v, currentHp: finalHp } : v
      );
      setPSquad(nextPSquad);

      if (nextPSquad[curPIdx].currentHp <= 0) {
        const aliveIdx = nextPSquad.findIndex((v) => v.currentHp > 0);
        if (aliveIdx >= 0) {
          setLog(
            `${VICE_SPECIES[activeP.speciesId].name} fainted! Sending in ${VICE_SPECIES[nextPSquad[aliveIdx].speciesId].name}!`
          );
          window.setTimeout(() => {
            setPIdx(aliveIdx);
            setPAtkMult(1);
            setPDefMult(1);
            onSwapArenaVices(
              nextPSquad[aliveIdx].speciesId,
              activeE.speciesId,
              nextPSquad[aliveIdx].evolutionStage ?? 1,
              activeE.evolutionStage ?? 1
            );
            setBusy(false);
          }, 700);
        } else {
          setLog(`All of ${playerName}'s Vices were defeated!`);
          window.setTimeout(() => {
            setOutcome('lose');
            setBusy(false);
          }, 650);
        }
      } else {
        setBusy(false);
      }
    }, 380);
  };

  const handleUseMove = (move: ViceMove) => {
    if (busy || outcome || pEnergy < move.energyCost) return;
    setBusy(true);
    setSubMenu('moves');

    const martialEnergyBonus = activeClass === 'martial_artist' && move.category === 'attack' ? 10 : 0;
    const nextPEnergy = Math.min(
      100,
      Math.max(0, pEnergy - move.energyCost + (move.energyGain ?? 0) + martialEnergyBonus)
    );
    setPEnergy(nextPEnergy);
    setLog(`${pSp.name} unleashed ${move.name}!`);
    onPlayVfx('player', move.element, move.category);

    if (move.category === 'heal' || move.category === 'buff') {
      soundEngine.playHeal();
      window.setTimeout(() => {
        const healScale =
          (activeClass === 'doctor' ? 1.35 : 1.0) + (weaponDef?.healBonus ?? 0);
        const nextP = pSquad.map((v, i) => {
          if (i !== pIdx) return v;
          const healAmt = move.healRatio ? Math.round(v.maxHp * move.healRatio * healScale) : 0;
          if (healAmt > 0) spawnPopup('player', `+${healAmt}`, '#52e594', 'RESTORE');
          return { ...v, currentHp: Math.min(v.maxHp, v.currentHp + healAmt) };
        });
        let nextPDef = pDefMult;
        if (move.atkBuff) {
          setPAtkMult((m) => Math.min(2.2, m + move.atkBuff!));
          spawnPopup('player', 'ATK ↑', '#ff9d3b', 'BOOST');
        }
        if (move.defBuff) {
          nextPDef = Math.min(2.2, pDefMult + move.defBuff);
          setPDefMult(nextPDef);
          spawnPopup('player', 'DEF ↑', '#4ea8ff', 'GUARD');
        }
        setPSquad(nextP);
        window.setTimeout(() => {
          runEnemyTurn(nextP, pIdx, eTeam, eIdx, eEnergy, nextPDef, eAtkMult, eDefMult);
        }, 620);
      }, 360);
      return;
    }

    soundEngine.playAttack(move.element, move.category === 'ultimate');
    window.setTimeout(() => {
      const { dmg, typeMult, crit, isAceStab } = calcDamage(pVice, eVice, move, pAtkMult, eDefMult, true);
      setShake(true);
      window.setTimeout(() => setShake(false), 320);

      // Necromancer passive: Soul Siphon (18% lifesteal!)
      if (activeClass === 'necromancer') {
        const drain = Math.max(4, Math.round(dmg * 0.18));
        setPSquad((prev) =>
          prev.map((v, i) =>
            i === pIdx ? { ...v, currentHp: Math.min(v.maxHp, v.currentHp + drain) } : v
          )
        );
        spawnPopup('player', `+${drain}`, '#c084fc', 'SOUL SIPHON');
      }

      const sub = isAceStab
        ? crit
          ? 'ACE 2.25× STAB CRIT!!'
          : 'ACE 2.25× S.T.A.B.!'
        : typeMult > 1.2
          ? crit
            ? 'SUPER CRIT!!'
            : 'SUPER EFFECTIVE!'
          : typeMult < 0.8
            ? 'RESISTED'
            : crit
              ? 'CRITICAL!'
              : undefined;
      spawnPopup('enemy', `-${dmg}`, typeMult > 1.2 ? '#ffdf6e' : '#ffffff', sub);

      const nextETeam = eTeam.map((v, i) =>
        i === eIdx ? { ...v, currentHp: Math.max(0, v.currentHp - dmg) } : v
      );
      setETeam(nextETeam);

      if (nextETeam[eIdx].currentHp <= 0) {
        const nextEnemyIdx = nextETeam.findIndex((v) => v.currentHp > 0);
        if (nextEnemyIdx >= 0) {
          const nextName = VICE_SPECIES[nextETeam[nextEnemyIdx].speciesId].name;
          setLog(`${eSp.name} fell! ${battle.opponentName} calls out ${nextName}!`);
          window.setTimeout(() => {
            setEIdx(nextEnemyIdx);
            setEAtkMult(1);
            setEDefMult(1);
            setEEnergy(30);
            onSwapArenaVices(
              pVice.speciesId,
              nextETeam[nextEnemyIdx].speciesId,
              pVice.evolutionStage ?? 1,
              nextETeam[nextEnemyIdx].evolutionStage ?? 1
            );
            setBusy(false);
          }, 820);
        } else {
          setLog(`VICTORY! ${battle.opponentName}'s squad was defeated!`);
          soundEngine.playLevelUp();
          window.setTimeout(() => {
            setOutcome('win');
            setBusy(false);
          }, 700);
        }
      } else {
        window.setTimeout(() => {
          runEnemyTurn(pSquad, pIdx, nextETeam, eIdx, eEnergy, pDefMult, eAtkMult, eDefMult);
        }, 680);
      }
    }, 380);
  };

  const handleUseBagItem = (itemId: string) => {
    if (busy || outcome || (inventory[itemId] ?? 0) <= 0) return;
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item || item.category === 'xp') return;

    setBusy(true);
    setSubMenu('moves');
    onConsumeItem(itemId);

    if (item.category === 'heal') {
      soundEngine.playHeal();
      onPlayVfx('player', pSp.element, 'heal');
      const healAmt = Math.round(pVice.maxHp * item.value);
      const nextP = pSquad.map((v, i) =>
        i === pIdx ? { ...v, currentHp: Math.min(v.maxHp, v.currentHp + healAmt) } : v
      );
      setPSquad(nextP);
      spawnPopup('player', `+${healAmt}`, '#52e594', item.name.toUpperCase());
      setLog(`Used ${item.name} on ${pSp.name}!`);
      window.setTimeout(() => {
        runEnemyTurn(nextP, pIdx, eTeam, eIdx, eEnergy, pDefMult, eAtkMult, eDefMult);
      }, 720);
    } else if (item.category === 'boost') {
      soundEngine.playCash();
      onPlayVfx('player', pSp.element, 'buff');
      setPEnergy((en) => Math.min(100, en + item.value));
      setPAtkMult((m) => Math.min(2.3, m + 0.3));
      spawnPopup('player', '+50 EN · ATK ↑', '#ff9d3b', 'OVERDRIVE');
      setLog(`Used ${item.name}! ${pSp.name} surges with energy!`);
      window.setTimeout(() => {
        runEnemyTurn(pSquad, pIdx, eTeam, eIdx, eEnergy, pDefMult, eAtkMult, eDefMult);
      }, 720);
    }
  };

  const handleSwitchVice = (newIndex: number) => {
    if (busy || outcome || newIndex === pIdx || pSquad[newIndex].currentHp <= 0) return;
    setBusy(true);
    setSubMenu('moves');
    soundEngine.playClick();
    const newSp = VICE_SPECIES[pSquad[newIndex].speciesId];
    setPIdx(newIndex);
    setPAtkMult(1);
    setPDefMult(1);
    onSwapArenaVices(
      pSquad[newIndex].speciesId,
      eVice.speciesId,
      pSquad[newIndex].evolutionStage ?? 1,
      eVice.evolutionStage ?? 1
    );
    setLog(`Switched partner to ${newSp.name}!`);
    window.setTimeout(() => {
      runEnemyTurn(pSquad, newIndex, eTeam, eIdx, eEnergy, 1, eAtkMult, eDefMult);
    }, 700);
  };

  const pHpPct = Math.max(0, Math.min(100, (pVice.currentHp / pVice.maxHp) * 100));
  const eHpPct = Math.max(0, Math.min(100, (eVice.currentHp / eVice.maxHp) * 100));
  const usableItems = SHOP_ITEMS.filter((i) => i.category !== 'xp');

  return (
    <div
      className={`fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 sm:p-6 ${
        shake ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Floating Damage / Status Popups anchored roughly above 3D Vices */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {popups.map((pop) => (
          <div
            key={pop.id}
            className="absolute animate-damage-float text-center font-mono-num"
            style={{
              left: pop.side === 'enemy' ? '64%' : '35%',
              top: pop.side === 'enemy' ? '34%' : '52%',
            }}
          >
            {pop.subtext && (
              <div
                className="text-[11px] font-sans font-extrabold uppercase tracking-[0.22em] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
                style={{ color: pop.color }}
              >
                {pop.subtext}
              </div>
            )}
            <div
              className="text-3xl sm:text-4xl font-extrabold drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)]"
              style={{ color: pop.color }}
            >
              {pop.text}
            </div>
          </div>
        ))}
      </div>

      {/* TOP ROW: Title Badge + Enemy Vice HUD Card */}
      <div className="flex items-start justify-between gap-4">
        <div className="glass-dark rounded-2xl px-4 py-2.5 border border-gold-300/35">
          <p className="text-[10px] uppercase tracking-[0.28em] text-gold-300 font-semibold">
            {battle.subtitle}
          </p>
          <h2 className="font-display text-lg font-bold text-white leading-tight">{battle.title}</h2>
        </div>

        {/* Enemy Vice Status Card */}
        <div className="glass-gold rounded-2xl p-3 sm:p-3.5 w-full max-w-[310px] border-rose-400/45">
          <div className="flex items-center gap-3">
            {battle.opponentPortrait && (
              <img
                src={battle.opponentPortrait}
                alt={battle.opponentName}
                className="w-11 h-11 rounded-xl object-cover object-top border border-rose-400/50 shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider text-rose-300 font-semibold truncate">
                  {battle.opponentName}
                </span>
                <div className="flex items-center gap-1">
                  {eTeam.map((v, i) => (
                    <span
                      key={v.uid}
                      className={`w-2.5 h-2.5 rounded-full border border-black/60 ${
                        v.currentHp > 0
                          ? i === eIdx
                            ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]'
                            : 'bg-gold-300'
                          : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-2 mt-0.5">
                <span className="font-display font-bold text-base text-white">
                  {getEvolutionTier(eVice.speciesId, eVice.evolutionStage ?? 1).formName}
                  {(eVice.evolutionStage ?? 1) > 1 && (
                    <span className="ml-1.5 font-mono-num text-[10px] text-gold-300">
                      STG {eVice.evolutionStage}
                    </span>
                  )}
                </span>
                <span className="font-mono-num text-xs font-bold text-gold-200">Lv.{eVice.level}</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase"
                  style={{ backgroundColor: eEl.bg, color: eEl.color }}
                >
                  {eEl.label}
                </span>
                {eAtkMult > 1.05 && <span className="text-[9px] text-orange-300 font-bold">ATK↑</span>}
                {eDefMult > 1.05 && <span className="text-[9px] text-sky-300 font-bold">DEF↑</span>}
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex-1 h-2.5 rounded-full bg-black/60 overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${eHpPct}%`,
                  background:
                    eHpPct > 50
                      ? 'linear-gradient(90deg, #f43f5e, #fb7185)'
                      : 'linear-gradient(90deg, #dc2626, #f97316)',
                }}
              />
            </div>
            <span className="font-mono-num text-[11px] text-white/80 min-w-[68px] text-right">
              {eVice.currentHp}/{eVice.maxHp}
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM COMMAND DECK */}
      <div className="pointer-events-auto w-full max-w-5xl mx-auto flex flex-col gap-2.5">
        {/* Turn Commentary + Player Status Pill */}
        <div className="flex flex-col md:flex-row items-stretch md:items-end justify-between gap-3">
          {/* Player Active Vice Card */}
          <div className="glass-gold rounded-2xl p-3 sm:p-3.5 md:w-[320px]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-gold-300/60 shrink-0">
                <VicePortrait speciesId={pVice.speciesId} className="w-full h-full" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider text-gold-300 font-semibold">
                    {playerName}
                  </span>
                  <div className="flex items-center gap-1">
                    {pSquad.map((v, i) => (
                      <span
                        key={v.uid}
                        className={`w-2.5 h-2.5 rounded-full ${
                          v.currentHp > 0
                            ? i === pIdx
                              ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                              : 'bg-gold-300'
                            : 'bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className="font-display font-bold text-base text-white">
                    {getEvolutionTier(pVice.speciesId, pVice.evolutionStage ?? 1).formName}
                    {(pVice.evolutionStage ?? 1) > 1 && (
                      <span className="ml-1.5 font-mono-num text-[10px] text-gold-300">
                        STG {pVice.evolutionStage}
                      </span>
                    )}
                    {isPlayerAceLockedIn ? (
                      <span className="ml-1.5 font-mono-num text-[9px] px-1.5 py-0.5 rounded bg-[#ffd86b]/25 border border-[#ffd86b]/60 text-[#fff1b5]">
                        ⚡ ACE LOCKED-IN (2.25× STAB)
                      </span>
                    ) : (
                      <span
                        className="ml-1.5 font-mono-num text-[9px] px-1.5 py-0.5 rounded bg-white/10"
                        style={{ color: classDef.accentColor }}
                      >
                        {classDef.shortCode}
                        {weaponDef ? ` · ${weaponDef.name}` : ''}
                      </span>
                    )}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-gold-200">Lv.{pVice.level}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className="text-[9px] font-bold px-1.5 rounded uppercase"
                    style={{ backgroundColor: pEl.bg, color: pEl.color }}
                  >
                    {pEl.label}
                  </span>
                  {pAtkMult > 1.05 && (
                    <span className="text-[9px] text-orange-300 font-bold">
                      ATK+{Math.round((pAtkMult - 1) * 100)}%
                    </span>
                  )}
                  {pDefMult > 1.05 && (
                    <span className="text-[9px] text-sky-300 font-bold">
                      DEF+{Math.round((pDefMult - 1) * 100)}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* HP */}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[9px] font-mono-num font-bold text-emerald-300 w-5">HP</span>
              <div className="flex-1 h-2.5 rounded-full bg-black/60 overflow-hidden border border-white/10">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pHpPct}%`,
                    background:
                      pHpPct > 50
                        ? 'linear-gradient(90deg, #10b981, #52e594)'
                        : pHpPct > 25
                          ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                          : 'linear-gradient(90deg, #dc2626, #f87171)',
                  }}
                />
              </div>
              <span className="font-mono-num text-[11px] text-white/85 min-w-[66px] text-right">
                {pVice.currentHp}/{pVice.maxHp}
              </span>
            </div>

            {/* Energy */}
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-[9px] font-mono-num font-bold text-cyan-300 w-5">EN</span>
              <div className="flex-1 h-1.5 rounded-full bg-black/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-gold-300 transition-all duration-300"
                  style={{ width: `${pEnergy}%` }}
                />
              </div>
              <span className="font-mono-num text-[10px] text-cyan-200 min-w-[66px] text-right">
                {pEnergy}/100
              </span>
            </div>
          </div>

          {/* Commentary Bar */}
          <div className="flex-1 glass-dark rounded-2xl px-4 py-3 border border-gold-300/25 flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-amber-50/95 font-medium">{log}</p>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                disabled={busy}
                onClick={() => setSubMenu('moves')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase cursor-pointer ${
                  subMenu === 'moves' ? 'bg-gold-400 text-black' : 'bg-white/10 text-white/75'
                }`}
              >
                <Swords className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={busy}
                onClick={() => setSubMenu('bag')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase cursor-pointer ${
                  subMenu === 'bag' ? 'bg-emerald-400 text-black' : 'bg-white/10 text-white/75'
                }`}
                title="Items Bag"
              >
                <Package className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={busy || pSquad.length <= 1}
                onClick={() => setSubMenu('switch')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase cursor-pointer disabled:opacity-35 ${
                  subMenu === 'switch' ? 'bg-cyan-400 text-black' : 'bg-white/10 text-white/75'
                }`}
                title="Switch Vice"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  soundEngine.playClick();
                  onRetreat(pSquad);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border border-rose-400/35 text-[11px] cursor-pointer"
                title="Retreat to City"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

          {/* Dimension & Combat Distance Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-[10px] font-mono-num">
              <span
                className="px-2 py-0.5 rounded-full bg-black/65 border border-white/20 text-white/90 font-bold"
                style={{ borderColor: dimensionDef.rimColor }}
              >
                ✦ DIM: {dimensionDef.name.toUpperCase()} ({dimensionDef.ruleTag})
              </span>
              {eSp.pokemonTypes && (
                <span className="px-2 py-0.5 rounded-full bg-black/55 border border-white/15 text-cyan-200">
                  18-Type: {eSp.pokemonTypes.join(' / ')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 bg-black/60 border border-white/15 rounded-full p-0.5 text-[10px] font-mono-num">
              {(['close', 'mid', 'far'] as CombatDistance[]).map((d) => {
                const active = distance === d;
                const dm = DISTANCE_META[d];
                return (
                  <button
                    key={d}
                    disabled={busy || active || movedThisTurn}
                    onClick={() => {
                      soundEngine.playClick();
                      setDistance(d);
                      setMovedThisTurn(true);
                      setLog(`Repositioned to ${dm.label} (${dm.meters}) — ${dm.hint}`);
                    }}
                    title={dm.hint}
                    className={`px-2 py-0.5 rounded-full font-bold transition cursor-pointer disabled:cursor-default ${
                      active ? 'bg-gold-400 text-black' : 'text-white/65 hover:text-white disabled:opacity-40'
                    }`}
                  >
                    {dm.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wild Rift Quick Capture Bar */}
          {battle.isWildEncounter && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-violet-950/70 border border-violet-400/50 text-xs">
              <span className="text-violet-100 font-semibold">
                🌀 Wild Rift Encounter — Weaken {eSp.name} &amp; throw an Orb to capture!
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={busy || (inventory['aurel-orb'] ?? 0) <= 0}
                  onClick={() => handleThrowOrb('aurel-orb')}
                  className="px-2.5 py-1 rounded-lg bg-amber-400/25 hover:bg-amber-400/40 disabled:opacity-35 border border-amber-300/60 text-amber-100 text-[11px] font-bold cursor-pointer"
                >
                  🟡 Pokédollar Orb ×{inventory['aurel-orb'] ?? 0} (
                  {Math.round(calculateCaptureChance(eVice.currentHp, eVice.maxHp, 1.0, secretStats.luck) * 100)}%)
                </button>
                <button
                  disabled={busy || (inventory['sovereign-orb'] ?? 0) <= 0}
                  onClick={() => handleThrowOrb('sovereign-orb')}
                  className="px-2.5 py-1 rounded-lg bg-violet-400/25 hover:bg-violet-400/40 disabled:opacity-35 border border-violet-300/60 text-violet-100 text-[11px] font-bold cursor-pointer"
                >
                  🔮 Sovereign ×{inventory['sovereign-orb'] ?? 0} (
                  {Math.round(calculateCaptureChance(eVice.currentHp, eVice.maxHp, 1.85, secretStats.luck) * 100)}%)
                </button>
              </div>
            </div>
          )}

        {/* Action Deck */}
        <div className="glass-gold rounded-2xl p-3">
          {subMenu === 'moves' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {pSp.moves.map((mv) => {
                const canAfford = pEnergy >= mv.energyCost;
                const mult =
                  mv.power > 0 ? getCanonicalMoveMult(mv.element, eVice.speciesId) : 1;
                const effBadge = mv.power > 0 ? getEffectivenessLabel(mult) : null;
                const mvEl = ELEMENT_META[mv.element];
                const isUlt = mv.category === 'ultimate';
                return (
                  <button
                    key={mv.id}
                    disabled={busy || !canAfford || Boolean(outcome)}
                    onClick={() => handleUseMove(mv)}
                    className={`rounded-xl p-3 text-left border transition-all cursor-pointer relative overflow-hidden ${
                      isUlt && canAfford
                        ? 'bg-gradient-to-br from-gold-400/25 via-amber-500/15 to-black/60 border-gold-300 shadow-[0_0_20px_rgba(244,207,106,0.22)] hover:scale-[1.015]'
                        : canAfford
                          ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 hover:border-gold-300/60'
                          : 'bg-black/40 border-white/8 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: mvEl.bg, color: mvEl.color }}
                      >
                        {isUlt ? '★ ULTIMATE' : mv.category}
                      </span>
                      <span className="font-mono-num text-[10px] font-bold text-cyan-200">
                        {mv.energyCost > 0 ? `-${mv.energyCost} EN` : `+${mv.energyGain ?? 0} EN`}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display font-bold text-sm text-white leading-tight">
                      {mv.name}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[10px]">
                      <span className="text-white/55 font-mono-num">
                        {mv.power > 0 ? `PWR ${mv.power}` : mv.healRatio ? `HEAL ${Math.round(mv.healRatio * 100)}%` : 'BUFF'}
                      </span>
                      {mv.power > 0 && effBadge && (
                        <span
                          className="font-bold flex items-center gap-0.5"
                          style={{ color: effBadge.color }}
                        >
                          {mult >= 1.2 ? <Zap className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                          {mult === 0 ? '0× IMMUNE' : `${mult}×`}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {subMenu === 'bag' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {usableItems.map((it) => {
                const qty = inventory[it.id] ?? 0;
                return (
                  <button
                    key={it.id}
                    disabled={busy || qty <= 0}
                    onClick={() => handleUseBagItem(it.id)}
                    className="p-3 rounded-xl bg-white/[0.06] hover:bg-emerald-500/15 disabled:opacity-40 border border-white/15 text-left flex items-center gap-3 transition cursor-pointer"
                  >
                    <span className="text-2xl">{it.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{it.name}</p>
                      <p className="text-[11px] text-white/60 truncate">{it.description}</p>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-gold-200">×{qty}</span>
                  </button>
                );
              })}
            </div>
          )}

          {subMenu === 'switch' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {pSquad.map((v, i) => {
                const sp = VICE_SPECIES[v.speciesId];
                const isCur = i === pIdx;
                return (
                  <button
                    key={v.uid}
                    disabled={busy || isCur || v.currentHp <= 0}
                    onClick={() => handleSwitchVice(i)}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition cursor-pointer ${
                      isCur
                        ? 'bg-gold-400/15 border-gold-300'
                        : v.currentHp > 0
                          ? 'bg-white/[0.06] hover:border-cyan-300/60 border-white/15'
                          : 'bg-black/40 border-white/5 opacity-40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                      <VicePortrait speciesId={v.speciesId} className="w-full h-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">{sp.name}</p>
                      <p className="text-[10px] font-mono-num text-white/65">
                        Lv.{v.level} · {v.currentHp}/{v.maxHp}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* VICTORY / DEFEAT OVERLAY */}
      {outcome && (
        <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="glass-gold rounded-3xl max-w-md w-full p-7 text-center">
            <div
              className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 border ${
                outcome === 'win'
                  ? 'bg-gold-400/20 border-gold-300 shadow-[0_0_40px_rgba(244,207,106,0.35)]'
                  : 'bg-rose-500/20 border-rose-400/50'
              }`}
            >
              {outcome === 'win' ? (
                <Crown className="w-8 h-8 text-gold-300" />
              ) : (
                <Sparkles className="w-8 h-8 text-rose-300" />
              )}
            </div>

            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-300 font-semibold">
              {battle.title}
            </p>
            <h3 className="mt-1 font-display text-4xl font-extrabold text-gold-gradient">
              {capturedTarget ? 'CAPTURED!' : outcome === 'win' ? 'VICTORY' : 'DEFEATED'}
            </h3>

            {capturedTarget && (
              <p className="mt-2 inline-block px-3 py-1 rounded-full bg-violet-500/25 border border-violet-300/60 text-violet-100 text-xs font-bold">
                🌀 {VICE_SPECIES[capturedTarget.speciesId].name} (Lv.{capturedTarget.level}) recruited to your Squad / Storage Vault!
              </p>
            )}

            <p className="mt-3 text-sm text-amber-50/85 italic">
              “{outcome === 'win' ? battle.onWinQuote : battle.onLoseQuote}”
            </p>
            <p className="text-xs text-white/50 mt-1">— {battle.opponentName}</p>

            {outcome === 'win' ? (
              <div className="mt-5 grid grid-cols-2 gap-3 font-mono-num">
                <div className="p-3 rounded-xl bg-black/50 border border-gold-300/35">
                  <p className="text-[10px] text-gold-300 uppercase">Prize Purse</p>
                  <p className="text-xl font-bold text-gold-100 mt-0.5">
                    +₽{battle.rewardAurels.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/50 border border-cyan-300/35">
                  <p className="text-[10px] text-cyan-300 uppercase">Squad XP</p>
                  <p className="text-xl font-bold text-white mt-0.5">
                    +{battle.rewardXp.toLocaleString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-white/65 bg-black/40 border border-white/10 rounded-xl p-3">
                Lord Context (L) will revive your Vice squad to full HP at the Golden Sun Fountain.
              </p>
            )}

            <button
              onClick={() => {
                soundEngine.playClick();
                onComplete({
                  won: outcome === 'win',
                  updatedSquad: pSquad,
                  activeIndex: pIdx,
                  rewardAurels: outcome === 'win' ? battle.rewardAurels : 0,
                  rewardXp: outcome === 'win' ? battle.rewardXp : 0,
                  capturedVice: capturedTarget ?? undefined,
                });
              }}
              className="mt-6 w-full btn-gold py-3.5 rounded-xl text-sm cursor-pointer"
            >
              Return to City of Gold
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
