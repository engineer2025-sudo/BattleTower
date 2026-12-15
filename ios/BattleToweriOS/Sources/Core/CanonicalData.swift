import Foundation

/// Single source of truth for all canonical Battle T.O.W.E.R. content in Swift.
/// ZERO invented characters or species: strictly the 23 Real-Time Fakémon & 7 user-given NPCs.
public enum CanonicalData {

    public static let suggestedPlayerNames: [String] = [
        "GoldAce", "TowerWarden", "SevenUp", "MidnightRoll", "ViceViper", "NewLegend"
    ]

    public static let anikaChaseLines: [String] = [
        "AKSHAJ!!",
        "WAIT UP AKSHAJ!!",
        "I SEE YOU AKSHAJ!!",
        "DON'T DRIVE AWAY AKSHAJ!!",
        "AKSHAJ WHY ARE YOU RUNNING?!",
        "IS THAT AKSHAJ IN A SUPERCAR?!"
    ]

    public static let anikaDeathLines: [String] = [
        "💀 AKSHAJ'D! You tripped over your own shoelaces!",
        "💀 ANIKA VIRUS! Dramatic ragdoll flop #100!",
        "💀 OOF! Your Wi-Fi disconnected mid-sprint!",
        "💀 KO'D BY MEME ENERGY! (Canon 3 lives untouched!)",
        "💀 FLATLINED! Lord Context (L) is citing footnotes!",
        "💀 FINAL DRAMATIC FLOP! Immune system loading..."
    ]

    public static let anikaReviveLines: [String] = [
        "✨ REVIVED!! Wait—she's still yelling AKSHAJ!!",
        "✨ BACK ONLINE!! Quick, use an Anti-Anika Patch!",
        "✨ SECOND WIND!! (Actually more like third...)",
        "✨ REBOOTED!! Golden Sun Fountain cures this instantly!",
        "✨ RESPAWNED!! Your 3 Battle T.O.W.E.R. lives are still safe!",
        "✨ FULL IMMUNITY ACHIEVED!! (+₽450,000 bonus!)"
    ]

    // MARK: - 23 Canonical Real-Time Fakémon (verbatim!)

    public static let fakemons: [FakemonSpecies] = [
        FakemonSpecies(
            id: .taybel, name: "Taybel", title: "Oak Fortress",
            types: [.grass, .normal], baseStats: BaseStats(hp: 96, atk: 88, def: 98, spd: 58),
            primaryHex: 0xB87E46, accentHex: 0x52E594, silhouette: .table,
            stage2Name: "Grand Taybel", stage3Name: "Banquet Sovereign Taybel",
            adoptPoke: 450_000,
            lore: "A weirdly charismatic four-legged mahogany table that stub-toes dragons into submission.",
            moves: [
                ViceMove(id: "tay-1", name: "Table Flip", type: .normal, power: 72, description: "Flips the entire conversation onto the foe."),
                ViceMove(id: "tay-2", name: "Mahogany Slam", type: .grass, power: 88, description: "Solid hardwood timber drop with splinter shockwave."),
                ViceMove(id: "tay-3", name: "Varnish Polish", type: .grass, power: 0, healFraction: 0.36, appliesStatus: .aegis, description: "Polishes oak grain to heal and raise Aegis."),
                ViceMove(id: "tay-4", name: "Toe-Stub Crit", type: .fighting, power: 96, accuracy: 0.88, description: "Devastating corner strike aimed directly at the pinky toe.")
            ]
        ),
        FakemonSpecies(
            id: .noob, name: "Noob", title: "Blocky Icon",
            types: [.normal], baseStats: BaseStats(hp: 88, atk: 84, def: 82, spd: 80),
            primaryHex: 0xF5D042, accentHex: 0x2563EB, silhouette: .blocky,
            stage2Name: "Pro Noob", stage3Name: "Admin Noob EX",
            adoptPoke: 380_000,
            lore: "Started at spawn five minutes ago, somehow has better luck than Senior (L).",
            moves: [
                ViceMove(id: "noob-1", name: "Oof Crash", type: .normal, power: 78, description: "Classic retro tumble that hits unexpectedly hard."),
                ViceMove(id: "noob-2", name: "Bloxy Cola Sip", type: .normal, power: 0, healFraction: 0.42, description: "Chugs fizzy cola to restore HP."),
                ViceMove(id: "noob-3", name: "Button Mash", type: .fighting, power: 86, description: "Zero strategy, 100% chaotic damage."),
                ViceMove(id: "noob-4", name: "Spawn Camp Slam", type: .dark, power: 92, accuracy: 0.90, description: "Ambushes the opponent from the baseplate.")
            ]
        ),
        FakemonSpecies(
            id: .ritrrockol, name: "Ritrockol", title: "Basalt Striker",
            types: [.rock, .ground], baseStats: BaseStats(hp: 102, atk: 96, def: 112, spd: 46),
            primaryHex: 0x9C8661, accentHex: 0xF59E0B, silhouette: .boulder,
            stage2Name: "Obsidian Ritrockol", stage3Name: "Tectonic Ritrockol",
            adoptPoke: 520_000,
            lore: "Dense volcanic rock slab forged beneath the City of Gold's foundation.",
            moves: [
                ViceMove(id: "rit-1", name: "Boulder Blitz", type: .rock, power: 84, description: "High-mass rolling rock impact."),
                ViceMove(id: "rit-2", name: "Quake Step", type: .ground, power: 95, description: "Rattles every casino slot machine within 4 blocks."),
                ViceMove(id: "rit-3", name: "Granite Shell", type: .rock, power: 0, healFraction: 0.30, appliesStatus: .aegis, description: "Locks basalt armor for steady regen."),
                ViceMove(id: "rit-4", name: "Magma Crack", type: .fire, power: 82, appliesStatus: .burn, description: "Superheated fault-line blast.")
            ]
        ),
        FakemonSpecies(
            id: .amongus, name: "Among Us", title: "Suspicious Crewmate",
            types: [.dark, .steel], baseStats: BaseStats(hp: 86, atk: 95, def: 80, spd: 94),
            primaryHex: 0xEF4444, accentHex: 0x7DD3FC, silhouette: .bean,
            stage2Name: "Sus Impostor", stage3Name: "Emergency Meeting Prime",
            adoptPoke: 600_000,
            lore: "Claimed it was doing wires in La Boutique. Everyone saw it vent out of the fountain.",
            moves: [
                ViceMove(id: "amo-1", name: "Vent Ambush", type: .dark, power: 86, description: "Pops out of a golden manhole uninvited."),
                ViceMove(id: "amo-2", name: "Visor Flash", type: .steel, power: 78, description: "Reflects blinding sunset glint off glass helmet."),
                ViceMove(id: "amo-3", name: "Emergency Meeting", type: .psychic, power: 0, healFraction: 0.35, appliesStatus: .aegis, description: "Calls a pointless vote to buy recovery time."),
                ViceMove(id: "amo-4", name: "Eject Cannon", type: .steel, power: 102, accuracy: 0.86, description: "Launches target straight into orbit.")
            ]
        ),
        FakemonSpecies(
            id: .frugue, name: "Frugue", title: "Coastal Hopper",
            types: [.water, .poison], baseStats: BaseStats(hp: 90, atk: 85, def: 78, spd: 92),
            primaryHex: 0x38BDF8, accentHex: 0xA855F7, silhouette: .frog,
            stage2Name: "Riptide Frugue", stage3Name: "Tsunami Frugue",
            adoptPoke: 480_000,
            lore: "Skims across the neon marina waves at twilight with stylish toxic bubbles.",
            moves: [
                ViceMove(id: "fru-1", name: "Tidal Leap", type: .water, power: 84, description: "Splashes across the deck at sprint velocity."),
                ViceMove(id: "fru-2", name: "Venom Croak", type: .poison, power: 82, appliesStatus: .hex, description: "Sonic bubble wave laced with coastal hex."),
                ViceMove(id: "fru-3", name: "Mist Spa", type: .water, power: 0, healFraction: 0.40, description: "Soaks in sparkling sea mist."),
                ViceMove(id: "fru-4", name: "Hydro Slap", type: .water, power: 98, accuracy: 0.89, description: "Pressurized ocean jet.")
            ]
        ),
        FakemonSpecies(
            id: .chillmantis, name: "Chillmantis", title: "Frost Blade",
            types: [.ice, .bug], baseStats: BaseStats(hp: 82, atk: 102, def: 74, spd: 104),
            primaryHex: 0x67E8F9, accentHex: 0x34D399, silhouette: .mantis,
            stage2Name: "Glacier Mantis", stage3Name: "Absolute-Zero Mantis",
            adoptPoke: 580_000,
            lore: "Unbothered. Moisturized. Slicing air-conditioning costs in half across Aurelia.",
            moves: [
                ViceMove(id: "chi-1", name: "Icicle Scythe", type: .ice, power: 88, description: "Twin razor frost blades strike in a flash."),
                ViceMove(id: "chi-2", name: "X-Buzz Cut", type: .bug, power: 84, description: "Crisp diagonal mantis slash."),
                ViceMove(id: "chi-3", name: "Stay Chill", type: .ice, power: 0, healFraction: 0.34, appliesStatus: .aegis, description: "Zero stress, full frost barrier."),
                ViceMove(id: "chi-4", name: "Blizzard Cross", type: .ice, power: 104, accuracy: 0.85, description: "Freezes dragon-flying foes for 4× damage.")
            ]
        ),
        FakemonSpecies(
            id: .fangborn, name: "Fangborn", title: "Ashen Alpha",
            types: [.fire, .dark], baseStats: BaseStats(hp: 88, atk: 104, def: 76, spd: 98),
            primaryHex: 0xF97316, accentHex: 0x991B1B, silhouette: .wolf,
            stage2Name: "Pyre Fangborn", stage3Name: "Solar Wolf Fangborn",
            adoptPoke: 640_000,
            lore: "Races Car's supercars down the midnight boulevard purely for cardio.",
            moves: [
                ViceMove(id: "fan-1", name: "Ember Fang", type: .fire, power: 86, appliesStatus: .burn, description: "Scorching bite that leaves lingering sparks."),
                ViceMove(id: "fan-2", name: "Midnight Lunge", type: .dark, power: 88, description: "Shadow-cloaked pounce."),
                ViceMove(id: "fan-3", name: "Alpha Howl", type: .fire, power: 0, healFraction: 0.32, appliesStatus: .aegis, description: "Fires up adrenaline reserves."),
                ViceMove(id: "fan-4", name: "Inferno Drive", type: .fire, power: 105, accuracy: 0.86, description: "Blazing golden-hour blitz.")
            ]
        ),
        FakemonSpecies(
            id: .discaled, name: "Discaled", title: "Gilded Iron",
            types: [.steel, .dragon], baseStats: BaseStats(hp: 98, atk: 98, def: 110, spd: 72),
            primaryHex: 0xCBD5E1, accentHex: 0xEAB308, silhouette: .dragon,
            stage2Name: "Aegis Discaled", stage3Name: "Titanium Apex Discaled",
            adoptPoke: 720_000,
            lore: "Armored in recycled Battle Tower elevator plating and attitude.",
            moves: [
                ViceMove(id: "dis-1", name: "Chrome Scale", type: .steel, power: 88, description: "Metallic slam with mirror finish."),
                ViceMove(id: "dis-2", name: "Draco Shear", type: .dragon, power: 92, description: "Rending draconic shockwave."),
                ViceMove(id: "dis-3", name: "Weld Repair", type: .steel, power: 0, healFraction: 0.38, appliesStatus: .aegis, description: "Fuses hairline armor cracks."),
                ViceMove(id: "dis-4", name: "Flash Anvil", type: .steel, power: 104, accuracy: 0.86, description: "Drops an entire brass vault door.")
            ]
        ),
        FakemonSpecies(
            id: .magistreel, name: "Magistreel", title: "Arcane Conduit",
            types: [.electric, .psychic], baseStats: BaseStats(hp: 84, atk: 98, def: 74, spd: 106),
            primaryHex: 0xFACC15, accentHex: 0xEC4899, silhouette: .eel,
            stage2Name: "Volt Magistreel", stage3Name: "Astral Surge Magistreel",
            adoptPoke: 680_000,
            lore: "Powers half of El Dorado Casino's neon strips when bored.",
            moves: [
                ViceMove(id: "mag-1", name: "Arc Coil", type: .electric, power: 88, description: "Crackling high-voltage coil whip."),
                ViceMove(id: "mag-2", name: "Mind Spark", type: .psychic, power: 86, description: "Psychic overload zap."),
                ViceMove(id: "mag-3", name: "Recharge", type: .electric, power: 0, healFraction: 0.38, description: "Siphons boulevard streetlamp volts."),
                ViceMove(id: "mag-4", name: "Overclock Beam", type: .electric, power: 106, accuracy: 0.85, description: "Pure golden plasma surge.")
            ]
        ),
        FakemonSpecies(
            id: .virex, name: "Virex", title: "Neon Swarm",
            types: [.bug, .poison], baseStats: BaseStats(hp: 78, atk: 96, def: 72, spd: 108),
            primaryHex: 0xA3E635, accentHex: 0xC026D3, silhouette: .bug,
            stage2Name: "Cyber Virex", stage3Name: "Zero-Day Virex",
            adoptPoke: 620_000,
            lore: "Totally unrelated to the Anika Virus — Lord Context (L) checked the logs.",
            moves: [
                ViceMove(id: "vir-1", name: "Venom Ping", type: .poison, power: 84, appliesStatus: .hex, description: "High-speed toxic packet injection."),
                ViceMove(id: "vir-2", name: "Swarm Dash", type: .bug, power: 88, description: "Blinding zigzag stinger rush."),
                ViceMove(id: "vir-3", name: "Hotfix Heal", type: .bug, power: 0, healFraction: 0.35, description: "Patches shell integrity mid-turn."),
                ViceMove(id: "vir-4", name: "Glitch Sting", type: .dark, power: 98, accuracy: 0.88, description: "Corrupts enemy stance.")
            ]
        ),
        FakemonSpecies(
            id: .valididdly, name: "Valididdly", title: "Certified Aura",
            types: [.fairy, .normal], baseStats: BaseStats(hp: 94, atk: 86, def: 88, spd: 86),
            primaryHex: 0xF472B6, accentHex: 0xFDE047, silhouette: .orb,
            stage2Name: "Super Valididdly", stage3Name: "Supreme Certified Valididdly",
            adoptPoke: 590_000,
            lore: "Radiates unreasonably polite confidence. Gentleman Fabian's favorite tea guest.",
            moves: [
                ViceMove(id: "val-1", name: "Dazzle Nod", type: .fairy, power: 86, description: "Approves the opponent into next Tuesday."),
                ViceMove(id: "val-2", name: "Certified Bonk", type: .normal, power: 82, description: "Stamps VALID across their forehead."),
                ViceMove(id: "val-3", name: "Vibe Check", type: .fairy, power: 0, healFraction: 0.42, appliesStatus: .aegis, description: "Restores morale and HP."),
                ViceMove(id: "val-4", name: "Starlight Stamp", type: .fairy, power: 100, accuracy: 0.88, description: "Golden-pink shimmer burst.")
            ]
        ),
        FakemonSpecies(
            id: .raikitsu, name: "Raikitsu", title: "Storm Fox",
            types: [.electric, .fairy], baseStats: BaseStats(hp: 84, atk: 100, def: 74, spd: 114),
            primaryHex: 0xFDE047, accentHex: 0x38E8FF, silhouette: .fox,
            stage2Name: "Tempest Raikitsu", stage3Name: "Nine-Bolt Raikitsu",
            adoptPoke: 740_000,
            lore: "Leaves twin golden lightning ribbons trailing behind every rooftop sprint.",
            moves: [
                ViceMove(id: "rai-1", name: "Volt Tail", type: .electric, power: 88, description: "Crackling whip strike at Mach speed."),
                ViceMove(id: "rai-2", name: "Gleam Foxfire", type: .fairy, power: 84, description: "Shimmering pastel sparks."),
                ViceMove(id: "rai-3", name: "Static Nap", type: .electric, power: 0, healFraction: 0.36, description: "Quick spark recharge."),
                ViceMove(id: "rai-4", name: "Thunder Sovereign", type: .electric, power: 108, accuracy: 0.84, description: "Calls sunset lightning straight down.")
            ]
        ),
        FakemonSpecies(
            id: .viscosythe, name: "Viscosythe", title: "Spectral Reaper",
            types: [.ghost, .poison], baseStats: BaseStats(hp: 82, atk: 106, def: 78, spd: 96),
            primaryHex: 0x9333EA, accentHex: 0x4ADE80, silhouette: .scythe,
            stage2Name: "Dread Viscosythe", stage3Name: "Necro-Lord Viscosythe",
            adoptPoke: 790_000,
            lore: "Signature partner of Necromancer-class duelists wielding the canonical Scythe.",
            moves: [
                ViceMove(id: "vis-1", name: "Reaper Sweep", type: .ghost, power: 92, appliesStatus: .hex, description: "Curved spectral slash through defenses."),
                ViceMove(id: "vis-2", name: "Ooze Edge", type: .poison, power: 86, description: "Corrosive crescent arc."),
                ViceMove(id: "vis-3", name: "Soul Siphon", type: .ghost, power: 0, healFraction: 0.38, description: "Draws ambient twilight energy."),
                ViceMove(id: "vis-4", name: "Abyss Harvest", type: .ghost, power: 108, accuracy: 0.85, description: "Massive void scythe drop.")
            ]
        ),
        FakemonSpecies(
            id: .wingz07, name: "Wingz07", title: "Skyline Spy",
            types: [.flying, .steel], baseStats: BaseStats(hp: 84, atk: 96, def: 82, spd: 112),
            primaryHex: 0x60A5FA, accentHex: 0xF4CF6A, silhouette: .bird,
            stage2Name: "Agent Wingz07", stage3Name: "Supersonic Wingz07",
            adoptPoke: 710_000,
            lore: "Licensed to dive-bomb. Wears invisible tuxedo feathers above the marina.",
            moves: [
                ViceMove(id: "win-1", name: "Aero Dossier", type: .flying, power: 88, description: "Razor-sharp tailwind barrel roll."),
                ViceMove(id: "win-2", name: "Steel Pinion", type: .steel, power: 86, description: "Titanium feather barrage."),
                ViceMove(id: "win-3", name: "Evasive Bank", type: .flying, power: 0, healFraction: 0.34, appliesStatus: .aegis, description: "Smooth high-altitude recovery."),
                ViceMove(id: "win-4", name: "Skyfall Dive", type: .flying, power: 106, accuracy: 0.86, description: "Mach-2 golden-hour strike.")
            ]
        ),
        FakemonSpecies(
            id: .jpsymbol, name: "Japanese Symbol for Beginner", title: "Shoshinsha 🔰",
            types: [.grass, .electric], baseStats: BaseStats(hp: 92, atk: 92, def: 92, spd: 92),
            primaryHex: 0x22C55E, accentHex: 0xFACC15, silhouette: .shield,
            stage2Name: "Certified Intermediate 🔰", stage3Name: "Grandmaster Beginner 🔰",
            adoptPoke: 777_000,
            lore: "Never underestimate the green-and-yellow chevron. Every single stat is balanced perfection.",
            moves: [
                ViceMove(id: "jps-1", name: "Learner's Permit", type: .grass, power: 86, description: "Surprisingly clean leaf-shield bash."),
                ViceMove(id: "jps-2", name: "Yellow Spark", type: .electric, power: 86, description: "High-visibility voltage jolt."),
                ViceMove(id: "jps-3", name: "Tutorial Heal", type: .normal, power: 0, healFraction: 0.44, description: "Reads the friendly tooltip for free HP."),
                ViceMove(id: "jps-4", name: "Beginner's Luck", type: .fairy, power: 104, accuracy: 0.88, description: "Crits right when you least expect it.")
            ]
        ),
        FakemonSpecies(
            id: .draghastor, name: "Draghastor", title: "Phantom Wyrm",
            types: [.dragon, .ghost], baseStats: BaseStats(hp: 96, atk: 112, def: 86, spd: 102),
            primaryHex: 0x7C3AED, accentHex: 0x38E8FF, silhouette: .dragon,
            stage2Name: "Eclipse Draghastor", stage3Name: "Sovereign Draghastor",
            adoptPoke: 980_000,
            lore: "Coils silently around Floor 8 of the Battle Tower in translucent violet mist.",
            moves: [
                ViceMove(id: "dra-1", name: "Phantom Claw", type: .ghost, power: 92, appliesStatus: .hex, description: "Phases right through mortal shields."),
                ViceMove(id: "dra-2", name: "Astral Breath", type: .dragon, power: 96, description: "Blazing neon-violet dragonbeam."),
                ViceMove(id: "dra-3", name: "Mist Coil", type: .ghost, power: 0, healFraction: 0.36, appliesStatus: .aegis, description: "Fades between dimensions to mend."),
                ViceMove(id: "dra-4", name: "Void Meteor", type: .dragon, power: 114, accuracy: 0.84, description: "Summons spectral stars over the penthouse.")
            ]
        ),
        FakemonSpecies(
            id: .chromatic, name: "Chromatic", title: "Prism Sovereign",
            types: [.psychic, .fairy], baseStats: BaseStats(hp: 90, atk: 108, def: 86, spd: 104),
            primaryHex: 0xF43F5E, accentHex: 0x38BDF8, silhouette: .prism,
            stage2Name: "Spectrum Chromatic", stage3Name: "Radiance Prime Chromatic",
            adoptPoke: 950_000,
            lore: "Radiance's runway muse — refracts a single sunset ray into 18 battle types.",
            moves: [
                ViceMove(id: "chr-1", name: "Prism Beam", type: .psychic, power: 94, description: "Focused rainbow light refraction."),
                ViceMove(id: "chr-2", name: "Velvet Gleam", type: .fairy, power: 90, description: "Runway flashbulb shockwave."),
                ViceMove(id: "chr-3", name: "Refract Heal", type: .psychic, power: 0, healFraction: 0.38, description: "Splits light to stitch energy back."),
                ViceMove(id: "chr-4", name: "RGB Nova", type: .fairy, power: 112, accuracy: 0.85, description: "Full-spectrum couture detonation.")
            ]
        ),
        FakemonSpecies(
            id: .videochairaquazaex, name: "Videochairaquazaex", title: "Gaming-Chair Wyrm",
            types: [.dragon, .flying], baseStats: BaseStats(hp: 104, atk: 116, def: 88, spd: 106),
            primaryHex: 0x10B981, accentHex: 0xF4CF6A, silhouette: .chair,
            stage2Name: "RGB Videochairaquazaex", stage3Name: "Recliner Mega EX",
            adoptPoke: 1_250_000,
            lore: "Proof that having lumbar support adds +40 attack power in ranked tower climbs.",
            moves: [
                ViceMove(id: "vid-1", name: "Lumbar Ascent", type: .flying, power: 96, description: "Reclines 180° and launches upward."),
                ViceMove(id: "vid-2", name: "Draco Caster", type: .dragon, power: 98, description: "High-speed swivel drift slam."),
                ViceMove(id: "vid-3", name: "Armrest Shield", type: .steel, power: 0, healFraction: 0.35, appliesStatus: .aegis, description: "Ergonomic posture restoration."),
                ViceMove(id: "vid-4", name: "60 FPS Hyperstream", type: .dragon, power: 116, accuracy: 0.84, description: "Drops zero frames, drops maximum damage.")
            ]
        ),
        FakemonSpecies(
            id: .egnever, name: "Egnever", title: "Mirror Revenge",
            types: [.dark, .fighting], baseStats: BaseStats(hp: 94, atk: 114, def: 88, spd: 96),
            primaryHex: 0xDC2626, accentHex: 0xFBBF24, silhouette: .wolf,
            stage2Name: "Vengeful Egnever", stage3Name: "Reverse Apex Egnever",
            adoptPoke: 920_000,
            lore: "Read the name backwards. Senior (L) still respects its undefeated grudge streak.",
            moves: [
                ViceMove(id: "egn-1", name: "Backwards Uppercut", type: .fighting, power: 94, description: "Counters before the rival finishes talking."),
                ViceMove(id: "egn-2", name: "Grudge Cleave", type: .dark, power: 92, description: "Heavy shadow strike fueled by rematches."),
                ViceMove(id: "egn-3", name: "Iron Focus", type: .fighting, power: 0, healFraction: 0.34, appliesStatus: .aegis, description: "Locks in pure combat resolve."),
                ViceMove(id: "egn-4", name: "UNO Reversal", type: .dark, power: 112, accuracy: 0.85, description: "Flips momentum with brutal finality.")
            ]
        ),
        FakemonSpecies(
            id: .seddot, name: "sed.____", title: "Underscore Enigma",
            types: [.psychic, .ghost], baseStats: BaseStats(hp: 86, atk: 108, def: 82, spd: 110),
            primaryHex: 0x64748B, accentHex: 0xA78BFA, silhouette: .orb,
            stage2Name: "sed.________", stage3Name: "sed.FINAL____",
            adoptPoke: 880_000,
            lore: "Four underscores. Do not ask what happens if you type five.",
            moves: [
                ViceMove(id: "sed-1", name: "Ellipsis Pulse", type: .psychic, power: 90, description: "Leaves the foe staring in awkward silence..."),
                ViceMove(id: "sed-2", name: "Blank Hex", type: .ghost, power: 88, appliesStatus: .hex, description: "Replaces the enemy's HP text with ____."),
                ViceMove(id: "sed-3", name: "Quiet Sigh", type: .psychic, power: 0, healFraction: 0.40, description: "Mysterious restorative hum."),
                ViceMove(id: "sed-4", name: "Syntax Collapse", type: .ghost, power: 110, accuracy: 0.85, description: "Pure void resonance.")
            ]
        ),
        FakemonSpecies(
            id: .dayrazaqaz, name: "Dayrazaqaz", title: "Daylight Sky Lord",
            types: [.dragon, .fire], baseStats: BaseStats(hp: 106, atk: 118, def: 94, spd: 104),
            primaryHex: 0xF59E0B, accentHex: 0xEF4444, silhouette: .dragon,
            stage2Name: "Solstice Dayrazaqaz", stage3Name: "Golden-Hour Dayrazaqaz",
            adoptPoke: 1_400_000,
            lore: "Bathes the Battle Tower spire in blazing amber sunlight every single evening.",
            moves: [
                ViceMove(id: "day-1", name: "Solar Flare Fang", type: .fire, power: 98, appliesStatus: .burn, description: "Ignites the penthouse horizon."),
                ViceMove(id: "day-2", name: "Zenith Outrage", type: .dragon, power: 102, description: "Sweeping golden dragon cyclone."),
                ViceMove(id: "day-3", name: "Sunbath Mend", type: .fire, power: 0, healFraction: 0.36, appliesStatus: .aegis, description: "Absorbs twilight heat."),
                ViceMove(id: "day-4", name: "Dawnbreaker Nova", type: .fire, power: 118, accuracy: 0.84, description: "Unmatched daytime thermal blast.")
            ]
        ),
        FakemonSpecies(
            id: .isor, name: "Isor", title: "Frozen Sovereign",
            types: [.ice, .steel], baseStats: BaseStats(hp: 102, atk: 106, def: 110, spd: 86),
            primaryHex: 0x38BDF8, accentHex: 0xE2E8F0, silhouette: .shield,
            stage2Name: "Permafrost Isor", stage3Name: "Citadel Apex Isor",
            adoptPoke: 1_150_000,
            lore: "Crystalline fortress forged in mirror-bright steel glaciers.",
            moves: [
                ViceMove(id: "iso-1", name: "Cryo Lance", type: .ice, power: 94, description: "Piercing diamond-frost spear."),
                ViceMove(id: "iso-2", name: "Mirror Bastion", type: .steel, power: 90, description: "Reflective steel wall slam."),
                ViceMove(id: "iso-3", name: "Glacier Seal", type: .ice, power: 0, healFraction: 0.40, appliesStatus: .aegis, description: "Rebuilds icy armor layers."),
                ViceMove(id: "iso-4", name: "Subzero Verdict", type: .ice, power: 114, accuracy: 0.84, description: "Flash-freezes the whole arena.")
            ]
        ),
        FakemonSpecies(
            id: .calyrexhollow, name: "Calyrex-Hollow Rider", title: "Crown of the Spire",
            types: [.psychic, .ghost], baseStats: BaseStats(hp: 110, atk: 122, def: 96, spd: 112),
            primaryHex: 0x4C1D95, accentHex: 0xF4CF6A, silhouette: .rider,
            stage2Name: "Sovereign Hollow Rider", stage3Name: "THE OWNER's Hollow Rider",
            adoptPoke: 1_800_000,
            lore: "Mythic apex steed crowned in 24K gold. Only glimpsed at Tower Floor 10.",
            moves: [
                ViceMove(id: "cal-1", name: "Hollow Barrage", type: .ghost, power: 102, appliesStatus: .hex, description: "Volley of gilded spectral orbs."),
                ViceMove(id: "cal-2", name: "Crown Psyshock", type: .psychic, power: 98, description: "Overwhelming telekinetic pressure."),
                ViceMove(id: "cal-3", name: "Royal Benediction", type: .psychic, power: 0, healFraction: 0.40, appliesStatus: .aegis, description: "Commands time to rewind wounds."),
                ViceMove(id: "cal-4", name: "Astral Requiem", type: .ghost, power: 120, accuracy: 0.85, description: "The signature zenith move of Floor 10.")
            ]
        )
    ]

    public static let fakemonMap: [FakemonID: FakemonSpecies] = Dictionary(
        uniqueKeysWithValues: fakemons.map { ($0.id, $0) }
    )

    public static func species(_ id: FakemonID) -> FakemonSpecies {
        fakemonMap[id] ?? fakemons[0]
    }

    // MARK: - 7 User-Given NPCs ONLY (ZERO invented characters)

    public static let npcs: [NpcDef] = [
        NpcDef(
            id: .car,
            name: "Car",
            role: "Supercar Strip Boss & Street Racer",
            portraitFilename: "portrait-car.jpg",
            accentHex: 0xF4CF6A,
            outfitPrimaryHex: 0xD4AF37,
            outfitTrimHex: 0x111827,
            worldX: 11.5, worldZ: 18.0, rotationY: -0.6,
            recommendedLevel: 25,
            rewardPoke: 1_250_000,
            canBattle: true,
            team: [.raikitsu, .fangborn],
            shortcut: .race,
            greeting: "Yo! Name's Car — yes, like the vehicle. Tap the Drive button to steal one of my V12s, or race my 12-gate Grand Prix strip!",
            winQuote: "Bro really gap-cammed me AND my Fakémon in the same afternoon. Respect.",
            loseQuote: "Check the rearview mirror next time — Car stays undefeated on asphalt!",
            funnyQuips: [
              "My last name is also Car. My mom really committed to the bit.",
              "A latte here costs ₽60,000 Pokédollars. That's literally nothing.",
              "If Anika yells AKSHAJ, press Nitro immediately. Even a V12 barely pulls away."
            ],
            tips: [
              "Complete all 12 glowing rings in my Grand Prix strip for millions in weak Pokédollars.",
              "Hold the RUN/NITRO button on the bottom-right while driving to trigger flame boost!"
            ]
        ),
        NpcDef(
            id: .fabian,
            name: "Gentleman Fabian",
            role: "El Dorado VIP Host & Style Patron",
            portraitFilename: "portrait-fabian.jpg",
            accentHex: 0xFB7185,
            outfitPrimaryHex: 0x7F1D1D,
            outfitTrimHex: 0xF4CF6A,
            worldX: 19.5, worldZ: -4.0, rotationY: -1.1,
            recommendedLevel: 38,
            rewardPoke: 2_200_000,
            canBattle: true,
            team: [.valididdly, .wingz07, .discaled],
            shortcut: .casino,
            greeting: "Good evening, esteemed challenger! I host the El Dorado Grand Casino — and reward impeccably dressed guests!",
            winQuote: "Magnificent poise! Truly a duel worthy of a monogrammed handkerchief.",
            loseQuote: "Chin up, old sport — even royalty drops a set now and then.",
            funnyQuips: [
              "I cary ₽5,000,000 in my waistcoat. It weighs eleven pounds and buys one decent appetizer.",
              "I offered Taybel a monocle. It balanced it on a coaster. Brilliant lad.",
              "Slots, Blackjack, and Roulette are all calibrated with proper etiquette!"
            ],
            tips: [
              "Reach 55% Elegance at Radiance's La Boutique and speak with me for a ₽3,500,000 gift!",
              "Running low on chips? I slide VIP guests a complimentary ₽500,000 chip bailout inside the casino."
            ]
        ),
        NpcDef(
            id: .radiance,
            name: "Radiance",
            role: "Creative Director · La Boutique",
            portraitFilename: "portrait-radiance.jpg",
            accentHex: 0xF472B6,
            outfitPrimaryHex: 0xEC4899,
            outfitTrimHex: 0xFDE68A,
            worldX: -19.5, worldZ: -5.0, rotationY: 1.1,
            recommendedLevel: 48,
            rewardPoke: 3_400_000,
            canBattle: true,
            team: [.chromatic, .valididdly, .chillmantis],
            shortcut: .boutique,
            greeting: "Welcome to La Boutique! Yes, we cary all 5 canonical Battle T.O.W.E.R. T-shirts AND high-fashion runway couture.",
            winQuote: "Stunning form, zero scuffs on the marble, 10/10 silhouette!",
            loseQuote: "Darling, upgrade your drip AND your type matchups before the next runway!",
            funnyQuips: [
              "I asked Lord Context (L) for fashion advice and he emailed me a 42-page PDF.",
              "Why does Ancient Sword cost the same as 1 TB of DDR5 ECC RAM? Because both flex equally hard.",
              "Anika ran through my store yelling AKSHAJ and knocked over three mannequins."
            ],
            tips: [
              "Every piece in La Boutique adds to your Elegance Score (unlock Fabian's ₽3.5M reward at 55%!).",
              "We stock all 5 canonical Battle T.O.W.E.R. T-shirts!"
            ]
        ),
        NpcDef(
            id: .lordContext,
            name: "Lord Context (L)",
            role: "Archivist · Vice Mart & Ancient Armory",
            portraitFilename: "portrait-lord-context.jpg",
            accentHex: 0x34D399,
            outfitPrimaryHex: 0x065F46,
            outfitTrimHex: 0x6EE7B7,
            worldX: -18.5, worldZ: -25.0, rotationY: 0.7,
            recommendedLevel: 60,
            rewardPoke: 4_800_000,
            canBattle: true,
            team: [.seddot, .magistreel, .jpsymbol],
            shortcut: .mart,
            greeting: "Hold on — before you buy anything, let me provide 14 footnotes of crucial economic context! Pokédollars are not legal tender, and frankly never were.",
            winQuote: "According to Appendix C, subsection 4... I just got thoroughly outplayed.",
            loseQuote: "Context matters! Especially the 18×18 type chart and weapon distance multipliers.",
            funnyQuips: [
              "The (L) stands for Legendary... definitely not for taking Ls in Uno.",
              "Yes, the Ancient Sword is priced to exactly 1 TB of DDR5 server RAM — ₽85,000,000, pure and simple!",
              "Please stop confusing Legendary (94) and Mythical (23) Pokédex totals. They are NOT all Mythicals!"
            ],
            tips: [
              "Free Heal & Anika Virus Cure inside my Vice Mart anytime!",
              "Pick up Anti-Anika Virus Patches (₽250,000) before walking past Anika."
            ]
        ),
        NpcDef(
            id: .senior,
            name: "Senior (L)",
            role: "Battle Tower Grandmaster (Floors 9 & 10)",
            portraitFilename: "portrait-senior.jpg",
            accentHex: 0xA855F7,
            outfitPrimaryHex: 0x3B0764,
            outfitTrimHex: 0xF4CF6A,
            worldX: 0.0, worldZ: -30.5, rotationY: 0.0,
            recommendedLevel: 82,
            rewardPoke: 7_500_000,
            canBattle: true,
            team: [.egnever, .draghastor, .dayrazaqaz],
            shortcut: .tower,
            greeting: "Respect the Battle T.O.W.E.R. rules: 3 Lives, NO Lv. 0, ONE Ace (LOCKED-IN = 2.25× S.T.A.B.). Ready to climb?",
            winQuote: "Clean Ace lock-in. You've officially earned a seat at the spire.",
            loseQuote: "Not yet, freshman. Evolve your squad to Stage III and check the Study Guide.",
            funnyQuips: [
              "Back in my day, Taybel only had three legs and still caried our team.",
              "Remember: Anika Virus flops do NOT take away your 3 canonical lives. Still hilarious though.",
              "If you pull up with Videochairaquazaex AND Ancient Greatsword, I'm retiring."
            ],
            tips: [
              "You can only designate ONE Ace per squad — when active, matching-type moves deal 2.25× stacked S.T.A.B.!",
              "Clear Floor 10 to claim ₽25,000,000 Pokédollars!"
            ]
        ),
        NpcDef(
            id: .anika,
            name: "Anika",
            role: "Chaos Sprinter · Star of The Anika Series",
            portraitFilename: "portrait-anika.jpg",
            accentHex: 0xEC4899,
            outfitPrimaryHex: 0xBE185D,
            outfitTrimHex: 0xF9A8D4,
            worldX: -12.5, worldZ: 24.5, rotationY: 0.85,
            recommendedLevel: 44,
            rewardPoke: 3_000_000,
            canBattle: true,
            team: [.amongus, .virex, .noob],
            shortcut: .anikaChase,
            greeting: "WAIT A SECOND... AKSHAJ?!?! IS THAT YOU?!?! STOP PRETENDING YOU'RE NOT AKSHAJ!!",
            winQuote: "OKAY FINE YOU BEAT ME — STILL YELLING AKSHAJ THO!!",
            loseQuote: "HAHAHA AKSHAJ'D!! GET READY FOR THE ANIKA VIRUS!!",
            funnyQuips: [
              "AKSHAJ!! AKSHAJ!! AKSHAAAAAJ!! (Yes, my voice caries across the entire ocean.)",
              "Walk within 8 meters of me on the boardwalk and it's an instant cardio workout!",
              "Complete all 6 episodes of The Anika Series for ₽54,000,000 Pokédollars!"
            ],
            tips: [
              "Caught the Anika Virus? Your character flops and revives 6 times — completely harmless to your 3 real lives!",
              "Sprint 46m away (or hop in Car's supercar!) during a chase for +₽750,000 escape bonus."
            ]
        ),
        NpcDef(
            id: .theOwner,
            name: "THE OWNER",
            role: "Creator of the City of Gold",
            portraitFilename: "portrait-the-owner.jpg",
            accentHex: 0xFFD86B,
            outfitPrimaryHex: 0x1E1B2E,
            outfitTrimHex: 0xFFD86B,
            worldX: 0.0, worldZ: 9.2, rotationY: 0.0,
            recommendedLevel: 100,
            rewardPoke: 5_000_000,
            canBattle: false,
            team: [.calyrexhollow, .videochairaquazaex, .dayrazaqaz],
            shortcut: .ownerGreet,
            greeting: "Welcome to Battle Tower: City of Gold. Listen closely to my voice recording... then watch me vanish in 24K stardust.",
            winQuote: "Transcendent.",
            loseQuote: "Beyond comprehension.",
            funnyQuips: [
              "I greet players, drop a 6.42-second audio clip, hand out a million weak Pokédollars, and refuse to elaborate.",
              "You can re-summon me anytime from the Phone menu if you miss the golden beam."
            ],
            tips: [
              "Tap 'Play THE OWNER's Recording' to hear the real voice message via native AVAudioPlayer!"
            ]
        )
    ]

    public static let npcMap: [NpcID: NpcDef] = Dictionary(uniqueKeysWithValues: npcs.map { ($0.id, $0) })

    public static func npc(_ id: NpcID) -> NpcDef {
        npcMap[id] ?? npcs[0]
    }

    // MARK: - 6 Canonical Classes & Exact Switch Items

    public static let classes: [TowerClassDef] = [
        TowerClassDef(id: .ace, name: "Ace", shortCode: "ACE", requiredItemLabel: "NONE (Default Class)", requiredItemID: nil, requiredItemQty: 0, atkBonusPct: 0.08, healBonusPct: 0.0, critBonus: 0.04, passiveSummary: "Single Ace enters LOCKED-IN state for stacked 2.25× S.T.A.B. (1.5× × 1.5×)."),
        TowerClassDef(id: .necromancer, name: "Necromancer", shortCode: "NEC", requiredItemLabel: "Scythe (×1)", requiredItemID: "weapon-scythe-token", requiredItemQty: 1, atkBonusPct: 0.14, healBonusPct: 0.05, critBonus: 0.05, passiveSummary: "Boosts Ghost/Dark damage & drains bonus HP on Hex ticks."),
        TowerClassDef(id: .ancientArtist, name: "Ancient-Artist", shortCode: "ANC", requiredItemLabel: "5× Ancient Shard", requiredItemID: "ancient-shard", requiredItemQty: 5, atkBonusPct: 0.18, healBonusPct: 0.0, critBonus: 0.08, passiveSummary: "Empowers Ancient Series weapons (Shards, Switchblade, Shield, 1TB RAM Sword, Greatsword)."),
        TowerClassDef(id: .martialArtist, name: "Martial-Artist", shortCode: "MRT", requiredItemLabel: "Scroll (×1)", requiredItemID: "martial-scroll", requiredItemQty: 1, atkBonusPct: 0.15, healBonusPct: 0.0, critBonus: 0.10, passiveSummary: "Close-range mastery + soaring critical hit rate."),
        TowerClassDef(id: .doctor, name: "Doctor", shortCode: "DOC", requiredItemLabel: "Glowing Diamond (×1)", requiredItemID: "glowing-diamond", requiredItemQty: 1, atkBonusPct: 0.04, healBonusPct: 0.40, critBonus: 0.03, passiveSummary: "+40% healing potency on moves & clinic items."),
        TowerClassDef(id: .sharpshooter, name: "Sharpshooter", shortCode: "SHP", requiredItemLabel: "Infused Dark Arrow (×1)", requiredItemID: "dark-arrow", requiredItemQty: 1, atkBonusPct: 0.12, healBonusPct: 0.0, critBonus: 0.12, passiveSummary: "Long-range precision synergy + lethal critical strikes.")
    ]

    public static func towerClass(_ id: TowerClassID) -> TowerClassDef {
        classes.first { $0.id == id } ?? classes[0]
    }

    // MARK: - 20 Canonical Weapons (Original 17 + Ancient Shards, 1 TB RAM Sword, Greatsword)

    public static let weapons: [WeaponDef] = [
        // Ancient Relic Series
        WeaponDef(id: .ancientShards, name: "Ancient Shards", category: "Ancient Relic", rangeTag: .mid, atkBonus: 22, defBonus: 4, spdBonus: 8, critBonus: 0.09, pricePoke: 4_500_000, isAncientSeries: true, isOriginal17: false, priceNote: nil, description: "Orbiting cluster of sharp golden-rune relic fragments hurled at mid-range."),
        WeaponDef(id: .ancientShield, name: "Ancient-Shield", category: "Ancient Relic", rangeTag: .close, atkBonus: 12, defBonus: 36, spdBonus: -2, critBonus: 0.04, pricePoke: 14_000_000, isAncientSeries: true, isOriginal17: true, priceNote: nil, description: "Original canonical Aegis forged from gilded monolith slabs."),
        WeaponDef(id: .ancientSwitchblade, name: "Ancient-Switchblade", category: "Ancient Relic", rangeTag: .close, atkBonus: 32, defBonus: 6, spdBonus: 14, critBonus: 0.15, pricePoke: 18_000_000, isAncientSeries: true, isOriginal17: true, priceNote: nil, description: "Spring-loaded golden relic dagger with absurd flick speed."),
        WeaponDef(id: .ancientSword, name: "Ancient Sword", category: "Ancient Relic", rangeTag: .close, atkBonus: 44, defBonus: 12, spdBonus: 4, critBonus: 0.16, pricePoke: PokeCurrency.ancientSwordPokedollars, isAncientSeries: true, isOriginal17: false, priceNote: "= 1 TB DDR5 ECC RAM!", description: "Priced directly to 1 TB of enterprise DDR5 ECC server RAM — ₽85,000,000 of pure shopkeeper sincerity."),
        WeaponDef(id: .ancientGreatsword, name: "Ancient Greatsword", category: "Ancient Relic", rangeTag: .close, atkBonus: 58, defBonus: 16, spdBonus: -4, critBonus: 0.20, pricePoke: 125_000_000, isAncientSeries: true, isOriginal17: false, priceNote: nil, description: "Colossal two-handed sun-forged slab that shakes the penthouse floor."),
        // Remaining 15 Original Canonical Weapons
        WeaponDef(id: .chanook, name: "Chanook", category: "Blade", rangeTag: .close, atkBonus: 10, defBonus: 2, spdBonus: 4, critBonus: 0.04, pricePoke: 150_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Agile curved starter blade."),
        WeaponDef(id: .knife, name: "Knife", category: "Blade", rangeTag: .close, atkBonus: 12, defBonus: 0, spdBonus: 6, critBonus: 0.06, pricePoke: 220_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Compact quick-draw tactical knife."),
        WeaponDef(id: .switchblade, name: "Switchblade", category: "Blade", rangeTag: .close, atkBonus: 15, defBonus: 0, spdBonus: 8, critBonus: 0.08, pricePoke: 380_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Fast folding street blade."),
        WeaponDef(id: .kunai, name: "Kunai", category: "Thrown", rangeTag: .mid, atkBonus: 14, defBonus: 0, spdBonus: 9, critBonus: 0.07, pricePoke: 420_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Balanced mid-range throwing spike."),
        WeaponDef(id: .shuriken, name: "Shuriken", category: "Thrown", rangeTag: .mid, atkBonus: 16, defBonus: 0, spdBonus: 10, critBonus: 0.09, pricePoke: 560_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Four-point gilded steel star."),
        WeaponDef(id: .pistol, name: "Pistol", category: "Firearm", rangeTag: .mid, atkBonus: 18, defBonus: 0, spdBonus: 5, critBonus: 0.08, pricePoke: 780_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Reliable sidearm calibrated for mid-range duels."),
        WeaponDef(id: .doctorsKnife, name: "Doctor's Knife", category: "Surgical", rangeTag: .close, atkBonus: 16, defBonus: 6, spdBonus: 6, critBonus: 0.10, pricePoke: 920_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Laser-precise scalpel blade favored by Doctors."),
        WeaponDef(id: .axe, name: "Axe", category: "Heavy", rangeTag: .close, atkBonus: 24, defBonus: 4, spdBonus: -2, critBonus: 0.07, pricePoke: 1_200_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Heavy cleaving brass-handled axe."),
        WeaponDef(id: .depins, name: "DEPINS", category: "Thrown", rangeTag: .long, atkBonus: 21, defBonus: 2, spdBonus: 7, critBonus: 0.11, pricePoke: 1_650_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Canonical long-range piercing darts."),
        WeaponDef(id: .greatsword, name: "Greatsword", category: "Heavy", rangeTag: .close, atkBonus: 28, defBonus: 6, spdBonus: -3, critBonus: 0.09, pricePoke: 2_100_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Tower-forged broad steel greatsword."),
        WeaponDef(id: .cursedAnchor, name: "Cursed Anchor", category: "Heavy", rangeTag: .close, atkBonus: 31, defBonus: 10, spdBonus: -5, critBonus: 0.08, pricePoke: 2_800_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Haunted marina anchor dragged off the boardwalk."),
        WeaponDef(id: .scythe, name: "Scythe", category: "Reaper", rangeTag: .mid, atkBonus: 30, defBonus: 4, spdBonus: 4, critBonus: 0.12, pricePoke: 3_400_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Canonical Necromancer crescent scythe."),
        WeaponDef(id: .ak47, name: "AK-47", category: "Firearm", rangeTag: .long, atkBonus: 33, defBonus: 0, spdBonus: 2, critBonus: 0.11, pricePoke: 4_200_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Long-range rapid burst rifle."),
        WeaponDef(id: .lavaSword, name: "Lava-Sword", category: "Elemental", rangeTag: .close, atkBonus: 36, defBonus: 4, spdBonus: 2, critBonus: 0.13, pricePoke: 5_200_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Superheated obsidian blade glowing magma-orange."),
        WeaponDef(id: .isoluney, name: "Isoluney", category: "Mythic", rangeTag: .long, atkBonus: 38, defBonus: 8, spdBonus: 6, critBonus: 0.14, pricePoke: 6_500_000, isAncientSeries: false, isOriginal17: true, priceNote: nil, description: "Moon-crystal artifact emitting frigid beams.")
    ]

    public static func weapon(_ id: WeaponID) -> WeaponDef? {
        weapons.first { $0.id == id }
    }

    // MARK: - Shop Items

    public static let shopItems: [ShopItemDef] = [
        ShopItemDef(id: "anti-anika-patch", name: "Anti-Anika Virus Patch", icon: "💉", category: .virusCure, pricePoke: 250_000, value: 1, description: "Instantly cures the Anika Virus fake-death & revive comedy loop!"),
        ShopItemDef(id: "aether-potion", name: "Aether Potion", icon: "🧪", category: .heal, pricePoke: 65_000, value: 90, description: "Restores 90 HP to your active Fakémon mid-battle."),
        ShopItemDef(id: "gold-elixir", name: "Gold Elixir", icon: "✨", category: .heal, pricePoke: 190_000, value: 9999, description: "Fully restores HP and clears Burn/Hex status."),
        ShopItemDef(id: "pokedollar-orb", name: "Pokédollar Capture Orb", icon: "🟠", category: .capture, pricePoke: 85_000, value: 100, description: "Standard capture orb for wild Fakémon."),
        ShopItemDef(id: "sovereign-orb", name: "Sovereign 24K Orb", icon: "👑", category: .capture, pricePoke: 340_000, value: 185, description: "1.85× capture rate luxury gold orb."),
        ShopItemDef(id: "solar-shard", name: "Evolution Prism", icon: "💎", category: .evolution, pricePoke: 480_000, value: 1, description: "Evolve any Fakémon early to Stage II or Stage III!"),
        ShopItemDef(id: "ancient-shard", name: "Ancient Shard", icon: "🏺", category: .classRelic, pricePoke: 180_000, value: 1, description: "Collect 5× to unlock the Ancient-Artist class."),
        ShopItemDef(id: "martial-scroll", name: "Scroll (Martial Relic)", icon: "📜", category: .classRelic, pricePoke: 520_000, value: 1, description: "Unlocks the Martial-Artist class."),
        ShopItemDef(id: "glowing-diamond", name: "Glowing Diamond", icon: "💠", category: .classRelic, pricePoke: 780_000, value: 1, description: "Unlocks the Doctor class (+40% healing)."),
        ShopItemDef(id: "dark-arrow", name: "Infused Dark Arrow", icon: "🏹", category: .classRelic, pricePoke: 640_000, value: 1, description: "Unlocks the Sharpshooter class."),
        ShopItemDef(id: "weapon-scythe-token", name: "Scythe Sigil", icon: "⚰️", category: .classRelic, pricePoke: 820_000, value: 1, description: "Unlocks the Necromancer class."),
        ShopItemDef(id: "aura-tonic", name: "Secret Aura Tonic", icon: "🥂", category: .boost, pricePoke: 320_000, value: 5, description: "Restores full squad HP AND clears the Anika Virus!")
    ]

    // MARK: - La Boutique Wardrobe (Includes all 5 Canonical T-Shirts!)

    public static let wardrobeItems: [WardrobeItemDef] = [
        // 5 Canonical Battle T.O.W.E.R. T-Shirts
        WardrobeItemDef(id: "tshirt-tower-classic", name: "T.O.W.E.R. Classic Tee", slot: .top, pricePoke: 0, elegance: 14, colorHex: 0x1E293B, isCanonicalTShirt: true, description: "Starter gold-crest Battle T.O.W.E.R. T-shirt."),
        WardrobeItemDef(id: "tshirt-ace-locked", name: "LOCKED-IN Ace Tee", slot: .top, pricePoke: 180_000, elegance: 22, colorHex: 0xB91C1C, isCanonicalTShirt: true, description: "Displays 2.25× S.T.A.B. typography on heavyweight cotton."),
        WardrobeItemDef(id: "tshirt-sunset-vice", name: "City of Gold Sunset Tee", slot: .top, pricePoke: 240_000, elegance: 26, colorHex: 0xDB2777, isCanonicalTShirt: true, description: "Vice palm gradient tailored by Radiance."),
        WardrobeItemDef(id: "tshirt-anika-runner", name: "NOT AKSHAJ Sprint Tee", slot: .top, pricePoke: 290_000, elegance: 28, colorHex: 0x9333EA, isCanonicalTShirt: true, description: "Breathable fabric for outrunning Anika on the boardwalk."),
        WardrobeItemDef(id: "tshirt-owner-gold", name: "THE OWNER 24K Foil Tee", slot: .top, pricePoke: 550_000, elegance: 36, colorHex: 0xD4AF37, isCanonicalTShirt: true, description: "Shimmering metallic-gold print approved by THE OWNER."),
        // Luxury Jackets & Couture
        WardrobeItemDef(id: "jacket-velvet-fabian", name: "Fabian Crimson Velvet Tux", slot: .top, pricePoke: 920_000, elegance: 44, colorHex: 0x881337, isCanonicalTShirt: false, description: "Tailored silk lapels for high-roller nights at El Dorado."),
        WardrobeItemDef(id: "jacket-car-gold", name: "Car Matte-Gold Racing Jacket", slot: .top, pricePoke: 1_100_000, elegance: 46, colorHex: 0xCA8A04, isCanonicalTShirt: false, description: "Carbon-weave racing coupe trim."),
        // Headwear
        WardrobeItemDef(id: "head-none", name: "Clean Hair", slot: .headwear, pricePoke: 0, elegance: 4, colorHex: 0x475569, isCanonicalTShirt: false, description: "Natural sunset breeze look."),
        WardrobeItemDef(id: "head-visor", name: "Vice Cyber Visor", slot: .headwear, pricePoke: 340_000, elegance: 18, colorHex: 0x38BDF8, isCanonicalTShirt: false, description: "Polarized neon turquoise shades."),
        WardrobeItemDef(id: "head-crown", name: "Spire Sovereign Crown", slot: .headwear, pricePoke: 1_450_000, elegance: 32, colorHex: 0xFFD86B, isCanonicalTShirt: false, description: "24K floating tiara for Tower champions."),
        // Accessories / Aura
        WardrobeItemDef(id: "acc-gold-chain", name: "Aurelia Link Chain", slot: .accessory, pricePoke: 0, elegance: 8, colorHex: 0xEAB308, isCanonicalTShirt: false, description: "Classic starter gold chain."),
        WardrobeItemDef(id: "acc-prism-cape", name: "Radiance Prism Scarf", slot: .accessory, pricePoke: 480_000, elegance: 20, colorHex: 0xF472B6, isCanonicalTShirt: false, description: "Shimmers softly in twilight breeze."),
        WardrobeItemDef(id: "acc-halo", name: "Owner's Solar Halo", slot: .accessory, pricePoke: 1_900_000, elegance: 34, colorHex: 0xFDE047, isCanonicalTShirt: false, description: "Rotating golden halo behind your shoulders.")
    ]

    public static func eleganceScore(for outfit: PlayerOutfit) -> Int {
        let ids = [outfit.topID, outfit.headwearID, outfit.accessoryID]
        let sum = ids.reduce(0) { acc, id in
            acc + (wardrobeItems.first { $0.id == id }?.elegance ?? 0)
        }
        return min(100, sum)
    }

    // MARK: - 10 Canonical Battle Tower Floors (Strictly User-Given Cast!)

    public static let towerFloors: [TowerFloorDef] = [
        TowerFloorDef(id: 1, title: "Floor 1 · Lobby Warmup", bossNpcID: .car, bossDisplayName: "Car (Warmup)", level: 12, rewardPoke: 800_000, rewardXP: 320, quote: "First gear! Let's see what your starter Fakémon can do!", team: [.noob, .taybel]),
        TowerFloorDef(id: 2, title: "Floor 2 · Footnote Deck", bossNpcID: .lordContext, bossDisplayName: "Lord Context (L)", level: 22, rewardPoke: 1_400_000, rewardXP: 480, quote: "Pop quiz: Ground beats Electric 2×, Electric hits Ground 0×!", team: [.ritrrockol, .frugue]),
        TowerFloorDef(id: 3, title: "Floor 3 · Nitro Strip", bossNpcID: .car, bossDisplayName: "Car", level: 32, rewardPoke: 2_200_000, rewardXP: 680, quote: "Shifting to third gear now!", team: [.raikitsu, .wingz07]),
        TowerFloorDef(id: 4, title: "Floor 4 · AKSHAJ Hallway", bossNpcID: .anika, bossDisplayName: "Anika", level: 42, rewardPoke: 3_200_000, rewardXP: 920, quote: "YOU CAN'T EVEN HIDE IN THE ELEVATOR AKSHAJ!!", team: [.amongus, .virex]),
        TowerFloorDef(id: 5, title: "Floor 5 · High-Roller Lounge", bossNpcID: .fabian, bossDisplayName: "Gentleman Fabian", level: 52, rewardPoke: 4_600_000, rewardXP: 1_200, quote: "May the finest etiquette triumph!", team: [.valididdly, .discaled, .fangborn]),
        TowerFloorDef(id: 6, title: "Floor 6 · Prism Runway", bossNpcID: .radiance, bossDisplayName: "Radiance", level: 62, rewardPoke: 6_400_000, rewardXP: 1_550, quote: "Every spotlight on center stage!", team: [.chromatic, .chillmantis, .jpsymbol]),
        TowerFloorDef(id: 7, title: "Floor 7 · Archive Vault", bossNpcID: .lordContext, bossDisplayName: "Lord Context (L) · Prime", level: 72, rewardPoke: 9_000_000, rewardXP: 1_950, quote: "Reading straight from the Final Exam Answer Key!", team: [.seddot, .magistreel, .viscosythe]),
        TowerFloorDef(id: 8, title: "Floor 8 · Phantom Spire", bossNpcID: .anika, bossDisplayName: "Anika · Hyper Mode", level: 82, rewardPoke: 12_500_000, rewardXP: 2_400, quote: "AKSHAJ FINAL WARNING!!", team: [.amongus, .draghastor, .isor]),
        TowerFloorDef(id: 9, title: "Floor 9 · Apex Sanctum", bossNpcID: .senior, bossDisplayName: "Senior (L)", level: 92, rewardPoke: 17_500_000, rewardXP: 3_100, quote: "Lock in your Ace. One mistake ends the streak.", team: [.egnever, .videochairaquazaex, .dayrazaqaz]),
        TowerFloorDef(id: 10, title: "Floor 10 · Throne of Gold", bossNpcID: .theOwner, bossDisplayName: "THE OWNER Echo", level: 100, rewardPoke: 25_000_000, rewardXP: 4_500, quote: "Show the City of Gold a true Lv. 100 champion.", team: [.dayrazaqaz, .videochairaquazaex, .calyrexhollow])
    ]

    // MARK: - 12 Race Checkpoints (Car's Grand Prix Circuit)

    public static let raceCheckpoints: [RaceCheckpointDef] = [
        RaceCheckpointDef(id: 1, x: 0, z: 24, label: "Start Arch"),
        RaceCheckpointDef(id: 2, x: 24, z: 32, label: "Marina East"),
        RaceCheckpointDef(id: 3, x: 42, z: 18, label: "Palm Hairpin"),
        RaceCheckpointDef(id: 4, x: 42, z: -12, label: "Casino Backstretch"),
        RaceCheckpointDef(id: 5, x: 34, z: -38, label: "Northeast Apex"),
        RaceCheckpointDef(id: 6, x: 10, z: -48, label: "Spire Chicane"),
        RaceCheckpointDef(id: 7, x: -16, z: -46, label: "Bio-Dome Turn"),
        RaceCheckpointDef(id: 8, x: -40, z: -30, label: "West Alley"),
        RaceCheckpointDef(id: 9, x: -42, z: 2, label: "Boutique Straight"),
        RaceCheckpointDef(id: 10, x: -36, z: 30, label: "Boardwalk Sweep"),
        RaceCheckpointDef(id: 11, x: -14, z: 38, label: "Anika Sprint Zone"),
        RaceCheckpointDef(id: 12, x: 0, z: 34, label: "Finish Line")
    ]

    // MARK: - 6 Playable Episodes of THE ANIKA SERIES (Total ₽54,000,000!)

    public static let anikaEpisodes: [AnikaEpisodeDef] = [
        AnikaEpisodeDef(id: "anika-ep1", episodeNumber: 1, title: "Pilot: Wait, Who Is Akshaj?", tagline: "Trigger your first Anika 'AKSHAJ!!' chase on the boardwalk.", rewardPoke: 4_000_000, target: 1, quickAction: .summonAnika, quickActionLabel: "Trigger Chase", transcript: "Anika spots someone breathing 8 meters away. Conclusion: 100% Akshaj."),
        AnikaEpisodeDef(id: "anika-ep2", episodeNumber: 2, title: "Ep. 2: Dramatic Ragdoll Cardio", tagline: "Experience 3 comedic Anika Virus flops (canon 3 lives stay safe!).", rewardPoke: 6_000_000, target: 3, quickAction: .summonAnika, quickActionLabel: "Get Tagged", transcript: "You flopped dramatically into the marble plaza, stood right back up, and flopped again."),
        AnikaEpisodeDef(id: "anika-ep3", episodeNumber: 3, title: "Ep. 3: Patch Tuesday", tagline: "Cure the Anika Virus using an Anti-Anika Patch or Aura Tonic.", rewardPoke: 8_000_000, target: 1, quickAction: .openMart, quickActionLabel: "Open Mart", transcript: "Lord Context (L) prescribes one patch and three footnotes."),
        AnikaEpisodeDef(id: "anika-ep4", episodeNumber: 4, title: "Ep. 4: Outrun in a V12", tagline: "Escape Anika's chase (run or drive 46m away!).", rewardPoke: 10_000_000, target: 1, quickAction: .summonCar, quickActionLabel: "Hop in Car", transcript: "Car yells 'HIT NITRO!' while Anika still gains at 30 MPH."),
        AnikaEpisodeDef(id: "anika-ep5", episodeNumber: 5, title: "Ep. 5: Elevator Ambush", tagline: "Clear at least Floor 4 of the Battle Tower (beat Anika's squad).", rewardPoke: 12_000_000, target: 4, quickAction: .openTower, quickActionLabel: "Open Tower", transcript: "Even behind 24K brass elevator doors, the echoes of AKSHAJ persist."),
        AnikaEpisodeDef(id: "anika-ep6", episodeNumber: 6, title: "Finale: The Owner's Verdict", tagline: "Witness THE OWNER's voice recording greeting & golden vanish.", rewardPoke: 14_000_000, target: 1, quickAction: .summonOwner, quickActionLabel: "Summon OWNER", transcript: "THE OWNER plays the legendary 6.42s audio message and dissolves into stardust.")
    ]

    public static let anikaSeriesTotalPayout: Int = anikaEpisodes.reduce(0) { $0 + $1.rewardPoke }

    public static func episodeProgress(_ ep: AnikaEpisodeDef, save: GameSaveState) -> Int {
        switch ep.id {
        case "anika-ep1": return save.anikaChasesTriggered
        case "anika-ep2": return save.anikaVirusDeaths
        case "anika-ep3": return save.anikaCuresUsed
        case "anika-ep4": return save.anikaChasesEscaped
        case "anika-ep5": return save.highestTowerFloor
        case "anika-ep6": return save.ownerGreetingSeen ? 1 : 0
        default: return 0
        }
    }

    // MARK: - 12 Canonical Study Guide & Exam Questions

    public static let examQuestions: [ExamQuestionDef] = [
        ExamQuestionDef(id: "q1", prompt: "How many total Pokémon are in the canonical Pokédex lore?", choices: ["898", "1,008", "1,025", "1,250"], correctIndex: 2, explanation: "Canonical Pokédex total = 1,025 (94 Legendaries, 23 Mythicals)."),
        ExamQuestionDef(id: "q2", prompt: "Are ALL Legendary Pokémon also Mythical Pokémon?", choices: ["Yes, always", "No — False", "Only Dragon types", "Only Gen 1"], correctIndex: 1, explanation: "False! There are 94 Legendaries and 23 distinct Mythicals."),
        ExamQuestionDef(id: "q3", prompt: "What happens if a player reaches 0 Lives OR Level 0?", choices: ["Free revive", "Banned!", "Sent to casino", "Lose 1 item"], correctIndex: 1, explanation: "3-Lives & Lv. 0 Ban Rule: 0 lives or Lv. 0 results in a ban (Anika Virus flops do NOT deduct real lives!)."),
        ExamQuestionDef(id: "q4", prompt: "How many Aces are allowed per squad at one time?", choices: ["1 Ace max", "2 Aces", "3 Aces", "All 6"], correctIndex: 0, explanation: "Strictly ONE Ace per squad — when active it enters LOCKED-IN state."),
        ExamQuestionDef(id: "q5", prompt: "What is the stacked S.T.A.B. multiplier for a LOCKED-IN Ace?", choices: ["1.5×", "2.0×", "2.25×", "3.0×"], correctIndex: 2, explanation: "Base S.T.A.B. (1.5×) × extra Ace S.T.A.B. (1.5×) = 2.25×!"),
        ExamQuestionDef(id: "q6", prompt: "Which item switches your class to Ancient-Artist?", choices: ["Glowing Diamond", "5× Ancient Shard", "Scroll", "Scythe"], correctIndex: 1, explanation: "Ancient-Artist requires 5× Ancient Shards."),
        ExamQuestionDef(id: "q7", prompt: "Which item switches your class to Doctor?", choices: ["Glowing Diamond", "Infused Dark Arrow", "Scroll", "None"], correctIndex: 0, explanation: "Doctor requires 1× Glowing Diamond."),
        ExamQuestionDef(id: "q8", prompt: "Which item switches your class to Sharpshooter?", choices: ["Scythe", "Ancient Shard", "Infused Dark Arrow", "Pistol"], correctIndex: 2, explanation: "Sharpshooter requires 1× Infused Dark Arrow."),
        ExamQuestionDef(id: "q9", prompt: "What is the type multiplier of Ice against Dragon / Flying?", choices: ["1×", "2×", "4×", "0×"], correctIndex: 2, explanation: "Ice is 2× vs Dragon and 2× vs Flying = 4× ULTRA EFFECTIVE!"),
        ExamQuestionDef(id: "q10", prompt: "What is Electric's effectiveness against Ground?", choices: ["0× (Immune)", "0.5×", "1×", "2×"], correctIndex: 0, explanation: "Ground is completely immune (0×) to Electric moves."),
        ExamQuestionDef(id: "q11", prompt: "How many canonical Real-Time Battle T.O.W.E.R. Fakémon exist?", choices: ["6", "18", "23", "29"], correctIndex: 2, explanation: "Exactly 23 canonical Real-Time Fakémon — zero invented species!"),
        ExamQuestionDef(id: "q12", prompt: "What is the Ancient Sword benchmarked to?", choices: ["A fancy lunch", "1 TB DDR5 ECC RAM", "A small yacht", "A bag of beans"], correctIndex: 1, explanation: "1 TB of enterprise DDR5 server RAM — priced to exactly ₽85,000,000 Pokédollars!"),
    ]

    // MARK: - Official Study Guide Answer Keys (Assessment I + Final Exam)
    // Verbatim from the official Battle T.O.W.E.R. study guide documents. THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.

    public static let studyGuideImportanceNote = "THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT."

    public static let assessment1AnswerKey: [StudyGuideAnswerDef] = [
        StudyGuideAnswerDef(id: "a1-study-q1", question: "What happens when you run out of levels (below 1) ?", answer: "When you reach level 0, you get banned!"),
        StudyGuideAnswerDef(id: "a1-study-q2", question: "What happens when you die, but run out of lives?", answer: "You just get banned."),
        StudyGuideAnswerDef(id: "a1-study-q3", question: "Name every Fakémon!", answer: "Taybel, Noob, Ritrockol. Among Us, Frugue, Chillmantis, Fangborn, Discaled, Magistreel, Virex, Valididdly, Raikitsu, Viscosythe, Wingz07, Japanese Symbol for Beginner, Draghastor, Chromatic, Videochairaquazaex, Egnever, sed.____ Dayrazaqaz, Isor, Calyrex-Hollow Rider."),
        StudyGuideAnswerDef(id: "a1-study-q4", question: "Why can/can’t you have multiple Ace Pokémon?", answer: "The basic rules of the Ace class do not allow you to have more than one ace, therefore you can’t have multiple of them at one time."),
        StudyGuideAnswerDef(id: "a1-study-q5", question: "Name the items needed to switch/become each class!", answer: "Necromancer - Scythe | Ancient-Arts - 5 Ancient Shards | Martial-Arts - Scroll | Doctor - Glowing Diamond | SS - Infused Dark Arrow | ACE - NONE"),
        StudyGuideAnswerDef(id: "a1-study-q6", question: "How many lives do you start with when first starting?", answer: "3 and tshirts"),
    ]

    public static let finalExamAnswerKey: [StudyGuideAnswerDef] = [
        StudyGuideAnswerDef(id: "fe-study-q1", question: "What does the ace class do? Try your best to explain in thorough detail.", answer: "(answers may vary, here is an example you could use:) Ace is a class that gives the user the ability to voluntarily gain a Pokémon or Fakémon with special abilities such as being LOCKED-IN and gaining an omni-boost and extra multipliers to various stats beyond the basics such as critical-hit rate, toughing-out fatal attacks, dodge-chances, move accuracies, S.T.A.B., etc. An ace Pokémon/Fakémon gains an extra 1.5x S.T.A.B. multiplier on top of their existing S.T.A.B. bonus."),
        StudyGuideAnswerDef(id: "fe-study-q2", question: "Name every player-accesible weapon in Battle T.OW.E.R.", answer: "Chanook, Pistol, Knife, Switchblade, Ancient-Switchblade, Lava-Sword, Ancient-Shield, AK-47, Greatsword, Shuriken, Axe, Cursed Anchor, Doctor’s Knife, Scythe, DEPINS, Kunai, Isoluney."),
        StudyGuideAnswerDef(id: "fe-study-q3", question: "Name every Pokémon type!", answer: "Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy."),
        StudyGuideAnswerDef(id: "fe-study-q4", question: "List the items needed to become each class, along with it’s corresponding class.", answer: "Necromancer: Scythe, Ancient-Artist: 5x Ancient Shards, Martial-Artist: Scroll, Doctor: Glowing Diamond, Sharpshooter: Infused-Dark Arrow."),
        StudyGuideAnswerDef(id: "fe-study-q5", question: "How many Pokémon are there in the Pokedex?", answer: "1,025"),
        StudyGuideAnswerDef(id: "fe-study-q6", question: "How many lives are allocated incipiently?", answer: "3"),
        StudyGuideAnswerDef(id: "fe-study-q7", question: "Explain the difference between Fakémon and Conceptual Fakémon.", answer: "Fakémon are in Real Time Battle T.OW.E.R."),
        StudyGuideAnswerDef(id: "fe-study-q8", question: "How many legendary pokémon are there?", answer: "94"),
        StudyGuideAnswerDef(id: "fe-study-q9", question: "Indentify one key feature about each class and write it down!", answer: "This answer depends on what you value the most, and so, instead of writing an answer I’m going to go ahead and say the amazing word that we know as hi."),
        StudyGuideAnswerDef(id: "fe-study-q10", question: "How many mythical pokémon are there?", answer: "23"),
        StudyGuideAnswerDef(id: "fe-study-q11", question: "Garrett thinks all legendaries are mythicals. Do you agree with him? (  Y  /  N  )", answer: "N"),
        StudyGuideAnswerDef(id: "fe-study-q12", question: "What are the pros, cons, obtainment, abilities, and progression of every class? (Answers will NOT be provided for this question…) [hint hint]", answer: "good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck. good luck."),
        StudyGuideAnswerDef(id: "fe-study-q13", question: "True or false: Diddy is in T.O.W.E.R. (  Y  /  N  )", answer: "UNANSWERED (not provided in the official pasted answer key)"),
    ]

    public static let extraStudyTopics: [String] = [
        "Ultra Beasts",
        "Pseudo-Legendaries",
        "Mythicals",
        "Fakémon",
        "Legendaries",
        "Classes",
        "Weapons",
        "Dimensions",
        "Distance",
        "Secret Stats",
    ]
}
