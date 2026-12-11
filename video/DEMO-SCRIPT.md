# Skyline Rush — Demo Video Script & Shot List

**Status: RECORDED — `video/skyline-rush-demo.mp4` (1 min 34 s, 1280×720).**
Recorded 11 Dec 2026 with a headless-browser screen capture of the real
game, played for real with keyboard input following the shot list below
(menu → combo ×8 → golden orb → life lost → pause → time up at 3,060 →
callsign saved → leaderboard). Nothing staged or invented; the score is
whatever that round produced. No voiceover, no music — burned-in text
captions only. Still to do: upload to YouTube as **Public** (blocked
pending Peter's channel verification) and paste the URL into Devpost.

**Project:** Skyline Rush — Cloud9 x JetBrains Hackathon 2026, Category 3
(Event Mini Game). Repo: https://github.com/PapaBear-pixel/skyline-rush

## Recording setup (for Peter, on his own machine)

1. `cd` into the project folder and run `python3 -m http.server 8000`,
   then open http://localhost:8000 in a browser (Chrome/Edge/Firefox).
2. Set the browser window to 1280×720, press F11 for fullscreen, hide
   bookmarks bar. Record the screen with OBS Studio (free) or the OS
   built-in recorder (Win+G on Windows, Cmd+Shift+5 on Mac).
3. Play one full round for real — do not stage a score. The score,
   combo and leaderboard shown must be whatever that round actually
   produces. If the round goes badly, record another take; keep the
   best honest take.
4. Export as MP4 (H.264), 720p or 1080p, and upload to YouTube as
   **Public** (Devpost requires a public YouTube URL). Title suggestion:
   "Skyline Rush — Cloud9 Booth Mini Game (Cloud9 x JetBrains Hackathon)".
5. The finished file belongs at `video/skyline-rush-demo.mp4` in the
   project folder (and the repo, if Peter wants it there).

## Shot list (all footage is the real game, in order)

| Time | Shot (what is on screen) | On-screen caption |
|---|---|---|
| 0:00–0:08 | Menu / attract screen with the leaderboard visible. Mouse hovers the Start prompt. | "SKYLINE RUSH — a 60-second Cloud9 booth game" |
| 0:08–0:15 | Menu controls line / HUD close-up. Press Enter to start. | "Fly with arrows / WASD — or drag with mouse & touch" |
| 0:15–0:45 | Real gameplay, first half of the round: drone collects sky orbs, combo counter climbs (×2, ×3, ×4…), timer counts down from 0:60. | "Chain orbs within 4 seconds — combo up to ×8" |
| 0:45–0:55 | A golden orb appears and is collected; score jumps visibly. | "Golden orb — 5× points" |
| 0:55–1:10 | A storm cloud / gull hit: −1 life, combo resets to ×1. Show the life counter dropping from 3. | "Storms & gulls cost a life — and reset your combo" |
| 1:10–1:15 | Press P — pause overlay appears; press P again to resume. (Keep this to ~5 s so the round stays real.) | "P pauses — built for a busy booth" |
| 1:15–1:25 | Timer hits 0:00. Game-over screen with the final score. | "60 seconds. One score to beat." |
| 1:25–1:40 | Type a callsign, save the score, leaderboard updates with the new entry and rank. Then the attract screen returns. | "Top-10 booth leaderboard — saved locally, no login, no Wi-Fi" |
| 1:40–1:45 | Closing card (static text over the menu screen). | "Skyline Rush — zero dependencies, runs offline. github.com/PapaBear-pixel/skyline-rush" |

## What the video must show (judging checklist)

- [ ] Complete loop: menu → play → game over → leaderboard (rules:
      "a complete playable loop (start → play → clear ending/score
      screen) and prove its suitability for repeated booth use").
- [ ] Real score behaviour: combo multiplier, golden orb, a life lost,
      timer reaching 0:00 — all from one genuine round.
- [ ] Booth-readiness: attract screen, local leaderboard, auto-return
      to menu (20 s after a round ends — mention it in the closing
      caption if the take does not wait it out).
- [ ] No copyrighted music, no Riot Games content, no voiceover.
- [ ] Total length under 3:00; YouTube visibility Public.

## Notes

- GRID esports data was not used (optional for Category 3); the game
  runs fully offline, which is the point for a booth machine.
- JetBrains tools to name in the Devpost description: WebStorm (build
  & debug; `.idea/` files are committed in the repo as evidence) — see
  README.md "JetBrains tools used" and AI_SHOWCASE.md (bonus prize).
- If the take shows the mute button, keep it — mute is a real feature.
  Do not add background music in editing.
