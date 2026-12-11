# AI-Powered Workflow Story — Skyline Rush

*Bonus prize entry: Best AI-Powered Workflow Story (Cloud9 x JetBrains: Sky's The Limit Hackathon 2026)*

## The setup

One solo developer, one category (a booth mini game), and a hard constraint:
the game had to be genuinely playable, testable, and booth-proof — not a
demo that only works on the author's machine. I built it in **JetBrains
WebStorm** and used AI coding assistance as a pair-programming partner
inside that workflow.

## How AI accelerated the build

1. **Architecture first, code second.** I asked the AI to design the split
   between pure game rules and the rendering layer before writing anything.
   That one decision — `logic.js` (DOM-free, testable) vs `game.js`
   (canvas/input/audio) — is why the game has a real test suite at all.
   Without it, the rules would have been tangled into the canvas code and
   untestable.
2. **Test-driven rules.** The AI wrote the scoring, combo, collision,
   difficulty-ramp and leaderboard functions alongside their `node:test`
   cases, so every rule was verified the moment it existed (10 tests, all
   passing). Bugs in game feel — e.g. combo expiry timing — were caught by
   tests, not by playtesting alone.
3. **Booth-mode thinking.** When I described the booth context (no staff,
   strangers walking up, queues), the AI pushed the attract-screen and
   auto-reset features into the design rather than leaving them as polish.
   That changed the product: the menu is a leaderboard billboard, not a
   dead screen.
4. **WebStorm as the loop.** WebStorm's JavaScript inspections, live
   preview and run configurations kept the feedback loop tight: edit,
   preview, test, repeat — with the AI reviewing diffs for dead code and
   edge cases (e.g. the hazard re-hit mercy window after a collision).

## What AI did not do

AI did not decide the game. The concept (60-second sky-courier dash), the
combo-as-drama mechanic, the booth requirements and the zero-dependency
constraint were mine. AI executed and pressure-tested the design; I kept
every product decision, reviewed every file, and ran every test myself.

## The result

A complete, zero-dependency game with a passing test suite, built in a
single focused session — from blank project to a booth-ready build with
menu, HUD, leaderboard, pause, sound and attract mode. The workflow that
made that possible was: **WebStorm + AI pair-programming + a testable
architecture**, and this file is the receipt.
