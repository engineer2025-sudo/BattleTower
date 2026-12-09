# CREDITS — Music

The game ships with real music tracks dedicated to the public domain under **CC0 1.0 Universal**. No attribution is required — these credits are given in thanks. Source: OpenGameArt (mirror digest `zuujis-cc0/opengameart-music-28`), SHA-256 verified against the OpenGameArt `MANIFEST.tsv` before bundling.

| Game slot | Track | Author | License | Notes |
|---|---|---|---|---|
| Title anthem | **A Newcomer (Indian tense music) — Full** | Emmntt | CC0 | 48 kHz/16-bit stereo WAV → converted to 24 kHz/stereo for size (`/assets/score/a-newcomer-indian-tense-cc0.wav`) |
| Battle theme | **8-bit Danger!! Strong Boss** | HydroGene | CC0 | `/assets/score/danger-strong-boss-cc0.mp3` |
| Race theme | **8-bit Epic Space Shooter Music** | HydroGene | CC0 | `/assets/score/8bit-spaceshooter-cc0.mp3` |
| Casino theme | **A Chill Fever (Loopable)** | Pro Sensory | CC0 | `/assets/score/a-chill-fever-loopable-cc0.mp3` |

Original themes composed in code for this game (Web Audio API), no rights reserved:

- **Gold Rush** — high-octane "dhurandhar-style" anthem (dhol-pattern percussion, phrygian menace)
- **City of Gold Fanfare** — sweeping orchestral-gold arrival theme
- **Tower Showdown** — battle theme · **Aurelia Circuit** — race theme · **El Dorado Velvet** — casino lounge

A user's own **licensed** copy of any commercial track (e.g. the Dhurandhar soundtrack) may be dropped at `public/assets/music/dhurandhar.mp3` (gitignored) and it will override the bundled anthem on the title screen. Never download copyrighted music without a license.

On **iOS**, the title screen plays *Heroic Gold*, an original loop synthesized natively via `AVAudioEngine`.
