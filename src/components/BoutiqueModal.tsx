import { useState } from 'react';
import { Check, Crown, Lock, Palette, Shirt, Sparkles, X } from 'lucide-react';
import {
  HAIR_COLORS,
  SKIN_TONES,
  WARDROBE_ITEMS,
  computeEleganceScore,
} from '../data/wardrobe';
import { OutfitTurntable } from './OutfitTurntable';
import { soundEngine } from '../audio/soundEngine';
import type { ClothingItem, ClothingSlot, GameSaveState, PlayerOutfit } from '../types/game';

interface Props {
  save: GameSaveState;
  onClose: () => void;
  onBuyAndEquip: (item: ClothingItem) => void;
  onUpdateAppearance: (patch: Partial<PlayerOutfit>) => void;
}

type TabKey = 'jacket' | 'trousers' | 'headwear' | 'accessory' | 'appearance';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'jacket', label: 'Suits & T-Shirts' },
  { key: 'trousers', label: 'Trousers' },
  { key: 'headwear', label: 'Headwear & Shades' },
  { key: 'accessory', label: 'Auras & Accents' },
  { key: 'appearance', label: 'Tone & Hair' },
];

export function BoutiqueModal({ save, onClose, onBuyAndEquip, onUpdateAppearance }: Props) {
  const [tab, setTab] = useState<TabKey>('jacket');
  const [hoverItem, setHoverItem] = useState<ClothingItem | null>(null);

  const previewOutfit: PlayerOutfit = hoverItem && hoverItem.slot !== 'skin'
    ? { ...save.outfit, [hoverItem.slot]: hoverItem.id }
    : save.outfit;

  const elegance = computeEleganceScore(previewOutfit);
  const ownedSet = new Set(save.ownedClothing);

  const itemsForTab = WARDROBE_ITEMS.filter((i) => i.slot === (tab as ClothingSlot));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Parisian Boutique Header */}
        <header className="px-6 py-4 border-b border-gold-300/25 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#171326] via-[#211924] to-[#171326]">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/portrait-camille.jpg"
              alt="Madame Camille"
              className="w-11 h-11 rounded-full object-cover object-top border-2 border-gold-300/75"
            />
            <div>
              <p className="text-[10px] uppercase tracking-[0.34em] text-gold-300 font-semibold">
                Haute Couture · Paris · City of Gold
              </p>
              <h2 className="font-display text-2xl font-bold text-gold-gradient leading-none mt-0.5">
                LA BOUTIQUE
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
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

        {/* Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Live 3D Rotating Dressing Room Studio */}
          <div className="lg:col-span-4 p-5 border-b lg:border-b-0 lg:border-r border-gold-300/20 flex flex-col justify-between bg-gradient-to-b from-[#1e1726]/80 to-[#0e0b14]">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.2em] text-gold-200/80 font-semibold flex items-center gap-1.5">
                <Shirt className="w-3.5 h-3.5 text-gold-300" />
                3D Fitting Room
              </span>
              <span className="text-[10px] text-white/50">Drag to Spin</span>
            </div>

            <div className="my-2 h-60 sm:h-72 lg:h-[340px] rounded-2xl border border-gold-300/25 bg-[radial-gradient(circle_at_50%_30%,rgba(244,207,106,0.16),rgba(12,9,18,0.88)_74%)] overflow-hidden relative">
              <OutfitTurntable outfit={previewOutfit} className="w-full h-full" />
              {hoverItem && (
                <div className="absolute bottom-2 inset-x-2 text-center bg-black/75 border border-gold-300/40 rounded-lg py-1 px-2 text-[11px] text-gold-100 pointer-events-none">
                  Previewing: <strong>{hoverItem.name}</strong>
                </div>
              )}
            </div>

            {/* Elegance Score Meter (Tied to Gentleman Fabian's Quest!) */}
            <div className="rounded-2xl bg-black/45 border border-gold-300/25 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-gold-200 font-semibold">
                  <Crown className="w-3.5 h-3.5 text-gold-300" />
                  Elegance Rating
                </span>
                <span className="font-mono-num font-bold text-gold-100">{elegance}%</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white/10 overflow-hidden relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-gold-300 to-yellow-100 transition-all duration-300"
                  style={{ width: `${elegance}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-sky-300"
                  style={{ left: '55%' }}
                  title="Gentleman Fabian VIP Threshold (55%)"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-white/55">
                {elegance >= 55
                  ? 'Gentleman Fabian approves! Speak with him outside for your patronage reward.'
                  : 'Reach 55% Elegance to impress Gentleman Fabian (+₵750 bonus).'}
              </p>
            </div>
          </div>

          {/* Right: Catalog */}
          <div className="lg:col-span-8 p-5 flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 shrink-0">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => {
                    soundEngine.playClick();
                    setTab(t.key);
                    setHoverItem(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase whitespace-nowrap border transition cursor-pointer ${
                    tab === t.key
                      ? 'bg-gold-400/20 border-gold-300 text-gold-100'
                      : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Grid */}
            <div className="mt-3 flex-1 overflow-y-auto pr-1">
              {tab === 'appearance' ? (
                <div className="space-y-6 p-2">
                  <div>
                    <h3 className="text-xs uppercase tracking-[0.22em] text-gold-300 font-semibold flex items-center gap-2 mb-3">
                      <Palette className="w-4 h-4" /> Complexion Tone
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {SKIN_TONES.map((st) => {
                        const active = save.outfit.skinTone === st.color;
                        return (
                          <button
                            key={st.label}
                            onClick={() => {
                              soundEngine.playClick();
                              onUpdateAppearance({ skinTone: st.color });
                            }}
                            className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition cursor-pointer ${
                              active
                                ? 'border-gold-300 bg-gold-400/15'
                                : 'border-white/10 bg-white/5 hover:border-white/30'
                            }`}
                          >
                            <span
                              className="w-9 h-9 rounded-full border border-white/30 shadow"
                              style={{ backgroundColor: st.color }}
                            />
                            <span className="text-[11px] text-white/80">{st.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs uppercase tracking-[0.22em] text-gold-300 font-semibold flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4" /> Hair Finish
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {HAIR_COLORS.map((hc) => {
                        const active = save.outfit.hairColor === hc.color;
                        return (
                          <button
                            key={hc.label}
                            onClick={() => {
                              soundEngine.playClick();
                              onUpdateAppearance({ hairColor: hc.color });
                            }}
                            className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition cursor-pointer ${
                              active
                                ? 'border-gold-300 bg-gold-400/15'
                                : 'border-white/10 bg-white/5 hover:border-white/30'
                            }`}
                          >
                            <span
                              className="w-9 h-9 rounded-full border border-white/30 shadow"
                              style={{ backgroundColor: hc.color }}
                            />
                            <span className="text-[11px] text-white/80">{hc.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
                  {itemsForTab.map((item) => {
                    const owned = ownedSet.has(item.id) || item.price === 0;
                    const equipped =
                      item.slot !== 'skin' && save.outfit[item.slot] === item.id;
                    const canAfford = save.aurels >= item.price;

                    return (
                      <div
                        key={item.id}
                        onMouseEnter={() => setHoverItem(item)}
                        onMouseLeave={() => setHoverItem(null)}
                        className={`rounded-2xl p-4 border flex flex-col justify-between transition ${
                          equipped
                            ? 'bg-gold-400/12 border-gold-300 shadow-[0_0_24px_rgba(244,207,106,0.16)]'
                            : 'bg-white/[0.04] border-white/12 hover:border-gold-300/50'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              {/* Swatch */}
                              <div
                                className="w-10 h-10 rounded-xl border-2 shrink-0 shadow-inner"
                                style={{
                                  background: `linear-gradient(135deg, ${item.primaryColor} 58%, ${item.secondaryColor} 100%)`,
                                  borderColor: item.trimColor,
                                }}
                              />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="font-semibold text-sm text-white leading-tight">
                                    {item.name}
                                  </h4>
                                  {item.badge && (
                                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-gold-400/25 text-gold-200 border border-gold-300/40">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] uppercase tracking-widest text-gold-300/80 mt-0.5">
                                  {item.styleTag} · Elegance +{item.elegance}
                                </p>
                              </div>
                            </div>
                          </div>
                          <p className="mt-2.5 text-xs text-white/65 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <span className="font-mono-num text-xs font-bold text-gold-200">
                            {owned ? 'OWNED' : `₵ ${item.price.toLocaleString()}`}
                          </span>
                          <button
                            disabled={equipped || (!owned && !canAfford)}
                            onClick={() => {
                              if (owned) soundEngine.playClick();
                              else soundEngine.playCash();
                              onBuyAndEquip(item);
                            }}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer ${
                              equipped
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-default'
                                : owned
                                  ? 'bg-white/12 hover:bg-gold-400/25 text-white border border-white/20'
                                  : canAfford
                                    ? 'btn-gold'
                                    : 'bg-white/5 text-white/35 border border-white/10 cursor-not-allowed'
                            }`}
                          >
                            {equipped ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> Worn
                              </>
                            ) : owned ? (
                              'Equip'
                            ) : canAfford ? (
                              'Buy & Wear'
                            ) : (
                              <>
                                <Lock className="w-3 h-3" /> Need ₵
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
