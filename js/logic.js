/* Skyline Rush — pure game logic (no DOM). Shared by the browser game and the Node test suite. */
(function (root) {
  'use strict';

  var GAME = {
    WIDTH: 960,
    HEIGHT: 600,
    ROUND_SECONDS: 60,
    MAX_LIVES: 3,
    MAX_COMBO: 8,
    ORB_POINTS: 10,
    GOLD_POINTS: 50,
    COMBO_WINDOW_MS: 4000
  };

  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }

  function dist2(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  }

  /** Circle collision between two entities with x, y, r. */
  function collides(a, b) {
    var rr = a.r + b.r;
    return dist2(a.x, a.y, b.x, b.y) < rr * rr;
  }

  /** Points for picking up an orb at the current combo. Gold orbs are 5x. */
  function orbScore(kind, combo) {
    var base = kind === 'gold' ? GAME.GOLD_POINTS : GAME.ORB_POINTS;
    return base * combo;
  }

  /** New combo after a pickup: +1 up to MAX_COMBO, or reset to 1 after a hit. */
  function nextCombo(combo, hit) {
    if (hit) return 1;
    return Math.min(combo + 1, GAME.MAX_COMBO);
  }

  /** Is the combo still alive? True if the last pickup was within the window. */
  function comboAlive(nowMs, lastPickupMs) {
    return (nowMs - lastPickupMs) <= GAME.COMBO_WINDOW_MS;
  }

  /** Move the player, clamped inside the playfield. Returns the new position. */
  function movePlayer(p, dx, dy, dt) {
    var speed = 340; // px per second
    return {
      x: clamp(p.x + dx * speed * dt, 24, GAME.WIDTH - 24),
      y: clamp(p.y + dy * speed * dt, 24, GAME.HEIGHT - 24)
    };
  }

  /** Spawn position for a new entity: random x across the field, just above the top edge. */
  function spawnPosition(rng) {
    return { x: 30 + rng() * (GAME.WIDTH - 60), y: -30 };
  }

  /** Difficulty ramp: entity fall speed grows with elapsed round time. */
  function fallSpeed(elapsedSeconds, base) {
    return base * (1 + elapsedSeconds / 45);
  }

  /** Sort leaderboard entries best-first and cap the list. */
  function rankScores(entries, limit) {
    return entries.slice().sort(function (a, b) {
      return b.score - a.score || a.name.localeCompare(b.name);
    }).slice(0, limit || 10);
  }

  /** 1-based rank a score would take in the list, or null if it would not make the cut. */
  function rankOf(score, entries, limit) {
    var ranked = rankScores(entries.concat([{ name: '', score: score }]), limit || 10);
    for (var i = 0; i < ranked.length; i++) {
      if (ranked[i].score === score && ranked[i].name === '') return i + 1;
    }
    return null;
  }

  /** Is a score good enough for the leaderboard? */
  function qualifies(score, entries, limit) {
    if (score <= 0) return false;
    if (entries.length < (limit || 10)) return true;
    return score > rankScores(entries, limit || 10)[(limit || 10) - 1].score;
  }

  var api = {
    GAME: GAME, clamp: clamp, collides: collides, orbScore: orbScore,
    nextCombo: nextCombo, comboAlive: comboAlive, movePlayer: movePlayer,
    spawnPosition: spawnPosition, fallSpeed: fallSpeed,
    rankScores: rankScores, rankOf: rankOf, qualifies: qualifies
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SkylineLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
