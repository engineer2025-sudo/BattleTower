import { useEffect, useRef, useState } from 'react';
import { Crown, Dices, RotateCw, Sparkles, Spade, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import type { CasinoGameTab, GameSaveState } from '../types/game';

interface Props {
  save: GameSaveState;
  initialTab?: CasinoGameTab;
  onClose: () => void;
  onDeltaAurels: (delta: number, isJackpot?: boolean) => void;
}

type CasinoGame = CasinoGameTab;

const CHIPS = [50_000, 250_000, 1_000_000, 2_500_000, 5_000_000];

// === SLOTS CONFIG ===
const SLOT_SYMBOLS = [
  { icon: '👑', label: 'OWNER', mult3: 15, weight: 2 },
  { icon: '💾', label: '1TB RAM', mult3: 10, weight: 3 },
  { icon: '🪑', label: 'TAYBEL', mult3: 7, weight: 4 },
  { icon: '⚡', label: 'RAIKITSU', mult3: 5, weight: 5 },
  { icon: '🐉', label: 'DRAGHASTOR', mult3: 4, weight: 6 },
  { icon: '🚨', label: 'ANIKA', mult3: 3, weight: 7 },
];

function drawSlotSymbol() {
  const total = SLOT_SYMBOLS.reduce((a, s) => a + s.weight, 0);
  let r = Math.random() * total;
  for (const s of SLOT_SYMBOLS) {
    r -= s.weight;
    if (r <= 0) return s;
  }
  return SLOT_SYMBOLS[SLOT_SYMBOLS.length - 1];
}

// === BLACKJACK HELPERS ===
interface Card {
  suit: '♠' | '♥' | '♦' | '♣';
  rank: string;
  value: number;
  isRed: boolean;
}

function makeShuffledDeck(): Card[] {
  const suits: ('♠' | '♥' | '♦' | '♣')[] = ['♠', '♥', '♦', '♣'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: Card[] = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      const value = rank === 'A' ? 11 : ['K', 'Q', 'J'].includes(rank) ? 10 : Number(rank);
      deck.push({ suit, rank, value, isRed: suit === '♥' || suit === '♦' });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function scoreHand(cards: Card[]): number {
  let sum = cards.reduce((a, c) => a + c.value, 0);
  let aces = cards.filter((c) => c.rank === 'A').length;
  while (sum > 21 && aces > 0) {
    sum -= 10;
    aces--;
  }
  return sum;
}

// === ROULETTE ORDER (Mini European 15-pocket sleek luxury wheel: 0 gold + 1-14 alternating red/black) ===
const ROULETTE_POCKETS = [
  { num: 0, color: 'gold' as const },
  { num: 1, color: 'red' as const },
  { num: 8, color: 'black' as const },
  { num: 3, color: 'red' as const },
  { num: 12, color: 'black' as const },
  { num: 5, color: 'red' as const },
  { num: 2, color: 'black' as const },
  { num: 9, color: 'red' as const },
  { num: 4, color: 'black' as const },
  { num: 11, color: 'red' as const },
  { num: 6, color: 'black' as const },
  { num: 13, color: 'red' as const },
  { num: 10, color: 'black' as const },
  { num: 7, color: 'red' as const },
  { num: 14, color: 'black' as const },
];

type RouletteBetType = 'red' | 'black' | 'even' | 'odd' | 'gold';

export function CasinoModal({ save, initialTab = 'slots', onClose, onDeltaAurels }: Props) {
  const [game, setGame] = useState<CasinoGame>(initialTab);
  const [bet, setBet] = useState<number>(50_000);
  const [banner, setBanner] = useState<string>('Place your wager, high-roller.');
  const [bannerTone, setBannerTone] = useState<'neutral' | 'win' | 'lose'>('neutral');

  // Slots state
  const [reels, setReels] = useState([SLOT_SYMBOLS[0], SLOT_SYMBOLS[1], SLOT_SYMBOLS[0]]);
  const [spinning, setSpinning] = useState(false);

  // Blackjack state
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [bjPhase, setBjPhase] = useState<'bet' | 'play' | 'done'>('bet');
  const [bjBet, setBjBet] = useState(0);

  // Roulette state
  const [rBetType, setRBetType] = useState<RouletteBetType>('red');
  const [rSpinning, setRSpinning] = useState(false);
  const [rAngle, setRAngle] = useState(0);
  const [rLastPocket, setRLastPocket] = useState<{ num: number; color: string } | null>(null);
  const wheelRef = useRef<HTMLCanvasElement | null>(null);

  const timersRef = useRef<number[]>([]);
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Draw Roulette Canvas wheel
  useEffect(() => {
    const c = wheelRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    const cx = w / 2;
    const cy = h / 2;
    const rad = cx - 12;

    ctx.clearRect(0, 0, w, h);

    // Outer brass ring
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 8, 0, Math.PI * 2);
    ctx.fillStyle = '#c99124';
    ctx.fill();

    const slice = (Math.PI * 2) / ROULETTE_POCKETS.length;
    ROULETTE_POCKETS.forEach((p, idx) => {
      const start = rAngle + idx * slice - Math.PI / 2 - slice / 2;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rad, start, end);
      ctx.closePath();
      ctx.fillStyle = p.color === 'gold' ? '#e5b242' : p.color === 'red' ? '#b91c3b' : '#15131f';
      ctx.fill();
      ctx.strokeStyle = '#f4cf6a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label
      const mid = (start + end) / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(mid) * (rad * 0.74), cy + Math.sin(mid) * (rad * 0.74));
      ctx.rotate(mid + Math.PI / 2);
      ctx.fillStyle = p.color === 'gold' ? '#120c02' : '#fff7e6';
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), 0, 0);
      ctx.restore();
    });

    // Center luxury hub
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#181322';
    ctx.fill();
    ctx.strokeStyle = '#f4cf6a';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#f4cf6a';
    ctx.font = 'bold 13px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOLD', cx, cy);

    // Top ivory pointer
    ctx.beginPath();
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx - 9, 0);
    ctx.lineTo(cx + 9, 0);
    ctx.closePath();
    ctx.fillStyle = '#fff9e6';
    ctx.fill();
  }, [rAngle, game]);

  // === PLAY SLOTS ===
  const spinSlots = () => {
    if (spinning || save.aurels < bet) return;
    soundEngine.playClick();
    onDeltaAurels(-bet);
    setSpinning(true);
    setBanner('Reels spinning...');
    setBannerTone('neutral');

    const finalReels = [drawSlotSymbol(), drawSlotSymbol(), drawSlotSymbol()];
    let step = 0;
    const total = 18;
    const tick = () => {
      step++;
      if (step < total) {
        setReels([
          step < 10 ? drawSlotSymbol() : finalReels[0],
          step < 14 ? drawSlotSymbol() : finalReels[1],
          drawSlotSymbol(),
        ]);
        soundEngine.playTick(420 + step * 28);
        const id = window.setTimeout(tick, 55 + step * 8);
        timersRef.current.push(id);
      } else {
        setReels(finalReels);
        setSpinning(false);
        const [a, b, c] = finalReels;
        if (a.label === b.label && b.label === c.label) {
          const payout = bet * a.mult3;
          onDeltaAurels(payout, a.mult3 >= 7);
          soundEngine.playJackpot();
          setBanner(`JACKPOT! Triple ${a.label} (${a.mult3}×) — Won ₽${payout.toLocaleString()}!`);
          setBannerTone('win');
        } else if (a.label === b.label || b.label === c.label || a.label === c.label) {
          const payout = Math.round(bet * 1.6);
          onDeltaAurels(payout);
          soundEngine.playCash();
          setBanner(`Pair Match! Won ₽${payout.toLocaleString()} (1.6×)`);
          setBannerTone('win');
        } else {
          setBanner('No match — spin again, fortune favors the bold.');
          setBannerTone('lose');
        }
      }
    };
    tick();
  };

  // === PLAY BLACKJACK ===
  const startBlackjack = () => {
    if (save.aurels < bet) return;
    soundEngine.playClick();
    onDeltaAurels(-bet);
    setBjBet(bet);
    const d = makeShuffledDeck();
    const p = [d.pop()!, d.pop()!];
    const dl = [d.pop()!, d.pop()!];
    setDeck(d);
    setPlayerHand(p);
    setDealerHand(dl);

    const ps = scoreHand(p);
    if (ps === 21) {
      const win = Math.round(bet * 2.5);
      onDeltaAurels(win, true);
      soundEngine.playJackpot();
      setBjPhase('done');
      setBanner(`NATURAL BLACKJACK 21! Paid ₽${win.toLocaleString()}!`);
      setBannerTone('win');
    } else {
      setBjPhase('play');
      setBanner(`Your hand: ${ps}. Hit, Stand, or Double Down.`);
      setBannerTone('neutral');
    }
  };

  const bjHit = (doubleDown = false) => {
    if (bjPhase !== 'play') return;
    const d = [...deck];
    const card = d.pop()!;
    const nextPlayer = [...playerHand, card];
    let currentBet = bjBet;
    if (doubleDown) {
      if (save.aurels < bjBet) return;
      onDeltaAurels(-bjBet);
      currentBet = bjBet * 2;
      setBjBet(currentBet);
    }
    soundEngine.playTick(680);
    setDeck(d);
    setPlayerHand(nextPlayer);

    const ps = scoreHand(nextPlayer);
    if (ps > 21) {
      setBjPhase('done');
      setBanner(`Bust at ${ps}! House takes ₽${currentBet.toLocaleString()}.`);
      setBannerTone('lose');
    } else if (doubleDown || ps === 21) {
      bjStandWith(nextPlayer, d, currentBet);
    } else {
      setBanner(`Drew ${card.rank}${card.suit} — Total: ${ps}`);
    }
  };

  const bjStandWith = (pHand: Card[], currentDeck: Card[], wager: number) => {
    const d = [...currentDeck];
    const dl = [...dealerHand];
    while (scoreHand(dl) < 17) {
      dl.push(d.pop()!);
    }
    setDeck(d);
    setDealerHand(dl);
    setBjPhase('done');

    const ps = scoreHand(pHand);
    const ds = scoreHand(dl);
    if (ds > 21 || ps > ds) {
      const payout = wager * 2;
      onDeltaAurels(payout);
      soundEngine.playCash();
      setBanner(`You win! ${ps} vs Dealer ${ds} — Paid ₽${payout.toLocaleString()}!`);
      setBannerTone('win');
    } else if (ps === ds) {
      onDeltaAurels(wager);
      soundEngine.playClick();
      setBanner(`Push (${ps}–${ds}). Wager ₽${wager.toLocaleString()} returned.`);
      setBannerTone('neutral');
    } else {
      setBanner(`Dealer wins ${ds} vs your ${ps}.`);
      setBannerTone('lose');
    }
  };

  // === PLAY ROULETTE ===
  const spinRoulette = () => {
    if (rSpinning || save.aurels < bet) return;
    soundEngine.playClick();
    onDeltaAurels(-bet);
    setRSpinning(true);
    setBanner('No more bets — wheel spinning...');
    setBannerTone('neutral');

    const winIdx = Math.floor(Math.random() * ROULETTE_POCKETS.length);
    const slice = (Math.PI * 2) / ROULETTE_POCKETS.length;
    const startAngle = rAngle;
    const targetMod = -winIdx * slice;
    const extraSpins = Math.PI * 2 * 5;
    const normalizedDelta = ((targetMod - startAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const totalDelta = extraSpins + normalizedDelta;
    const duration = 2900;
    const t0 = performance.now();

    const animate = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3.6);
      setRAngle(startAngle + totalDelta * eased);
      if (p < 1) {
        requestAnimationFrame(animate);
      } else {
        setRSpinning(false);
        const pocket = ROULETTE_POCKETS[winIdx];
        setRLastPocket(pocket);
        let mult = 0;
        if (rBetType === 'gold' && pocket.color === 'gold') mult = 14;
        else if (rBetType === 'red' && pocket.color === 'red') mult = 2;
        else if (rBetType === 'black' && pocket.color === 'black') mult = 2;
        else if (rBetType === 'even' && pocket.num > 0 && pocket.num % 2 === 0) mult = 2;
        else if (rBetType === 'odd' && pocket.num % 2 === 1) mult = 2;

        if (mult > 0) {
          const payout = bet * mult;
          onDeltaAurels(payout, mult >= 14);
          if (mult >= 14) soundEngine.playJackpot();
          else soundEngine.playCash();
          setBanner(
            `Ball landed on ${pocket.num} (${pocket.color.toUpperCase()})! Won ₽${payout.toLocaleString()} (${mult}×)!`
          );
          setBannerTone('win');
        } else {
          setBanner(`Ball landed on ${pocket.num} (${pocket.color.toUpperCase()}). Try again!`);
          setBannerTone('lose');
        }
      }
    };
    requestAnimationFrame(animate);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/78 backdrop-blur-md">
      <div className="glass-gold rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col border-rose-400/35">
        {/* Casino Header */}
        <header className="px-6 py-4 border-b border-gold-300/30 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#240a15] via-[#1c1020] to-[#240a15]">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/portrait-fabian.jpg"
              alt="Gentleman Fabian"
              className="w-11 h-11 rounded-full object-cover object-top border-2 border-gold-300"
            />
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-rose-300 font-semibold">
                VIP Floor · Hosted by Gentleman Fabian
              </p>
              <h2 className="font-display text-2xl font-bold text-gold-gradient leading-none mt-0.5">
                EL DORADO CASINO
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-xl bg-black/60 border border-gold-300/50 font-mono-num text-sm font-bold text-gold-100">
              ₽ {save.aurels.toLocaleString()}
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
        <div className="p-5 flex-1 overflow-y-auto flex flex-col gap-4">
          {/* Game Switcher + Chip Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {[
                { key: 'slots' as CasinoGame, label: 'Golden Slots', icon: Crown },
                { key: 'blackjack' as CasinoGame, label: 'Vice Blackjack', icon: Spade },
                { key: 'roulette' as CasinoGame, label: 'Gold Roulette', icon: RotateCw },
              ].map((g) => {
                const Icon = g.icon;
                return (
                  <button
                    key={g.key}
                    onClick={() => {
                      soundEngine.playClick();
                      setGame(g.key);
                      setBanner('Place your wager, high-roller.');
                      setBannerTone('neutral');
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border flex items-center gap-1.5 transition cursor-pointer ${
                      game === g.key
                        ? 'bg-gradient-to-r from-rose-500/30 to-gold-400/25 border-gold-300 text-gold-100'
                        : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {g.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-widest text-white/50 mr-1">Chip</span>
              {CHIPS.map((c) => (
                <button
                  key={c}
                  disabled={spinning || rSpinning || bjPhase === 'play'}
                  onClick={() => {
                    soundEngine.playTick(540);
                    setBet(c);
                  }}
                  className={`px-2.5 py-1 rounded-full font-mono-num text-xs font-bold border transition cursor-pointer ${
                    bet === c
                      ? 'bg-gold-400 text-black border-gold-100 shadow'
                      : 'bg-black/50 text-gold-200 border-gold-300/30 hover:border-gold-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Live Status Banner */}
          <div
            className={`px-4 py-2.5 rounded-xl border text-center text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 ${
              bannerTone === 'win'
                ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-200'
                : bannerTone === 'lose'
                  ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                  : 'bg-black/45 border-gold-300/25 text-gold-100'
            }`}
          >
            {bannerTone === 'win' && <Sparkles className="w-4 h-4 text-gold-300" />}
            {banner}
          </div>

          {/* === 1. GOLDEN CROWN SLOTS === */}
          {game === 'slots' && (
            <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-b from-[#1e1222] via-[#120b16] to-[#0a070d] border border-gold-300/35 flex flex-col items-center">
              <div className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-md p-4 rounded-2xl bg-black/70 border-2 border-gold-300/60 shadow-[inset_0_0_30px_rgba(244,207,106,0.16)]">
                {reels.map((sym, idx) => (
                  <div
                    key={idx}
                    className={`aspect-square rounded-xl bg-gradient-to-b from-[#2a2136] to-[#130e1c] border border-gold-300/30 flex flex-col items-center justify-center shadow-lg ${
                      spinning ? 'animate-pulse' : ''
                    }`}
                  >
                    <span className="text-4xl sm:text-6xl leading-none">{sym.icon}</span>
                    <span className="mt-1.5 text-[9px] font-mono-num uppercase tracking-widest text-gold-200/80">
                      {sym.label}
                    </span>
                  </div>
                ))}
              </div>

              <button
                disabled={spinning || save.aurels < bet}
                onClick={spinSlots}
                className="mt-6 btn-gold px-10 py-3.5 rounded-xl flex items-center gap-2.5 text-sm cursor-pointer"
              >
                <Dices className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                {spinning ? 'Spinning...' : `Spin Reels · ₽${bet}`}
              </button>

              <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2 w-full text-center text-[10px] font-mono-num">
                {SLOT_SYMBOLS.map((s) => (
                  <div key={s.label} className="p-2 rounded-lg bg-white/[0.04] border border-white/10">
                    <div className="text-lg">{s.icon}</div>
                    <div className="text-gold-300 font-bold">×{s.mult3}</div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-white/45">Any 2 matching symbols return 1.6×</p>
            </div>
          )}

          {/* === 2. VICE BLACKJACK === */}
          {game === 'blackjack' && (
            <div className="rounded-3xl p-6 bg-[radial-gradient(circle_at_50%_20%,#114433,#0a241c_70%,#071612)] border-2 border-gold-300/45 flex flex-col items-center gap-6">
              {/* Dealer Row */}
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-[0.26em] text-gold-200/80 mb-2">
                  Dealer ·{' '}
                  <span className="font-mono-num font-bold text-white">
                    {bjPhase === 'play' && dealerHand[0]
                      ? `${dealerHand[0].value} + ?`
                      : dealerHand.length > 0
                        ? scoreHand(dealerHand)
                        : '—'}
                  </span>
                </p>
                <div className="flex items-center justify-center gap-2.5 min-h-[92px]">
                  {dealerHand.map((c, idx) => {
                    const hidden = bjPhase === 'play' && idx === 1;
                    return (
                      <div
                        key={idx}
                        className={`w-16 h-24 rounded-xl border-2 flex flex-col items-center justify-center font-mono-num font-bold shadow-xl ${
                          hidden
                            ? 'bg-gradient-to-br from-[#231932] to-[#120d1a] border-gold-300 text-gold-300'
                            : 'bg-[#fffcf5] border-gold-400/70'
                        }`}
                      >
                        {hidden ? (
                          <Crown className="w-6 h-6" />
                        ) : (
                          <>
                            <span className={`text-lg ${c.isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                              {c.rank}
                            </span>
                            <span className={`text-2xl leading-none ${c.isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                              {c.suit}
                            </span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Player Row */}
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-[0.26em] text-gold-200/80 mb-2">
                  {save.username} ·{' '}
                  <span className="font-mono-num font-bold text-gold-100">
                    {playerHand.length > 0 ? scoreHand(playerHand) : '—'}
                  </span>
                </p>
                <div className="flex items-center justify-center gap-2.5 min-h-[92px] flex-wrap">
                  {playerHand.map((c, idx) => (
                    <div
                      key={idx}
                      className="w-16 h-24 rounded-xl bg-[#fffcf5] border-2 border-gold-300 flex flex-col items-center justify-center font-mono-num font-bold shadow-xl"
                    >
                      <span className={`text-lg ${c.isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {c.rank}
                      </span>
                      <span className={`text-2xl leading-none ${c.isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {c.suit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {bjPhase !== 'play' ? (
                  <button
                    disabled={save.aurels < bet}
                    onClick={startBlackjack}
                    className="btn-gold px-8 py-3 rounded-xl text-sm cursor-pointer"
                  >
                    Deal Hand · ₽{bet}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => bjHit(false)}
                      className="btn-gold px-6 py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer"
                    >
                      Hit
                    </button>
                    <button
                      onClick={() => bjStandWith(playerHand, deck, bjBet)}
                      className="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold uppercase tracking-wider text-xs sm:text-sm transition cursor-pointer"
                    >
                      Stand
                    </button>
                    <button
                      disabled={save.aurels < bjBet || playerHand.length > 2}
                      onClick={() => bjHit(true)}
                      className="px-5 py-2.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-300/60 text-amber-100 font-bold uppercase tracking-wider text-xs sm:text-sm transition cursor-pointer"
                    >
                      Double (₽{bjBet})
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* === 3. HIGH-ROLLER ROULETTE === */}
          {game === 'roulette' && (
            <div className="rounded-3xl p-6 bg-gradient-to-b from-[#1e121f] to-[#0c0810] border border-gold-300/35 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="flex flex-col items-center">
                <canvas ref={wheelRef} width={250} height={250} className="max-w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]" />
                {rLastPocket && (
                  <p className="mt-2 text-xs font-mono-num text-gold-200">
                    Last Result:{' '}
                    <span className="font-bold uppercase">
                      {rLastPocket.num} {rLastPocket.color}
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <p className="text-xs uppercase tracking-[0.22em] text-gold-300 font-semibold">
                  Select Table Bet
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'red' as RouletteBetType, label: 'Crimson Red', mult: '2×', bg: 'bg-[#8f1830]' },
                    { id: 'black' as RouletteBetType, label: 'Obsidian Black', mult: '2×', bg: 'bg-[#171522]' },
                    { id: 'odd' as RouletteBetType, label: 'Odd (1–13)', mult: '2×', bg: 'bg-white/10' },
                    { id: 'even' as RouletteBetType, label: 'Even (2–14)', mult: '2×', bg: 'bg-white/10' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      disabled={rSpinning}
                      onClick={() => {
                        soundEngine.playClick();
                        setRBetType(b.id);
                      }}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${b.bg} ${
                        rBetType === b.id
                          ? 'border-gold-300 ring-2 ring-gold-300/40'
                          : 'border-white/15 hover:border-gold-300/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-white">{b.label}</p>
                      <p className="font-mono-num text-[11px] text-gold-200">Pays {b.mult}</p>
                    </button>
                  ))}
                </div>

                <button
                  disabled={rSpinning}
                  onClick={() => {
                    soundEngine.playClick();
                    setRBetType('gold');
                  }}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between transition cursor-pointer bg-gradient-to-r from-amber-600/40 via-gold-400/35 to-amber-600/40 ${
                    rBetType === 'gold'
                      ? 'border-gold-200 ring-2 ring-gold-300/60'
                      : 'border-gold-300/35 hover:border-gold-200'
                  }`}
                >
                  <span className="font-display font-bold text-sm text-gold-100 flex items-center gap-2">
                    <Crown className="w-4 h-4 text-gold-200" /> GOLD ZERO (0)
                  </span>
                  <span className="font-mono-num font-bold text-sm text-gold-200">Pays 14×</span>
                </button>

                <button
                  disabled={rSpinning || save.aurels < bet}
                  onClick={spinRoulette}
                  className="w-full btn-gold py-3.5 rounded-xl text-sm cursor-pointer"
                >
                  {rSpinning ? 'Wheel Spinning...' : `Spin Wheel · ₽${bet}`}
                </button>
              </div>
            </div>
          )}

          {save.aurels < 50_000 && !spinning && !rSpinning && bjPhase !== 'play' && (
            <div className="text-center text-xs text-amber-200/80 bg-amber-500/10 border border-amber-400/30 rounded-xl p-2.5">
              Low on Pokédollars? Win battles at the Battle Tower or challenge Carr &amp; Gentleman Fabian — or take a complimentary VIP house refill!
              <button
                onClick={() => {
                  soundEngine.playCash();
                  onDeltaAurels(300);
                  setBanner('Gentleman Fabian slid you ₽500,000 complimentary VIP chips. Make it count!');
                  setBannerTone('win');
                }}
                className="ml-2 underline font-bold text-gold-300 hover:text-gold-100 cursor-pointer"
              >
                Claim ₽500,000 House Comp
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
