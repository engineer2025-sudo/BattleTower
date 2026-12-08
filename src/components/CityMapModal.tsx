import { MapPin, Navigation, X } from 'lucide-react';
import { MAP_POIS } from '../data/world';
import { NPC_LIST } from '../data/npcs';
import { RACE_CHECKPOINTS } from '../data/raceCircuit';
import { STUNT_RAMPS, WILD_RIFTS, WORLD_STASHES } from '../data/openWorldExtras';
import { soundEngine } from '../audio/soundEngine';
import type { ActiveModal, NpcId, PlayerTelemetry } from '../types/game';

interface Props {
  telemetry: PlayerTelemetry;
  collectedStashes?: string[];
  onClose: () => void;
  onFastTravel: (x: number, z: number, label: string) => void;
  onOpenModal: (m: ActiveModal) => void;
  onTalkToNpc: (npcId: NpcId) => void;
}

export function CityMapModal({ telemetry, collectedStashes = [], onClose, onFastTravel, onOpenModal, onTalkToNpc }: Props) {
  // Normalize world [-66..66] x [-64..58] into percentages
  const toPct = (x: number, z: number) => ({
    left: `${((x + 68) / 136) * 100}%`,
    top: `${((z + 66) / 128) * 100}%`,
  });

  const playerP = toPct(telemetry.x, telemetry.z);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/78 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col">
        <header className="px-6 py-4 border-b border-gold-300/25 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300 font-semibold">
              Interactive GPS · 1-Click Fast Travel
            </p>
            <h2 className="font-display text-2xl font-bold text-gold-gradient leading-none mt-0.5">
              THE CITY OF GOLD
            </h2>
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
        </header>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Stylized Vector Map */}
          <div className="lg:col-span-7 relative aspect-[1.06/1] rounded-2xl overflow-hidden border border-gold-300/40 bg-gradient-to-b from-[#131120] via-[#1a1628] to-[#0c273b]">
            {/* Subtle gold grid */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(244,207,106,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,207,106,0.22) 1px, transparent 1px)',
                backgroundSize: '12.5% 12.5%',
              }}
            />

            {/* Main Boulevard Roads */}
            <div className="absolute left-[44%] w-[12%] top-[18%] bottom-[14%] bg-[#222030] border-x border-gold-300/25" />
            <div className="absolute top-[63%] h-[11%] left-[6%] right-[6%] bg-[#222030] border-y border-gold-300/25" />
            {/* Ocean bottom strip */}
            <div className="absolute inset-x-0 bottom-0 h-[12%] bg-gradient-to-t from-sky-900/80 to-cyan-700/25 flex items-center justify-center text-[10px] uppercase tracking-[0.4em] text-cyan-200/70">
              Sunset Marina Ocean
            </div>

            {/* Carr's 12-Checkpoint Street Race Circuit Markers */}
            {RACE_CHECKPOINTS.map((cp) => {
              const p = toPct(cp.x, cp.z);
              return (
                <div
                  key={`rc-${cp.index}`}
                  style={{ left: p.left, top: p.top }}
                  title={`Gate ${cp.index + 1}: ${cp.label}`}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cyan-300/80 border border-black shadow-[0_0_8px_#38e8ff]"
                />
              );
            })}

            {/* Landmark Pins */}
            {MAP_POIS.map((poi) => {
              const p = toPct(poi.x, poi.z);
              return (
                <button
                  key={poi.id}
                  onClick={() => {
                    soundEngine.playClick();
                    onFastTravel(poi.spawnX, poi.spawnZ, poi.label);
                  }}
                  style={{ left: p.left, top: p.top }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer z-10"
                  title={`Teleport to ${poi.label}`}
                >
                  <span
                    className="w-6 h-6 rounded-full border-2 border-black flex items-center justify-center shadow-lg group-hover:scale-125 transition"
                    style={{ backgroundColor: poi.color, boxShadow: `0 0 18px ${poi.color}` }}
                  >
                    <MapPin className="w-3 h-3 text-black" />
                  </span>
                  <span className="mt-1 px-2 py-0.5 rounded-md bg-black/85 border border-white/15 text-[9px] font-bold tracking-wider uppercase text-white whitespace-nowrap group-hover:text-gold-200">
                    {poi.shortLabel}
                  </span>
                </button>
              );
            })}

            {/* Wild Vice / Fakémon Dimensional Rifts (6) */}
            {WILD_RIFTS.map((rift) => {
              const p = toPct(rift.x, rift.z);
              return (
                <button
                  key={rift.id}
                  onClick={() => {
                    soundEngine.playClick();
                    onFastTravel(rift.x, rift.z + 3, rift.name);
                  }}
                  style={{ left: p.left, top: p.top, borderColor: rift.color }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-violet-950/90 border-2 animate-pulse hover:scale-150 transition cursor-pointer z-10"
                  title={`Warp to ${rift.name} (Lv.${rift.levelMin}–${rift.levelMax} Wild Capture Rift)`}
                />
              );
            })}

            {/* Neon Stunt Jump Ramps (4) */}
            {STUNT_RAMPS.map((ramp) => {
              const p = toPct(ramp.x, ramp.z);
              return (
                <button
                  key={ramp.id}
                  onClick={() => {
                    soundEngine.playClick();
                    onFastTravel(ramp.x, ramp.z - 6, ramp.name);
                  }}
                  style={{ left: p.left, top: p.top, backgroundColor: ramp.color }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-sm rotate-45 border border-black hover:scale-150 transition cursor-pointer z-10"
                  title={`Stunt Ramp: ${ramp.name}`}
                />
              );
            })}

            {/* Remaining Golden Pokédollar Vault Stashes */}
            {WORLD_STASHES.filter((s) => !collectedStashes.includes(s.id)).map((s) => {
              const p = toPct(s.x, s.z);
              return (
                <span
                  key={s.id}
                  style={{ left: p.left, top: p.top }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#ffd86b] pointer-events-none z-10"
                  title={`Golden Vault Stash: ${s.name} (+₽${s.rewardAurels})`}
                />
              );
            })}

            {/* NPC Small Dots */}
            {NPC_LIST.map((npc) => {
              const p = toPct(npc.position[0], npc.position[2]);
              return (
                <button
                  key={npc.id}
                  onClick={() => {
                    soundEngine.playClick();
                    onFastTravel(npc.position[0], npc.position[2] + 3, npc.name);
                  }}
                  style={{ left: p.left, top: p.top, borderColor: npc.accentColor }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 hover:scale-150 transition cursor-pointer z-10"
                  title={`Warp to ${npc.name}`}
                />
              );
            })}

            {/* Live Player Position */}
            <div
              style={{ left: playerP.left, top: playerP.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
            >
              <div className="w-5 h-5 rounded-full bg-gold-200/35 animate-ping absolute inset-0" />
              <div className="w-5 h-5 rounded-full bg-gold-200 border-2 border-black shadow-[0_0_16px_#ffd86b] flex items-center justify-center">
                <Navigation className="w-2.5 h-2.5 text-black fill-current" />
              </div>
            </div>
          </div>

          {/* Right Directory List */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold-300 font-semibold mb-2">
                Key Landmarks
              </h3>
              <div className="space-y-2">
                {MAP_POIS.map((poi) => (
                  <div
                    key={poi.id}
                    className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: poi.color }} />
                        {poi.label}
                      </p>
                      <p className="text-[11px] text-white/55 truncate mt-0.5">{poi.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          soundEngine.playClick();
                          onFastTravel(poi.spawnX, poi.spawnZ, poi.label);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold uppercase text-white cursor-pointer"
                      >
                        Warp
                      </button>
                      {poi.modal && (
                        <button
                          onClick={() => {
                            soundEngine.playClick();
                            onOpenModal(poi.modal!);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-gold-400/25 hover:bg-gold-400/40 border border-gold-300/40 text-[10px] font-bold uppercase text-gold-100 cursor-pointer"
                        >
                          Enter
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.24em] text-gold-300 font-semibold mb-2">
                Characters in the City
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {NPC_LIST.map((npc) => (
                  <button
                    key={npc.id}
                    onClick={() => {
                      soundEngine.playClick();
                      onTalkToNpc(npc.id);
                    }}
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-gold-400/15 border border-white/10 hover:border-gold-300/45 flex items-center gap-2 text-left transition cursor-pointer"
                  >
                    {npc.portrait ? (
                      <img
                        src={npc.portrait}
                        alt={npc.name}
                        className="w-8 h-8 rounded-lg object-cover object-top shrink-0"
                      />
                    ) : (
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-xs shrink-0 bg-black/50 border"
                        style={{ borderColor: npc.accentColor, color: npc.accentColor }}
                      >
                        {npc.name.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{npc.name}</p>
                      <p className="text-[9px] text-white/50 truncate">{npc.district}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
