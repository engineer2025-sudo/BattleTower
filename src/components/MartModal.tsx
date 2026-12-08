import { useState } from 'react';
import { Check, Cpu, Heart, Sparkles, Swords, X } from 'lucide-react';
import { SHOP_ITEMS } from '../data/items';
import { ANCIENT_WEAPON_LIST, TOWER_WEAPON_LIST } from '../data/towerCanon';
import {
  ANCIENT_SWORD_POKEDOLLARS,
  ONE_TB_RAM_USD,
  POKEDOLLARS_PER_USD,
  formatPoke,
  formatUsdEquiv,
} from '../data/currency';
import { ALL_VICE_LIST, ELEMENT_META } from '../data/vices';
import { VicePortrait } from './VicePortrait';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState, ShopItem, ViceId, WeaponId } from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onBuyItem: (item: ShopItem) => void;
  onBuyWeapon?: (weaponId: WeaponId) => void;
  onEquipWeapon?: (weaponId: WeaponId) => void;
  onAdoptVice: (speciesId: ViceId, price: number) => void;
  onHealSquad: () => void;
}

export function MartModal({
  save,
  onClose,
  onBuyItem,
  onBuyWeapon,
  onEquipWeapon,
  onAdoptVice,
  onHealSquad,
}: Props) {
  const [tab, setTab] = useState<'ancient' | 'supplies' | 'adopt'>('ancient');
  const ownedIds = new Set([...save.squad, ...save.vault].map((v) => v.speciesId));
  const avgLevel = Math.max(
    1,
    Math.round(save.squad.reduce((acc, v) => acc + v.level, 0) / Math.max(1, save.squad.length))
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <header className="px-6 py-4 border-b border-emerald-400/25 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#0b1f1a] via-[#122622] to-[#0b1f1a]">
          <div className="flex items-center gap-3">
            <img
              src="/assets/portrait-lord-context.jpg"
              alt="Lord Context (L)"
              className="w-11 h-11 rounded-xl object-cover border border-emerald-400/60"
            />
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-emerald-300 font-semibold">
                Curated by Lord Context (L) · Footnotes Included
              </p>
              <h2 className="font-display text-2xl font-bold text-white leading-none mt-0.5">
                VICE MART &amp; ANCIENT ARMORY
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                soundEngine.playHeal();
                onHealSquad();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" /> Free Heal &amp; Cure
            </button>
            <div className="px-3.5 py-1 rounded-xl bg-black/55 border border-gold-300/40 text-right leading-tight">
              <div className="font-mono-num text-sm font-bold text-gold-100">
                {formatPoke(save.aurels)}
              </div>
              <div className="text-[10px] font-mono text-emerald-300/80">
                ≈ {formatUsdEquiv(save.aurels)}
              </div>
            </div>
            <button
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Weak Pokédollar Forex & 1 TB RAM Benchmark Ticker */}
        <div className="px-6 py-2 bg-amber-400/10 border-b border-amber-300/25 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-amber-100">
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-300" />
            <strong>FX RATE:</strong> $1.00 USD ={' '}
            <span className="text-amber-300 font-bold">
              ₽{POKEDOLLARS_PER_USD.toLocaleString()} Pokédollars
            </span>{' '}
            (ultra-weak!)
          </span>
          <span className="text-amber-200/90">
            <strong>Ancient Sword</strong> = 1 TB DDR5 RAM (
            <span className="text-emerald-300">${ONE_TB_RAM_USD.toLocaleString()} USD</span> ={' '}
            <span className="text-amber-300 font-bold">{formatPoke(ANCIENT_SWORD_POKEDOLLARS)}</span>)
          </span>
        </div>

        <div className="p-5 flex-1 overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <button
              onClick={() => {
                soundEngine.playClick();
                setTab('ancient');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition cursor-pointer flex items-center gap-1.5 ${
                tab === 'ancient'
                  ? 'bg-amber-400/20 border-amber-300 text-amber-100'
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" /> Ancient &amp; T.O.W.E.R. Weapons ({TOWER_WEAPON_LIST.length})
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                setTab('supplies');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition cursor-pointer ${
                tab === 'supplies'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
              }`}
            >
              Supplies, Patches &amp; Shards
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                setTab('adopt');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition cursor-pointer flex items-center gap-1.5 ${
                tab === 'adopt'
                  ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Adopt Fakémon (23 Real-Time)
            </button>
          </div>

          {tab === 'ancient' ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.22em] text-amber-300 mb-3">
                  ★ Ancient Relic Series (USD Benchmark vs. Weak Pokédollars)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {ANCIENT_WEAPON_LIST.map((w) => {
                    const owned = save.ownedWeapons.includes(w.id);
                    const equipped = save.equippedWeapon === w.id;
                    const canAfford = save.aurels >= w.price;
                    const isRamSword = w.id === 'ancient-sword';
                    return (
                      <div
                        key={w.id}
                        className={`rounded-2xl p-4 border flex flex-col justify-between transition ${
                          isRamSword
                            ? 'bg-gradient-to-br from-amber-500/18 via-black/55 to-yellow-400/10 border-amber-300/75 shadow-[0_0_28px_rgba(251,191,36,0.2)]'
                            : 'bg-amber-400/[0.06] border-amber-300/35'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/40">
                              {isRamSword ? '1 TB RAM BENCHMARK' : w.rangeTag}
                            </span>
                            {w.usdPrice && (
                              <span className="text-[10px] font-mono text-emerald-300 font-bold">
                                ${w.usdPrice.toLocaleString()} USD
                              </span>
                            )}
                          </div>
                          <h4 className="mt-2 font-display font-bold text-lg text-white">
                            {w.name}
                          </h4>
                          <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] font-mono">
                            <span className="text-rose-300">+{w.atkBonus} ATK</span>
                            {w.defBonus > 0 && <span className="text-sky-300">+{w.defBonus} DEF</span>}
                            {w.spdBonus !== 0 && (
                              <span className="text-emerald-300">
                                {w.spdBonus > 0 ? `+${w.spdBonus}` : w.spdBonus} SPD
                              </span>
                            )}
                            <span className="text-amber-200">
                              +{Math.round(w.critBonus * 100)}% CRIT
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-white/75 leading-relaxed">
                            {w.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <div className="leading-tight">
                            <div className="font-mono-num font-black text-sm text-amber-200">
                              {formatPoke(w.price)}
                            </div>
                            <div className="text-[9px] font-mono text-white/55">
                              {w.priceNote ?? `≈ ${formatUsdEquiv(w.price)}`}
                            </div>
                          </div>
                          {owned ? (
                            <button
                              onClick={() => onEquipWeapon?.(w.id)}
                              disabled={equipped}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                                equipped
                                  ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-400/50'
                                  : 'bg-white/15 hover:bg-white/25 text-white'
                              }`}
                            >
                              {equipped ? 'Equipped' : 'Equip'}
                            </button>
                          ) : (
                            <button
                              disabled={!canAfford || !onBuyWeapon}
                              onClick={() => onBuyWeapon?.(w.id)}
                              className="btn-gold px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
                            >
                              Buy
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.22em] text-white/60 mb-3">
                  Standard Battle T.O.W.E.R. Weapons
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {TOWER_WEAPON_LIST.filter((w) => !w.isAncientSeries && w.id !== 'ancient-shield').map(
                    (w) => {
                      const owned = save.ownedWeapons.includes(w.id);
                      const equipped = save.equippedWeapon === w.id;
                      const canAfford = save.aurels >= w.price;
                      return (
                        <div
                          key={w.id}
                          className="rounded-2xl p-3.5 bg-white/[0.04] border border-white/12 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between text-[10px] font-mono text-white/60">
                              <span>{w.category.toUpperCase()}</span>
                              <span>{w.rangeTag}</span>
                            </div>
                            <h4 className="font-semibold text-sm text-white mt-1">{w.name}</h4>
                            <div className="text-[10px] font-mono text-amber-200/85 mt-0.5">
                              +{w.atkBonus} ATK · +{w.defBonus} DEF · +{Math.round(w.critBonus * 100)}% CRIT
                            </div>
                            <p className="text-[11px] text-white/60 mt-1.5">{w.description}</p>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                            <div className="leading-tight">
                              <div className="font-mono-num text-xs font-bold text-gold-200">
                                {formatPoke(w.price)}
                              </div>
                              <div className="text-[9px] font-mono text-white/45">
                                ≈ {formatUsdEquiv(w.price)}
                              </div>
                            </div>
                            {owned ? (
                              <button
                                onClick={() => onEquipWeapon?.(w.id)}
                                disabled={equipped}
                                className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] text-white font-semibold cursor-pointer"
                              >
                                {equipped ? 'Equipped' : 'Equip'}
                              </button>
                            ) : (
                              <button
                                disabled={!canAfford || !onBuyWeapon}
                                onClick={() => onBuyWeapon?.(w.id)}
                                className="btn-gold px-3 py-1 rounded-lg text-[11px] cursor-pointer"
                              >
                                Buy
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          ) : tab === 'supplies' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {SHOP_ITEMS.map((item) => {
                const ownedQty = save.inventory[item.id] ?? 0;
                const canAfford = save.aurels >= item.price;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-4 border hover:border-gold-300/45 flex flex-col justify-between transition ${
                      item.id === 'anti-anika-patch'
                        ? 'bg-pink-500/12 border-pink-400/50'
                        : 'bg-white/[0.04] border-white/12'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{item.icon}</span>
                        <span className="font-mono-num text-[11px] px-2 py-0.5 rounded-full bg-black/50 text-white/75 border border-white/10">
                          Bag: {ownedQty}
                        </span>
                      </div>
                      <h4 className="mt-2 font-semibold text-base text-white">{item.name}</h4>
                      <span
                        className="inline-block text-[9px] font-bold uppercase tracking-[0.2em] mt-0.5"
                        style={{ color: item.color }}
                      >
                        {item.category}
                      </span>
                      <p className="mt-2 text-xs text-white/65 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/8">
                      <div className="leading-tight">
                        <div className="font-mono-num font-bold text-sm text-gold-200">
                          {formatPoke(item.price)}
                        </div>
                        <div className="text-[9px] font-mono text-white/45">
                          ≈ {formatUsdEquiv(item.price)}
                        </div>
                      </div>
                      <button
                        disabled={!canAfford}
                        onClick={() => {
                          soundEngine.playCash();
                          onBuyItem(item);
                        }}
                        className="btn-gold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
                      >
                        Buy ×1
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <p className="text-xs text-white/65 mb-4">
                All 23 canonical Real-Time Battle T.O.W.E.R. Fakémon — adopted companions join at{' '}
                <span className="font-mono-num text-gold-300 font-bold">Lv. {avgLevel}</span> (sent
                to your Storage Box if your 6-slot squad is full).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ALL_VICE_LIST.map((sp) => {
                  const alreadyOwned = ownedIds.has(sp.id);
                  const adoptPoke = Math.max(350_000, sp.adoptPrice * 1_000);
                  const canAfford = save.aurels >= adoptPoke;
                  const el = ELEMENT_META[sp.element];
                  return (
                    <div
                      key={sp.id}
                      className="rounded-2xl p-4 bg-white/[0.04] border border-white/12 flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <VicePortrait
                          speciesId={sp.id}
                          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/15"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-white truncate">{sp.name}</h4>
                          <span
                            className="inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-0.5"
                            style={{ color: el.color, background: el.bg }}
                          >
                            {sp.pokemonTypes ? sp.pokemonTypes.join(' / ') : el.label}
                          </span>
                          <p className="text-[11px] text-white/55 truncate mt-1">{sp.title}</p>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                        <div className="leading-tight">
                          <div className="font-mono-num font-bold text-xs text-gold-200">
                            {formatPoke(adoptPoke)}
                          </div>
                          <div className="text-[9px] font-mono text-white/45">
                            ≈ {formatUsdEquiv(adoptPoke)}
                          </div>
                        </div>
                        {alreadyOwned ? (
                          <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> In Dex
                          </span>
                        ) : (
                          <button
                            disabled={!canAfford}
                            onClick={() => {
                              soundEngine.playCash();
                              onAdoptVice(sp.id, adoptPoke);
                            }}
                            className="btn-gold px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
                          >
                            Adopt
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
