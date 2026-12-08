import { useState } from 'react';
import { Check, Heart, ShoppingBag, Sparkles, X } from 'lucide-react';
import { SHOP_ITEMS } from '../data/items';
import { ALL_VICE_LIST, ELEMENT_META } from '../data/vices';
import { VicePortrait } from './VicePortrait';
import { soundEngine } from '../audio/soundEngine';
import type { GameSaveState, ShopItem, ViceId } from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onBuyItem: (item: ShopItem) => void;
  onAdoptVice: (speciesId: ViceId, price: number) => void;
  onHealSquad: () => void;
}

export function MartModal({ save, onClose, onBuyItem, onAdoptVice, onHealSquad }: Props) {
  const [tab, setTab] = useState<'supplies' | 'adopt'>('supplies');
  const ownedIds = new Set(save.squad.map((v) => v.speciesId));
  const avgLevel = Math.max(
    1,
    Math.round(save.squad.reduce((acc, v) => acc + v.level, 0) / Math.max(1, save.squad.length))
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <header className="px-6 py-4 border-b border-emerald-400/25 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#0b1f1a] via-[#122622] to-[#0b1f1a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-emerald-300 font-semibold">
                Curated by Dr. Maris
              </p>
              <h2 className="font-display text-2xl font-bold text-white leading-none mt-0.5">
                AURUM VICE MART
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
              <Heart className="w-3.5 h-3.5" /> Free Squad Heal
            </button>
            <div className="px-3.5 py-1.5 rounded-xl bg-black/55 border border-gold-300/40 font-mono-num text-sm font-bold text-gold-100">
              ₵ {save.aurels.toLocaleString()}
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

        <div className="p-5 flex-1 overflow-y-auto">
          <div className="flex items-center gap-2 mb-5">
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
              Supplies, XP &amp; Evolution Stones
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
              Adopt New Vices ({save.squad.length}/6)
            </button>
          </div>

          {tab === 'supplies' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {SHOP_ITEMS.map((item) => {
                const ownedQty = save.inventory[item.id] ?? 0;
                const canAfford = save.aurels >= item.price;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl p-4 bg-white/[0.04] border border-white/12 hover:border-gold-300/45 flex flex-col justify-between transition"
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
                      <p className="mt-2 text-xs text-white/65 leading-relaxed">{item.description}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/8">
                      <span className="font-mono-num font-bold text-sm text-gold-200">
                        ₵ {item.price}
                      </span>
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
                Adopted Vices join your active squad immediately at your squad&apos;s average level (
                <span className="font-mono-num text-gold-300 font-bold">Lv. {avgLevel}</span>).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ALL_VICE_LIST.map((sp) => {
                  const alreadyOwned = ownedIds.has(sp.id);
                  const canAfford = save.aurels >= sp.adoptPrice && save.squad.length < 6;
                  const el = ELEMENT_META[sp.element];
                  return (
                    <div
                      key={sp.id}
                      className="rounded-2xl overflow-hidden bg-[#100d18] border border-white/12 flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-40 w-full relative overflow-hidden bg-black/50">
                          <VicePortrait speciesId={sp.id} className="w-full h-full" />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#100d18] via-transparent to-transparent" />
                          <span
                            className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider"
                            style={{ backgroundColor: el.bg, color: el.color }}
                          >
                            {el.label}
                          </span>
                          {!sp.isStarter && (
                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-gold-400 text-black">
                              MYTHIC
                            </span>
                          )}
                        </div>
                        <div className="px-4 pt-2">
                          <h4 className="font-display font-bold text-lg text-gold-100">{sp.name}</h4>
                          <p className="text-[11px] text-white/55">{sp.title}</p>
                          <p className="mt-1.5 text-xs text-white/70 line-clamp-2">{sp.lore}</p>
                        </div>
                      </div>

                      <div className="p-4 flex items-center justify-between">
                        <span className="font-mono-num font-bold text-sm text-gold-200">
                          {alreadyOwned ? 'IN SQUAD' : `₵ ${sp.adoptPrice.toLocaleString()}`}
                        </span>
                        <button
                          disabled={alreadyOwned || !canAfford}
                          onClick={() => {
                            soundEngine.playJackpot();
                            onAdoptVice(sp.id, sp.adoptPrice);
                          }}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer ${
                            alreadyOwned
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                              : 'btn-gold'
                          }`}
                        >
                          {alreadyOwned ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Partnered
                            </>
                          ) : (
                            'Adopt'
                          )}
                        </button>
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
