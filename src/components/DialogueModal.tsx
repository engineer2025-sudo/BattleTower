import { useState } from 'react';
import { Award, Dices, Flag, Heart, Radio, Shirt, ShoppingBag, Sparkles, Swords, X } from 'lucide-react';
import { NPCS } from '../data/npcs';
import { computeEleganceScore } from '../data/wardrobe';
import { soundEngine } from '../audio/soundEngine';
import type { ActiveModal, GameSaveState, NpcId } from '../types/game';

interface Props {
  npcId: NpcId;
  save: GameSaveState;
  onClose: () => void;
  onStartNpcBattle: (npcId: NpcId) => void;
  onOpenShortcut: (modal: ActiveModal) => void;
  onOpenRace: () => void;
  onClaimFabianGift: () => void;
  onCycleRadio: () => void;
  onHealSquad: () => void;
  onStartAnikaChase?: () => void;
  onTriggerOwnerEncounter?: () => void;
}

export function DialogueModal({
  npcId,
  save,
  onClose,
  onStartNpcBattle,
  onOpenShortcut,
  onOpenRace,
  onClaimFabianGift,
  onCycleRadio,
  onHealSquad,
  onStartAnikaChase,
  onTriggerOwnerEncounter,
}: Props) {
  const npc = NPCS[npcId];
  const [tipIndex, setTipIndex] = useState<number | null>(null);
  const [quipIndex, setQuipIndex] = useState<number | null>(null);
  const elegance = computeEleganceScore(save.outfit);

  const fabianCanReward = npcId === 'fabian' && elegance >= 55 && !save.quests.impressedFabian;
  const fabianAlreadyRewarded = npcId === 'fabian' && save.quests.impressedFabian;

  let speechText = npc.greeting;
  if (quipIndex !== null && npc.funnyQuips?.[quipIndex]) {
    speechText = npc.funnyQuips[quipIndex];
  } else if (tipIndex !== null && npc.tips[tipIndex]) {
    speechText = npc.tips[tipIndex];
  } else if (npcId === 'fabian') {
    if (fabianCanReward) {
      speechText = `By Jove, ${save.username}! An Elegance Rating of ${elegance}%! Radiance truly outdid herself at La Boutique. Please accept this absurd duffel bag of ₽3,500,000 Pokédollars ($350 USD)!`;
    } else if (fabianAlreadyRewarded) {
      speechText = `Always a pleasure, ${save.username}. Your style remains the talk of the promenade (${elegance}% Elegance). Care for another refined duel between our Fakémon?`;
    } else {
      speechText = `Good evening, ${save.username}! ${npc.greeting} (Reach 55% Elegance at Radiance's La Boutique for a ₽3,500,000 Pokédollar gift — currently ${elegance}%!)`;
    }
  } else if (npcId === 'carr' && save.quests.beatCarr) {
    speechText = `Yo ${save.username}! Still recovering from you gap-camming my V12. Grab a matte-gold coupe anytime, hit my 12-gate race strip, or outrun Anika at 220 MPH!`;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div className="glass-gold rounded-3xl w-full max-w-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-2xl">
        {/* Character Portrait Side */}
        <div className="md:col-span-5 relative min-h-[240px] md:min-h-[410px] bg-[#120e1a] overflow-hidden">
          {npc.portrait ? (
            <img
              src={npc.portrait}
              alt={npc.name}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
          ) : (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
              style={{
                background: `radial-gradient(circle at 50% 35%, ${npc.accentColor}44, #0f0c18 78%)`,
              }}
            >
              <div
                className="w-24 h-24 rounded-full border-2 flex items-center justify-center font-display text-3xl font-bold shadow-2xl"
                style={{ borderColor: npc.accentColor, color: npc.accentColor }}
              >
                {npc.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="mt-3 text-xs uppercase tracking-[0.25em] text-white/60">{npc.district}</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0912] via-transparent to-black/20" />
          <div className="absolute bottom-4 left-4 right-4">
            <span
              className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.22em] bg-black/75 border border-white/15"
              style={{ color: npc.accentColor }}
            >
              {npc.district}
            </span>
            <h3 className="mt-1 font-display text-2xl font-bold text-white leading-tight drop-shadow">
              {npc.name}
            </h3>
            <p className="text-xs text-gold-200/85">{npc.role}</p>
          </div>
        </div>

        {/* Speech & Actions Side */}
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.28em] text-gold-300 font-semibold">
                {tipIndex !== null ? 'City Intel' : 'Direct Encounter'}
              </span>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                }}
                className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-white/75 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <blockquote className="mt-4 text-sm sm:text-base text-amber-50/92 leading-relaxed bg-black/35 border border-gold-300/20 rounded-2xl p-4 sm:p-5">
              “{speechText}”
            </blockquote>

            {/* Fabian's Live Elegance Meter */}
            {npcId === 'fabian' && (
              <div className="mt-4 rounded-xl bg-white/[0.04] border border-gold-300/25 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-gold-200 font-medium">Your La Boutique Elegance</span>
                  <span className="font-mono-num font-bold text-gold-100">{elegance}% / 55% VIP</span>
                </div>
                <div className="h-2 rounded-full bg-black/60 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-gold-300 to-amber-400 transition-all"
                    style={{ width: `${elegance}%` }}
                  />
                </div>
              </div>
            )}

            {/* Dynamic Tip Switcher */}
            {npc.tips.length > 0 && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setTipIndex((prev) => (prev === null ? 0 : (prev + 1) % npc.tips.length));
                }}
                className="mt-4 text-xs text-gold-300/90 hover:text-gold-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {tipIndex === null ? 'Ask for a City of Gold tip' : 'Next tip'}
              </button>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-6 flex flex-col gap-2.5">
            {fabianCanReward && (
              <button
                onClick={() => {
                  soundEngine.playJackpot();
                  onClaimFabianGift();
                }}
                className="btn-gold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
              >
                <Award className="w-4 h-4" />
                Accept Fabian&apos;s Patronage (+₽750 Pokédollars)
              </button>
            )}

            {npc.canBattle && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onStartNpcBattle(npc.id);
                }}
                className="btn-gold py-3.5 px-4 rounded-xl flex items-center justify-between text-xs sm:text-sm cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Swords className="w-4 h-4" />
                  Challenge {npc.name} to a Vice Battle
                </span>
                <span className="font-mono-num text-[11px] bg-black/25 px-2 py-0.5 rounded-md">
                  +₽{npc.rewardAurels}
                </span>
              </button>
            )}

            {npc.actionShortcut === 'race' && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onOpenRace();
                }}
                className="px-4 py-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/32 border border-cyan-400/55 text-cyan-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Flag className="w-4 h-4 text-cyan-300" />
                Enter Carr&apos;s 12-Checkpoint Street Race (Up to ₽2,688)
              </button>
            )}

            {npc.actionShortcut === 'boutique' && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onOpenShortcut('boutique');
                }}
                className="btn-gold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
              >
                <Shirt className="w-4 h-4" />
                Enter La Boutique Salon
              </button>
            )}

            {npc.actionShortcut === 'casino' && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onOpenShortcut('casino');
                }}
                className="px-4 py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                Step Onto the Casino Floor
              </button>
            )}

            {npc.actionShortcut === 'mart' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenShortcut('mart');
                  }}
                  className="btn-gold py-3 px-3 rounded-xl flex items-center justify-center gap-2 text-xs cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Open Mart
                </button>
                <button
                  onClick={() => {
                    soundEngine.playHeal();
                    onHealSquad();
                  }}
                  className="px-3 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Heart className="w-4 h-4" />
                  Heal Squad (Free)
                </button>
              </div>
            )}

            {npc.actionShortcut === 'tower' && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onOpenShortcut('tower');
                }}
                className="px-4 py-3 rounded-xl bg-gold-400/15 hover:bg-gold-400/25 border border-gold-300/45 text-gold-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-gold-300" />
                Open Battle Tower Elevator (10 Floors)
              </button>
            )}

            {npc.actionShortcut === 'anika_chase' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onStartAnikaChase?.();
                  }}
                  className="px-4 py-3 rounded-xl bg-pink-500/30 hover:bg-pink-500/45 border border-pink-300/70 text-pink-50 font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  🏃 Say &ldquo;I&apos;m NOT Akshaj!&rdquo; (Start Chase!)
                </button>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenShortcut('anika_series');
                  }}
                  className="px-4 py-3 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/50 text-amber-100 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  🎬 Open The Anika Series [K]
                </button>
              </div>
            )}

            {npc.actionShortcut === 'owner_greet' && (
              <button
                onClick={() => {
                  onClose();
                  onTriggerOwnerEncounter?.();
                }}
                className="btn-gold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
              >
                👑 Play THE OWNER&apos;s Recording (Then Vanish)
              </button>
            )}

            {npc.funnyQuips && npc.funnyQuips.length > 0 && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setTipIndex(null);
                  setQuipIndex((cur) =>
                    cur === null ? 0 : (cur + 1) % npc.funnyQuips!.length
                  );
                }}
                className="px-4 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-amber-100 text-xs font-semibold cursor-pointer"
              >
                😂 Hear Funny Dialogue Line ({quipIndex === null ? 1 : ((quipIndex + 1) % npc.funnyQuips.length) + 1}/{npc.funnyQuips.length})
              </button>
            )}

            {npc.actionShortcut === 'radio' && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onCycleRadio();
                }}
                className="btn-gold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
              >
                <Radio className="w-4 h-4" />
                Switch City Radio Station ({save.radio.toUpperCase()})
              </button>
            )}

            {npcId === 'fabian' && !fabianCanReward && (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onOpenShortcut('boutique');
                }}
                className="px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-gold-300/30 text-gold-100 font-medium text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Shirt className="w-4 h-4 text-gold-300" />
                Browse La Boutique Next Door
              </button>
            )}

            <button
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="py-2 text-xs uppercase tracking-[0.2em] text-white/50 hover:text-white/85 transition cursor-pointer"
            >
              Farewell
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
