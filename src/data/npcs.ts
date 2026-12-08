import type { NpcDefinition, NpcId } from '../types/game';

/**
 * STRICTLY the 7 user-given City of Gold characters (ZERO AI-invented names):
 *   1. Carr
 *   2. Gentleman Fabian
 *   3. Radiance
 *   4. Lord Context (L)
 *   5. Senior (L)
 *   6. Anika
 *   7. THE OWNER
 */
export const NPCS: Record<NpcId, NpcDefinition> = {
  carr: {
    id: 'carr',
    name: 'Carr',
    role: 'Midnight Street Rival · Garage Boss',
    district: 'Golden Boulevard',
    portrait: '/assets/portrait-carr.jpg',
    accentColor: '#f59e0b',
    position: [13, 0, 14],
    rotationY: -0.9,
    outfit: {
      jacket: 'jacket-carr-carbon',
      trousers: 'trousers-noir-slim',
      headwear: 'hat-aviators',
      accessory: 'acc-gold-chain',
      skinTone: '#d8a581',
      hairColor: '#161314',
      sunglasses: true,
    },
    greeting:
      "Yo! Yes, my name is literally Carr and yes, I drive a twin-turbo V12 coupe. My parents knew what they were doing. Anyway, gas costs ₽4,200,000 Pokédollars a gallon now (that's like $420? No wait, $4.20... math is hard when currency is this weak). Also if Anika yells 'AKSHAJ', DO NOT STOP — press F and floor it!",
    funnyQuips: [
      'I put a spoiler on my Taybel. It added +0 speed and +1000 aura.',
      'Someone offered me ₽50,000 Pokédollars for my supercar. Bro that is literally FIVE DOLLARS.',
      'Anika caught up to me at 180 MPH on foot yesterday. I am checking my brakes and my sanity.',
    ],
    battleIntro:
      "Seatbelts on! No warm-ups — my Raikitsu idles higher than your browser's fan speed!",
    victoryLine:
      "Bro you actually smoked me?! Respect. Take this wheelbarrow of Pokédollars (don't spend all twelve dollars in one place) and go run my 12-gate race strip!",
    defeatLine:
      "Too slow! You got gap-cammed by a guy named Carr. Hit the Golden Fountain to heal up and try again.",
    tips: [
      'Walk up to any parked supercar and press F to drive — Shift triggers Nitro (essential for escaping Anika!).',
      '1 USD = ₽10,000 Pokédollars, so payouts look HUGE while buying snacks costs six figures.',
      'Check out my 12-checkpoint time trial strip for massive multi-million Pokédollar payouts.',
    ],
    canBattle: true,
    rewardAurels: 1_250_000,
    recommendedLevel: 8,
    team: [
      { speciesId: 'raikitsu', levelOffset: -2 },
      { speciesId: 'wingz07', levelOffset: 0 },
    ],
    actionShortcut: 'race',
  },

  fabian: {
    id: 'fabian',
    name: 'Gentleman Fabian',
    role: 'Aristocrat · El Dorado Casino Host',
    district: 'El Dorado Plaza',
    portrait: '/assets/portrait-fabian.jpg',
    accentColor: '#60a5fa',
    position: [24.5, 0, -4.5],
    rotationY: -1.38,
    outfit: {
      jacket: 'jacket-fabian-tailcoat',
      trousers: 'trousers-velvet-navy',
      headwear: 'hat-tophat',
      accessory: 'acc-silk-scarf',
      skinTone: '#e5b898',
      hairColor: '#231915',
      monocle: true,
      cane: true,
    },
    greeting:
      "Ah, good evening, my impeccably dubious acquaintance! I attempted to tip the valet a crisp ₽10,000 Pokédollar bill this morning and he asked why I handed him a single American dollar. Quite dreadful! Still, the El Dorado Casino roulette wheel spins in style — care for a distinguished wager?",
    funnyQuips: [
      'I watched a poor chap get tagged by Anika. He perished six times in twelve seconds. Dreadfully rude table manners.',
      'One simply does NOT walk into La Boutique wearing default trousers. My monocle nearly shattered.',
      'They say the Ancient Sword costs precisely 1 TB of DDR5 server RAM. Naturally, I tried to finance it over 400 years.',
    ],
    battleIntro:
      "Pinkies up, old sport! My Among Us and Valididdly have attended finishing school.",
    victoryLine:
      "Splendid! Positively magnificent! Accept this utterly absurd duffel bag of ₽2,200,000 Pokédollars (approx. $220 USD — fetch yourself a tasteful cravat!).",
    defeatLine:
      "Chin up, darling! Chivalry demands I refrain from laughing — *pfffft* — forgive me, dust in my monocle.",
    tips: [
      'Hit 55+ Elegance at La Boutique and speak with me again for a ₽3,500,000 Pokédollar patronage gift!',
      'Inside El Dorado Casino you can spin Slots, Blackjack, and Roulette for huge Pokédollar jackpots.',
      'Stack an Ace Vice (max 1!) for LOCKED-IN 2.25× S.T.A.B. — dreadfully civilized damage.',
    ],
    canBattle: true,
    rewardAurels: 2_200_000,
    recommendedLevel: 16,
    team: [
      { speciesId: 'valididdly', levelOffset: 0 },
      { speciesId: 'amongus', levelOffset: 1 },
    ],
    actionShortcut: 'casino',
  },

  radiance: {
    id: 'radiance',
    name: 'Radiance',
    role: 'Solar Drip Icon · La Boutique Curator',
    district: 'La Boutique Promenade',
    portrait: '/assets/portrait-radiance.jpg',
    accentColor: '#ffd86b',
    position: [-23.5, 0, -4.8],
    rotationY: 1.42,
    outfit: {
      jacket: 'jacket-gilded-tux',
      trousers: 'trousers-ivory-linen',
      headwear: 'hat-none',
      accessory: 'acc-silk-scarf',
      skinTone: '#8f5a3c',
      hairColor: '#151010',
      sunglasses: true,
      halo: true,
    },
    greeting:
      "HOLD ON—put sunglasses on before looking directly at me, okay? Yes, the golden halo is real, no, it does NOT come off in the shower. Welcome to La Boutique! Every T-shirt, blazer, and tailcoat here is calibrated to blind haters at 40 paces.",
    funnyQuips: [
      'Senior (L) told me to tone down my brightness. I turned my bloom up out of spite.',
      'I tried to pay for iced matcha with Pokédollars and had to tap my card FOUR HUNDRED times.',
      'If THE OWNER vanishes in front of you after playing a voice clip, just clap. He loves the drama.',
    ],
    battleIntro:
      "Camera lights ON! Try not to squint while my Chromatic and Dayrazaqaz drop a runway critique!",
    victoryLine:
      "Okay WOW, no notes, 10/10 silhouette, zero notes! Take these Pokédollars and grab one of the 5 signature T-Shirts inside La Boutique!",
    defeatLine:
      "Too radiant for you? Happens literally every Tuesday. Grab a Gilded Elixir and strut back in.",
    tips: [
      'Step inside La Boutique to browse 27 outfits including all 5 official Battle T.O.W.E.R. short-sleeve T-Shirts.',
      'Press G anytime to adjust Graphics Look Presets (Cinematic, Moody Noir, Vivid Vice, Crisp Raw).',
      'Every outfit shows live on your 3D character while walking, drifting, and fleeing Anika!',
    ],
    canBattle: true,
    rewardAurels: 3_400_000,
    recommendedLevel: 26,
    team: [
      { speciesId: 'chromatic', levelOffset: 0 },
      { speciesId: 'magistreel', levelOffset: 2 },
    ],
    actionShortcut: 'boutique',
  },

  lord_context: {
    id: 'lord_context',
    name: 'Lord Context (L)',
    role: 'Legendary Lore Keeper · Vice Mart & Ancient Armory',
    district: 'Golden Mart Arcade',
    portrait: '/assets/portrait-lord-context.jpg',
    accentColor: '#34d399',
    position: [-14, 0, -24.5],
    rotationY: 0.45,
    outfit: {
      jacket: 'jacket-velvet-emerald',
      trousers: 'trousers-noir-slim',
      headwear: 'hat-none',
      accessory: 'acc-gold-chain',
      skinTone: '#deb392',
      hairColor: '#7a7f88',
      monocle: true,
    },
    greeting:
      "AHA! Before you buy a single potion, allow me to provide essential context! Chapter 1 of 47: Pokédollars collapsed to $0.0001 USD after a Taybel stepped on the central bank keyboard. THEREFORE, my Ancient Sword — priced at EXACTLY 1 TB of DDR5 ECC server RAM ($8,500 USD) — costs a crisp ₽85,000,000 Pokédollars! Any questions? Wait, here's Chapter 2...",
    funnyQuips: [
      'People ask why there is an "(L)" next to my name. For context, it means LEGENDARY. Do NOT say it means I took an L. I have a 19-page citation proving otherwise.',
      'Wait—you want the short version? I literally do not possess that file format.',
      'Stock up on Anti-Anika Patches! For context, dying and reviving repeatedly voids your shoe warranty.',
    ],
    battleIntro:
      "Wait—before we battle, let me read you the 600-word backstory of why my Frugue is annoyed today!",
    victoryLine:
      "Incredible! Let me write a 14-paragraph footnote about how you just beat a Legendary. Take ₽4,800,000 Pokédollars and browse the Ancient Weapons inside!",
    defeatLine:
      "Classic lack of context! Press B for the Battle T.O.W.E.R. Codex and L for the Matchup Lab!",
    tips: [
      'Inside my Mart you can buy Ancient Shards, Ancient-Switchblade, Ancient Sword (= 1 TB RAM / $8,500 USD / ₽85M), and Ancient Greatsword (₽125M)!',
      'Collect 5× Ancient Shards to switch into the Ancient-Artist class in the Codex [B].',
      'Grab an Anti-Anika Virus Patch to stop the die-and-revive glitch loop instantly.',
    ],
    canBattle: true,
    rewardAurels: 4_800_000,
    recommendedLevel: 38,
    team: [
      { speciesId: 'frugue', levelOffset: 0 },
      { speciesId: 'egnever', levelOffset: 2 },
      { speciesId: 'sed', levelOffset: 3 },
    ],
    actionShortcut: 'mart',
  },

  senior: {
    id: 'senior',
    name: 'Senior (L)',
    role: 'Legendary Grand Champion · Battle Tower Gatekeeper',
    district: 'Battle Tower Plaza',
    portrait: '/assets/portrait-senior.jpg',
    accentColor: '#fb7185',
    position: [0, 0, -29.5],
    rotationY: 0.0,
    outfit: {
      jacket: 'jacket-obsidian-bomber',
      trousers: 'trousers-noir-slim',
      headwear: 'hat-none',
      accessory: 'acc-gold-chain',
      skinTone: '#7c4c34',
      hairColor: '#4c4f56',
    },
    greeting:
      "Look what the elevator dragged in. Listen up, freshman: the '(L)' stands for Legendary, not 'late to class' — okay maybe twice. You get 3 lives. Drop to Level 0 or 0 lives and you're BANNED. Strictly ONE Ace allowed (stacked 2.25× S.T.A.B.). And NO, I am NOT putting the Anika Virus on the Final Exam.",
    funnyQuips: [
      'Back in my day we climbed all 10 floors uphill with a Level 3 Noob and a plastic Fork.',
      'Lord Context (L) sent me a voice memo about RAM prices. It was three hours long.',
      'You brought an Among Us to a championship duel? ...Bold. Respect.',
    ],
    battleIntro:
      "Pop quiz, freshman! Put your Fakémon on the pad and show me you actually studied!",
    victoryLine:
      "Heh... alright, you earned your varsity stripes. Take ₽7,500,000 Pokédollars. Now go finish Floor 10 inside the Battle Tower!",
    defeatLine:
      "Retake required! Press B to study the Assessment I & Final Exam guides, then come back stronger.",
    tips: [
      'All 23 Real-Time Battle T.O.W.E.R. Fakémon are catchable through Wild Rifts around the city!',
      'Pass both Exams inside the Codex [B] and clear all 10 Tower floors to grind Pokédollars fast.',
      'Only 1 Ace per squad is allowed — Ace LOCKED-IN stacks 1.5× × 1.5× = 2.25× S.T.A.B.!',
    ],
    canBattle: true,
    rewardAurels: 7_500_000,
    recommendedLevel: 52,
    team: [
      { speciesId: 'draghastor', levelOffset: 0 },
      { speciesId: 'videochairaquazaex', levelOffset: 2 },
      { speciesId: 'calyrexhollow', levelOffset: 4 },
    ],
    actionShortcut: 'tower',
  },

  anika: {
    id: 'anika',
    name: 'Anika',
    role: 'Star of The Anika Series · Chaos Hazard',
    district: 'Central Fountain Plaza',
    portrait: '/assets/portrait-anika.jpg',
    accentColor: '#ec4899',
    position: [-7.5, 0, 12.5],
    rotationY: 0.65,
    outfit: {
      jacket: 'jacket-crimson-silk',
      trousers: 'trousers-noir-slim',
      headwear: 'hat-none',
      accessory: 'acc-gold-chain',
      skinTone: '#9a6345',
      hairColor: '#2d0d22',
    },
    greeting:
      "WAIT A SECOND... *squints intensely* ...IS THAT— AKSHAJ?!?! OH MY GOD IT'S AKSHAJ!! STOP DON'T MOVE I'M ABOUT TO GIVE YOU THE ANIKA VIRUS!! (Spoiler: you're gonna keep dying and reviving like a broken Wi-Fi router lol!)",
    funnyQuips: [
      'AKSHAJ!! Why did you change your username?! I STILL KNOW IT’S YOU!!',
      'My doctor said the Anika Virus isn’t medically real. Then he died and revived four times.',
      'Press K to watch The Anika Series — Season 1 pays ₽54,000,000 Pokédollars total!!',
    ],
    battleIntro:
      "AKSHAJ!! BATTLE ME RIGHT NOW OR I CHASE YOU AROUND THE FOUNTAIN!!",
    victoryLine:
      "OKAY YOU WON THE BATTLE... wait— *takes deep breath* ...AKSHAAAAJ!! *runs anyway* (Take ₽3,000,000 Pokédollars!)",
    defeatLine:
      "HAHAHA CLASSIC AKSHAJ MOMENT!! Go touch the Golden Fountain before I yell again!",
    tips: [
      'When Anika yells "AKSHAJ!!", sprint (Shift) or hop in a supercar (F) and put 52m between you to escape!',
      'If caught, the Anika Virus causes hilarious fake deaths & instant revives (your 3 real lives are ALWAYS safe!).',
      'Press K (or open your Phone [Tab]) to play all 6 episodes of The Anika Series for ₽54,000,000 Pokédollars!',
    ],
    canBattle: true,
    rewardAurels: 3_000_000,
    recommendedLevel: 22,
    team: [
      { speciesId: 'noob', levelOffset: -1 },
      { speciesId: 'taybel', levelOffset: 0 },
      { speciesId: 'virex', levelOffset: 2 },
    ],
    actionShortcut: 'anika_chase',
  },

  the_owner: {
    id: 'the_owner',
    name: 'THE OWNER',
    role: 'Supreme Creator of the City of Gold',
    district: 'Grand Sovereign Plaza',
    portrait: '/assets/portrait-the-owner.jpg',
    accentColor: '#ffdf6e',
    position: [0, 0, -10.5],
    rotationY: 0.0,
    outfit: {
      jacket: 'jacket-gilded-tux',
      trousers: 'trousers-noir-slim',
      headwear: 'hat-none',
      accessory: 'acc-gold-chain',
      skinTone: '#d6a481',
      hairColor: '#0e0b10',
      crown: true,
      halo: true,
      visor: true,
    },
    greeting:
      "Greetings, challenger. I am THE OWNER. I have descended strictly to greet you, play this official recording, refuse to elaborate, and vanish into 24-karat stardust.",
    funnyQuips: [
      'Yes, I set the Ancient Sword price to 1 TB of RAM. Inflation builds character.',
      'Play the recording. Watch me disappear. 10/10 aura.',
    ],
    battleIntro: "A golden echo answers your challenge!",
    victoryLine: "Worthy. *vanishes dramatically*",
    defeatLine: "Listen to the recording again.",
    tips: [
      'Press E near THE OWNER (or click "Summon THE OWNER" on your Phone [Tab]) to hear the official recording again!',
      'Once the recording ends, THE OWNER dissolves into golden embers and disappears from the plaza.',
    ],
    canBattle: false,
    rewardAurels: 5_000_000,
    recommendedLevel: 90,
    team: [
      { speciesId: 'dayrazaqaz', levelOffset: 0 },
      { speciesId: 'isor', levelOffset: 0 },
    ],
    actionShortcut: 'owner_greet',
  },
};

export const NPC_LIST: NpcDefinition[] = Object.values(NPCS);
