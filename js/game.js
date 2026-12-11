/* Skyline Rush — game runtime (DOM + canvas). Uses SkylineLogic from logic.js. */
(function () {
  'use strict';
  var L = window.SkylineLogic;
  var G = L.GAME;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };

  var state = 'menu'; // menu | playing | paused | over
  var score = 0, combo = 1, lives = G.MAX_LIVES, timeLeft = G.ROUND_SECONDS;
  var lastPickupMs = 0, lastFrame = 0, elapsed = 0;
  var orbs = [], hazards = [], particles = [], buildings = [];
  var spawnTimer = 0, hazardTimer = 0, goldTimer = 0;
  var keys = {};
  var muted = false, audioCtx = null;
  var idleTimer = null, idleSeconds = 0;
  var player = { x: G.WIDTH / 2, y: G.HEIGHT - 120, r: 20, tilt: 0 };

  /* ---------- skyline backdrop ---------- */
  function buildCity() {
    buildings = [];
    var x = 0;
    while (x < G.WIDTH) {
      var w = 40 + Math.random() * 70, h = 60 + Math.random() * 180;
      buildings.push({ x: x, w: w, h: h, lit: [] });
      x += w + 4;
    }
    buildings.forEach(function (b) {
      b.windows = [];
      for (var r = 0; r < Math.floor(b.h / 26); r++) {
        for (var c = 0; c < Math.floor(b.w / 22); c++) {
          if (Math.random() < 0.45) b.windows.push({ x: 6 + c * 22, y: 10 + r * 26 });
        }
      }
    });
  }

  /* ---------- audio (Web Audio, no assets) ---------- */
  function beep(freq, dur, type, vol) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio unavailable — game still works */ }
  }
  function sfx(name) {
    if (name === 'pickup') beep(660 + combo * 40, 0.12, 'sine', 0.12);
    if (name === 'gold') { beep(880, 0.1, 'triangle', 0.15); setTimeout(function () { beep(1320, 0.15, 'triangle', 0.15); }, 80); }
    if (name === 'hit') beep(140, 0.25, 'sawtooth', 0.15);
    if (name === 'over') { [523, 392, 330].forEach(function (f, i) { setTimeout(function () { beep(f, 0.2, 'triangle', 0.14); }, i * 160); }); }
    if (name === 'start') { [392, 523, 659].forEach(function (f, i) { setTimeout(function () { beep(f, 0.12, 'triangle', 0.12); }, i * 90); }); }
  }

  /* ---------- entities ---------- */
  function spawnOrb(kind) {
    var p = L.spawnPosition(Math.random);
    orbs.push({ x: p.x, y: p.y, r: kind === 'gold' ? 16 : 12, kind: kind || 'orb', vy: 90 + Math.random() * 60, spin: Math.random() * 6 });
  }
  function spawnHazard(kind) {
    var p = L.spawnPosition(Math.random);
    hazards.push({ x: p.x, y: p.y, r: kind === 'bird' ? 18 : 26, kind: kind || 'storm', vy: 120 + Math.random() * 80, vx: (Math.random() - 0.5) * 60, flap: Math.random() * 6 });
  }
  function burst(x, y, color, n) {
    for (var i = 0; i < (n || 10); i++) {
      particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, life: 0.5, color: color });
    }
  }

  /* ---------- leaderboard (localStorage) ---------- */
  var LB_KEY = 'skyline-rush-leaderboard';
  function loadBoard() {
    try { return JSON.parse(localStorage.getItem(LB_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveBoard(entries) {
    try { localStorage.setItem(LB_KEY, JSON.stringify(entries)); } catch (e) { /* private mode */ }
  }
  function renderBoard() {
    var board = L.rankScores(loadBoard(), 5);
    var html = '<h2>🏆 BOOTH LEADERBOARD</h2>';
    if (!board.length) html += '<p class="empty">No flights yet — be the first ace of the skyline.</p>';
    else board.forEach(function (e, i) {
      html += '<div class="row"><span>#' + (i + 1) + ' ' + escapeHtml(e.name) + '</span><span>' + e.score + '</span></div>';
    });
    $('leaderboard').innerHTML = html;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- HUD / overlays ---------- */
  function updateHUD() {
    $('score').textContent = score;
    $('combo').textContent = '×' + combo;
    $('time').textContent = Math.ceil(timeLeft);
    $('lives').textContent = '♥'.repeat(lives) + '♡'.repeat(Math.max(0, G.MAX_LIVES - lives));
  }
  function show(id) { $(id).classList.remove('hidden'); }
  function hide(id) { $(id).classList.add('hidden'); }
  function showOnly(id) { ['menu', 'gameover', 'paused'].forEach(function (o) { o === id ? show(o) : hide(o); }); }

  /* ---------- game flow ---------- */
  function startGame() {
    score = 0; combo = 1; lives = G.MAX_LIVES; timeLeft = G.ROUND_SECONDS;
    elapsed = 0; lastPickupMs = 0; orbs = []; hazards = []; particles = [];
    player = { x: G.WIDTH / 2, y: G.HEIGHT - 120, r: 20, tilt: 0 };
    spawnTimer = 0; hazardTimer = 1.2; goldTimer = 8;
    state = 'playing'; lastFrame = performance.now();
    showOnly(null); updateHUD(); sfx('start');
    resetIdle();
  }
  function endGame() {
    state = 'over';
    sfx('over');
    $('finalScore').textContent = score;
    var board = loadBoard();
    var best = board.length ? board[0].score : 0;
    $('bestLine').textContent = score > best ? '🎉 New booth record!' : 'Booth record: ' + best;
    var rank = L.rankOf(score, board, 10);
    $('rankLine').textContent = (score > 0 && rank) ? ('That would place you #' + rank + ' on the leaderboard.') : '';
    $('saveBtn').style.display = L.qualifies(score, board, 10) ? '' : 'none';
    $('nameInput').value = '';
    showOnly('gameover');
    startIdleCountdown();
  }
  function backToMenu() {
    state = 'menu'; showOnly('menu'); renderBoard(); startIdleCountdown();
  }

  /* Booth mode: after 20 s idle on menu/game-over, stay on the attract screen. */
  function resetIdle() { idleSeconds = 0; }
  function startIdleCountdown() {
    clearInterval(idleTimer);
    idleTimer = setInterval(function () {
      idleSeconds++;
      if (idleSeconds >= 20 && state === 'over') backToMenu();
    }, 1000);
  }

  /* ---------- update ---------- */
  function update(dt, now) {
    elapsed += dt;
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; updateHUD(); endGame(); return; }

    // combo expiry
    if (lastPickupMs && !L.comboAlive(now, lastPickupMs)) combo = 1;

    // movement
    var dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    var dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (dx || dy) {
      var len = Math.hypot(dx, dy);
      var np = L.movePlayer(player, dx / len, dy / len, dt);
      player.tilt = dx * 0.35;
      player.x = np.x; player.y = np.y;
    } else player.tilt *= 0.85;

    // spawns
    spawnTimer -= dt; hazardTimer -= dt; goldTimer -= dt;
    if (spawnTimer <= 0) { spawnOrb('orb'); spawnTimer = 0.55 + Math.random() * 0.4; }
    if (hazardTimer <= 0) { spawnHazard(Math.random() < 0.4 ? 'bird' : 'storm'); hazardTimer = 1.1 + Math.random() * 0.9; }
    if (goldTimer <= 0) { spawnOrb('gold'); goldTimer = 9 + Math.random() * 6; }

    var speed = L.fallSpeed(elapsed, 1);
    orbs.forEach(function (o) { o.y += o.vy * speed * dt; o.spin += dt * 4; });
    hazards.forEach(function (h) { h.y += h.vy * speed * dt; h.x += h.vx * dt; h.flap += dt * 8; });
    particles.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(function (p) { return p.life > 0; });
    orbs = orbs.filter(function (o) { return o.y < G.HEIGHT + 40; });
    hazards = hazards.filter(function (h) { return h.y < G.HEIGHT + 60 && h.x > -60 && h.x < G.WIDTH + 60; });

    // pickups
    orbs = orbs.filter(function (o) {
      if (L.collides(player, o)) {
        combo = L.nextCombo(combo, false);
        score += L.orbScore(o.kind, combo);
        lastPickupMs = now;
        burst(o.x, o.y, o.kind === 'gold' ? '#ffd166' : '#4fc3f7', o.kind === 'gold' ? 18 : 10);
        sfx(o.kind === 'gold' ? 'gold' : 'pickup');
        return false;
      }
      return true;
    });

    // hazards
    hazards = hazards.filter(function (h) {
      if (L.collides(player, h)) {
        lives--;
        combo = L.nextCombo(combo, true);
        burst(player.x, player.y, '#ff6b6b', 16);
        sfx('hit');
        updateHUD();
        if (lives <= 0) { endGame(); return false; }
        // brief mercy: push the hazard away instead of instant re-hit
        h.y = -80;
        return true;
      }
      return true;
    });

    updateHUD();
  }

  /* ---------- draw ---------- */
  function draw() {
    // sky gradient
    var sky = ctx.createLinearGradient(0, 0, 0, G.HEIGHT);
    sky.addColorStop(0, '#0b1e3a'); sky.addColorStop(0.6, '#123a6b'); sky.addColorStop(1, '#1b4d8a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, G.WIDTH, G.HEIGHT);

    // stars
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (var i = 0; i < 40; i++) {
      var sx = (i * 173) % G.WIDTH, sy = (i * 97) % 220;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // city
    buildings.forEach(function (b) {
      ctx.fillStyle = '#0a1526';
      ctx.fillRect(b.x, G.HEIGHT - b.h, b.w, b.h);
      ctx.fillStyle = 'rgba(255, 214, 102, 0.75)';
      b.windows.forEach(function (w) { ctx.fillRect(b.x + w.x, G.HEIGHT - b.h + w.y, 8, 10); });
    });

    // orbs
    orbs.forEach(function (o) {
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.sin(o.spin) * 0.3);
      ctx.fillStyle = o.kind === 'gold' ? '#ffd166' : '#4fc3f7';
      ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(-4, -4, o.r * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // hazards
    hazards.forEach(function (h) {
      if (h.kind === 'storm') {
        ctx.fillStyle = '#5a6270';
        ctx.beginPath();
        ctx.arc(h.x - 14, h.y, 14, 0, Math.PI * 2);
        ctx.arc(h.x + 2, h.y - 8, 18, 0, Math.PI * 2);
        ctx.arc(h.x + 16, h.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.moveTo(h.x - 4, h.y + 8); ctx.lineTo(h.x + 4, h.y + 8); ctx.lineTo(h.x - 2, h.y + 24); ctx.lineTo(h.x + 6, h.y + 24); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = '#e8e8e8';
        var flap = Math.sin(h.flap) * 8;
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(h.x - 6, h.y); ctx.lineTo(h.x - 20, h.y - 12 - flap); ctx.lineTo(h.x - 4, h.y - 2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(h.x + 6, h.y); ctx.lineTo(h.x + 20, h.y - 12 - flap); ctx.lineTo(h.x + 4, h.y - 2); ctx.closePath(); ctx.fill();
      }
    });

    // particles
    particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
    });
    ctx.globalAlpha = 1;

    // player: sky courier drone
    if (state === 'playing' || state === 'paused') {
      ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.tilt);
      ctx.fillStyle = '#00b4ff';
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(8, -2, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(-30, -14); ctx.moveTo(-16, 8); ctx.lineTo(-30, 14); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-32, -5); ctx.lineTo(-32, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // combo banner
    if (state === 'playing' && combo > 1) {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMBO ×' + combo, G.WIDTH / 2, 34);
    }
  }

  /* ---------- main loop ---------- */
  function loop(now) {
    var dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    if (state === 'playing') update(dt, now);
    draw();
    requestAnimationFrame(loop);
  }

  /* ---------- input ---------- */
  window.addEventListener('keydown', function (e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
    keys[e.code] = true;
    if (e.code === 'KeyP' && state === 'playing') { state = 'paused'; showOnly('paused'); }
    else if (e.code === 'KeyP' && state === 'paused') { state = 'playing'; showOnly(null); lastFrame = performance.now(); }
    if (e.code === 'Enter' && state === 'menu') startGame();
    resetIdle();
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });

  var dragging = false;
  function pointerPos(e) {
    var rect = canvas.getBoundingClientRect();
    var t = e.touches ? e.touches[0] : e;
    return {
      x: (t.clientX - rect.left) * (G.WIDTH / rect.width),
      y: (t.clientY - rect.top) * (G.HEIGHT / rect.height)
    };
  }
  canvas.addEventListener('pointerdown', function (e) { dragging = true; var p = pointerPos(e); player.x = p.x; player.y = p.y; resetIdle(); });
  canvas.addEventListener('pointermove', function (e) { if (dragging && state === 'playing') { var p = pointerPos(e); player.x = p.x; player.y = p.y; } });
  window.addEventListener('pointerup', function () { dragging = false; });

  /* ---------- buttons ---------- */
  $('startBtn').addEventListener('click', startGame);
  $('againBtn').addEventListener('click', startGame);
  $('menuBtn').addEventListener('click', backToMenu);
  $('resumeBtn').addEventListener('click', function () { state = 'playing'; showOnly(null); lastFrame = performance.now(); });
  $('pauseBtn').addEventListener('click', function () {
    if (state === 'playing') { state = 'paused'; showOnly('paused'); }
    else if (state === 'paused') { state = 'playing'; showOnly(null); lastFrame = performance.now(); }
  });
  $('muteBtn').addEventListener('click', function () {
    muted = !muted;
    $('muteBtn').textContent = muted ? '🔇' : '🔊';
  });
  $('saveBtn').addEventListener('click', function () {
    var name = ($('nameInput').value || 'ACE').trim().toUpperCase().slice(0, 12) || 'ACE';
    var board = L.rankScores(loadBoard().concat([{ name: name, score: score, date: new Date().toISOString().slice(0, 10) }]), 10);
    saveBoard(board);
    $('saveBtn').style.display = 'none';
    $('rankLine').textContent = 'Saved! You are #' + L.rankOf(score, loadBoard(), 10) + ' on the booth leaderboard.';
    renderBoard();
  });

  buildCity();
  renderBoard();
  showOnly('menu');
  startIdleCountdown();
  requestAnimationFrame(function (now) { lastFrame = now; requestAnimationFrame(loop); });
})();
