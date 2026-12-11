// Skyline Rush — unit tests for js/logic.js. Run: node --test tests/logic.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

test('collides: overlapping circles collide, distant ones do not', () => {
  assert.equal(L.collides({ x: 0, y: 0, r: 10 }, { x: 15, y: 0, r: 10 }), true);
  assert.equal(L.collides({ x: 0, y: 0, r: 10 }, { x: 25, y: 0, r: 10 }), false);
  assert.equal(L.collides({ x: 100, y: 100, r: 20 }, { x: 100, y: 100, r: 5 }), true);
});

test('orbScore: normal orb 10x combo, gold orb 50x combo', () => {
  assert.equal(L.orbScore('orb', 1), 10);
  assert.equal(L.orbScore('orb', 4), 40);
  assert.equal(L.orbScore('gold', 1), 50);
  assert.equal(L.orbScore('gold', 8), 400);
});

test('nextCombo: climbs to max 8, resets to 1 on hit', () => {
  assert.equal(L.nextCombo(1, false), 2);
  assert.equal(L.nextCombo(8, false), 8);
  assert.equal(L.nextCombo(5, true), 1);
});

test('comboAlive: within the 4s window, expired after it', () => {
  assert.equal(L.comboAlive(5000, 2000), true);
  assert.equal(L.comboAlive(6001, 2000), false);
  assert.equal(L.comboAlive(6000, 2000), true);
});

test('movePlayer: moves by speed*dt and clamps to the playfield', () => {
  const p = L.movePlayer({ x: 480, y: 300 }, 1, 0, 0.5);
  assert.equal(p.x, 480 + 340 * 0.5);
  assert.equal(p.y, 300);
  const edge = L.movePlayer({ x: 950, y: 590 }, 1, 1, 1);
  assert.equal(edge.x, L.GAME.WIDTH - 24);
  assert.equal(edge.y, L.GAME.HEIGHT - 24);
});

test('fallSpeed: difficulty rises with elapsed round time', () => {
  assert.ok(L.fallSpeed(45, 100) > L.fallSpeed(0, 100));
  assert.equal(L.fallSpeed(0, 100), 100);
});

test('spawnPosition: stays inside the playfield width', () => {
  for (let i = 0; i < 50; i++) {
    const p = L.spawnPosition(Math.random);
    assert.ok(p.x >= 30 && p.x <= L.GAME.WIDTH - 30);
    assert.equal(p.y, -30);
  }
});

test('rankScores: best first, capped at the limit', () => {
  const ranked = L.rankScores([
    { name: 'B', score: 50 }, { name: 'A', score: 120 }, { name: 'C', score: 80 }
  ], 2);
  assert.deepEqual(ranked.map(e => e.name), ['A', 'C']);
});

test('qualifies: empty board accepts any positive score; full board needs to beat last place', () => {
  assert.equal(L.qualifies(10, [], 3), true);
  assert.equal(L.qualifies(0, [], 3), false);
  const full = [{ name: 'A', score: 100 }, { name: 'B', score: 80 }, { name: 'C', score: 60 }];
  assert.equal(L.qualifies(61, full, 3), true);
  assert.equal(L.qualifies(60, full, 3), false);
});

test('rankOf: returns 1-based placement for a new score', () => {
  const board = [{ name: 'A', score: 100 }, { name: 'B', score: 50 }];
  assert.equal(L.rankOf(75, board, 10), 2);
  assert.equal(L.rankOf(150, board, 10), 1);
});
