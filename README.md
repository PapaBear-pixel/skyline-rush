# Skyline Rush — Cloud9 Booth Mini Game

**Category 3 (Event Mini Game)** — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026
**Entrant:** Peter Maduneme (PapaBear-pixel), solo · Nigeria
**Prize track:** Best of Category 3 ($6,000) + Bonus: Best AI-Powered Workflow Story ($1,000)

A 60-second arcade mini game built to be played at a Cloud9 booth or event.
Pilot a sky courier drone through a city skyline, grab sky orbs, dodge storm
clouds and sky gulls, chain pickups into a combo, and chase the booth
leaderboard. One round takes a minute, anyone can learn it in ten seconds,
and the attract screen + auto-reset make it booth-ready.

## Features

- **60-second timed rounds** with a live HUD (score, combo, time, lives)
- **Combo system** — chain pickups within 4 s to raise your multiplier up to ×8; a hit resets it
- **Golden orbs** (5× points) as rare high-value targets
- **Difficulty ramp** — entities fall faster as the round goes on
- **3 lives**, pause (P / button), mute, keyboard (arrows/WASD) + touch/mouse drag controls
- **Local booth leaderboard** (top 10, saved in the browser) with callsign entry
- **Booth / attract mode** — menu screen with leaderboard; returns to the menu 20 s after a game ends
- **Zero dependencies, zero assets** — all art is drawn on canvas, all sound is
  synthesized with the Web Audio API. No downloads, no API keys, no accounts.

## How to run

No build step, no install. Any static file server works:

```bash
# Option 1 — Python (any machine)
python3 -m http.server 8000
# then open http://localhost:8000

# Option 2 — Node
npx serve .
# then open the printed URL

# Option 3 — just open index.html in a browser
# (works, though some browsers restrict localStorage on file:// URLs,
#  so the leaderboard is best tested over http://localhost)
```

## How to play

| Control | Action |
|---|---|
| ← → ↑ ↓ or WASD | Fly the courier |
| Mouse / touch drag | Fly the courier |
| P | Pause / resume |
| Enter | Start from the menu |

- Sky orb: **+10 × combo** · Golden orb: **+50 × combo**
- Storm cloud or gull: **−1 life, combo resets** (3 hits = grounded)
- Round ends at 0:00 — save your score with a callsign to join the leaderboard

## Tests

The scoring, collision, combo, difficulty and leaderboard rules live in
`js/logic.js` (DOM-free, shared by the game and the tests) and are covered by
a Node test suite:

```bash
node --test tests/logic.test.js
```

## Project structure

```
skyline-rush/
├── index.html          # Game page (menu / HUD / game-over / pause overlays)
├── css/style.css       # All styling (Cloud9-inspired blue palette)
├── js/
│   ├── logic.js        # Pure, testable game rules (no DOM)
│   └── game.js         # Canvas rendering, input, audio, leaderboard, booth mode
├── tests/logic.test.js # node:test suite for js/logic.js
├── .idea/              # JetBrains WebStorm project files (supporting evidence)
├── LICENSE             # MIT
├── METHODOLOGY.md      # Approach + how it solves the category problem
├── AI_SHOWCASE.md      # Bonus prize: AI-powered workflow story
└── SUBMISSION-CHECKLIST.md
```

## JetBrains tools used

- **JetBrains WebStorm** — the whole project was built and debugged in WebStorm
  (ES6 language level, committed `.idea/` project files as evidence). Its live
  preview, JavaScript inspections and run configurations were used throughout.
- **JetBrains AI / coding agents** — used as a pair-programming partner inside
  the IDE workflow; see `AI_SHOWCASE.md` for the full story.

## Originality

All names, artwork, sound and code are original and created for this
hackathon. No Riot Games content, trademarks, music or assets are used, and
no third-party data or API is required — the game runs fully offline after
load, which is exactly what a booth machine needs.
