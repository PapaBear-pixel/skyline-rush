# Methodology — Skyline Rush

## The problem (Category 3: Event Mini Game)

A game at a Cloud9 booth has a very different job from a game on a store
page. It must:

1. **Teach itself in under 10 seconds** — a passer-by will not read a manual.
2. **Finish in about a minute** — queues move, attention is short.
3. **Create a reason to stay and a reason to come back** — a visible
   leaderboard and a score worth beating.
4. **Survive a booth** — run on any laptop, offline, with no accounts, no
   installs, and no staff babysitting it. If it crashes or needs a login,
   the booth is empty.

## Approach

**One mechanic, one decision.** You fly a courier and choose, moment to
moment, whether to chase an orb or dodge a hazard. That single risk/reward
choice is the whole game, so a first-time player understands it from the
menu screen alone.

**Score pressure comes from the combo, not from grind.** Pickups chained
within 4 seconds raise the multiplier to ×8; one hit resets it. This makes
skilled play visibly more rewarding than safe play and gives spectators
something to react to — the combo banner is the drama.

**Booth mode is a first-class feature, not an afterthought.** The menu is an
attract screen showing the leaderboard; 20 seconds after a round ends the
game returns to it on its own, so the machine is never left stuck on a
game-over screen. The leaderboard is stored locally (no server, no account),
and a callsign entry keeps it personal without collecting any real data.

**Zero-dependency, offline-first engineering.** Vanilla HTML/CSS/JS, canvas
rendering, Web Audio synthesized sound effects, no third-party assets, no
API keys, no network calls after load. The game runs from a static file
server or even a double-clicked `index.html`. That is a deliberate choice
for booth reliability — and it also means judges can test it with zero setup.

**Separation of rules from rendering.** All game rules (scoring, collision,
combo, difficulty ramp, leaderboard ranking) live in `js/logic.js`, a
DOM-free module covered by a `node:test` suite (`tests/logic.test.js`). The
canvas/input/audio layer in `js/game.js` only renders and wires events.
That separation is what lets a solo entrant verify the game actually works
instead of hoping it does.

## How it solves the category's problem

| Booth need | Skyline Rush answer |
|---|---|
| Learn in 10 s | One verb: fly. Menu explains it in 3 lines. |
| 60-second rounds | Fixed 60 s timer; a full loop (menu → play → score) fits a queue slot. |
| Reason to replay | Combo multiplier, golden orbs, top-10 local leaderboard with callsigns. |
| No staff needed | Attract screen + auto-reset; runs offline from any static host. |
| Judge-testable | `python3 -m http.server`, open the page, play. Tests: `node --test`. |

## What I would do with more time

- A "versus" mode: two couriers, alternating 30-second halves on one keyboard.
- A Cloud9-branded attract video loop on the menu for the booth screen.
- Optional GRID-flavoured twist: a "match-day" skin where orb patterns echo
  a real match's momentum (explicitly optional — the game must never depend
  on live data at a booth).
