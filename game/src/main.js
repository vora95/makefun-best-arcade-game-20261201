// main.js — COMETBREAK's game loop and state machine.
// Modes: title -> playing -> paused -> waveclear -> playing ... -> gameover.
// The loop runs on requestAnimationFrame with a clamped delta so the game
// plays the same at any refresh rate. No network, no storage dependency:
// the best score is kept in localStorage only when it is available.
import {
  ARENA_WIDTH,
  ARENA_HEIGHT,
  COMET_START_SPEED,
  LIVES_START,
  LIVES_MAX,
  WAVE_COUNT,
} from './config.js';
import { createRng, makeStars } from './random.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createShield, moveShield } from './shield.js';
import { createComet, updateComet, cometFell, pushCometTrail, normalizeComet } from './comet.js';
import { hitShard } from './shards.js';
import { applyGravityWell } from './wells.js';
import { spawnPowerup, updatePowerups, catchPowerups, expirePowerups } from './powerups.js';
import { startWave, waveCleared, clearWave, waveSpeed } from './waves.js';
import { renderFrame } from './render.js';
import { applyShot } from './shots.js';

const BEST_KEY = 'cometbreak-best';

function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const value = raw === null ? 0 : Number.parseInt(raw, 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.floor(score)));
  } catch {
    // Storage may be blocked (hosting CSP): the game plays on regardless.
  }
}

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const audio = createAudio();
  const rng = createRng(20261201);

  const state = {
    mode: 'title',
    time: 0,
    score: 0,
    best: loadBest(),
    lives: LIVES_START,
    wave: 1,
    waveName: 'FIRST LIGHT',
    combo: 1,
    comboShown: 1,
    nextExtraLifeAt: 5000,
    shield: createShield(),
    comets: [],
    shards: [],
    wells: [],
    powerups: [],
    activePowerups: [],
    particles: [],
    floaters: [],
    stars: makeStars(rng, 110, ARENA_WIDTH, ARENA_HEIGHT),
    rng,
    audio,
    shake: 0,
    slowUntil: 0,
    catchArmed: false,
    deathNoticeAt: 0,
    waveClearAt: 0,
    spawnPowerup(x, y) {
      spawnPowerup(this, x, y);
    },
    resetComet(speed) {
      const comet = createComet(this.shield.x, this.shield.y - 13, 0, speed);
      comet.stuck = true;
      this.comets = [comet];
    },
  };

  function resetGame() {
    state.score = 0;
    state.lives = LIVES_START;
    state.combo = 1;
    state.comboShown = 1;
    state.nextExtraLifeAt = 5000;
    state.particles = [];
    state.floaters = [];
    state.powerups = [];
    state.activePowerups = [];
    state.catchArmed = false;
    state.slowUntil = 0;
    state.shake = 0;
    state.deathNoticeAt = 0;
    state.shield = createShield();
    startWave(state, 1);
    state.mode = 'title';
  }

  function launchComet() {
    audio.unlock();
    if (state.mode === 'title') {
      state.mode = 'playing';
      releaseComet();
      return;
    }
    if (state.mode === 'gameover') {
      resetGame();
      state.mode = 'playing';
      releaseComet();
      return;
    }
    if (state.mode === 'playing') releaseComet();
  }

  // Let a stuck comet fly: straight up, or aimed at the cursor when the
  // Catch & Aim power-up is armed.
  function releaseComet() {
    for (const comet of state.comets) {
      if (!comet.stuck) continue;
      comet.stuck = false;
      if (state.catchArmed && input.mouseActive) {
        const dx = input.mouseX - state.shield.x;
        const angle = Math.max(-1.05, Math.min(1.05, dx / 300));
        comet.vx = Math.sin(angle) * comet.speed;
        comet.vy = -Math.cos(angle) * comet.speed;
        state.catchArmed = false;
      } else {
        comet.vx = 0;
        comet.vy = -comet.speed;
      }
    }
  }

  function loseLife() {
    state.lives -= 1;
    state.combo = 1;
    state.comboShown = 1;
    state.shake = 10;
    state.deathNoticeAt = state.time + 1.6;
    audio.loseLife();
    if (state.lives <= 0) {
      state.mode = 'gameover';
      state.comets = [];
      if (state.score > state.best) {
        state.best = Math.floor(state.score);
        saveBest(state.best);
      }
      audio.gameOver();
      return;
    }
    state.resetComet(waveSpeed(state.wave));
  }

  function togglePause() {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
  }

  function toggleMute() {
    audio.setMuted(!audio.isMuted());
  }

  const input = createInput(canvas, {
    onLaunch: launchComet,
    onPause: togglePause,
    onRestart: () => {
      // From game over, R restarts instantly into wave 1 (no title stop).
      if (state.mode === 'gameover') {
        resetGame();
        state.mode = 'playing';
        releaseComet();
      } else if (state.mode === 'paused' || state.mode === 'title') {
        resetGame();
      }
    },
    onMute: toggleMute,
  });

  // Shard collision: circle vs rectangle, bounce on the shallowest side.
  function collideShards(comet) {
    for (const shard of state.shards) {
      if (!shard.alive) continue;
      const nearestX = Math.max(shard.x, Math.min(comet.x, shard.x + shard.w));
      const nearestY = Math.max(shard.y, Math.min(comet.y, shard.y + shard.h));
      const dx = comet.x - nearestX;
      const dy = comet.y - nearestY;
      if (dx * dx + dy * dy > comet.radius * comet.radius) continue;
      const overlapX = comet.radius - Math.abs(dx);
      const overlapY = comet.radius - Math.abs(dy);
      if (overlapX < overlapY) {
        comet.vx = dx > 0 ? Math.abs(comet.vx) : -Math.abs(comet.vx);
        comet.x += dx > 0 ? overlapX : -overlapX;
      } else {
        comet.vy = dy > 0 ? Math.abs(comet.vy) : -Math.abs(comet.vy);
        comet.y += dy > 0 ? overlapY : -overlapY;
      }
      normalizeComet(comet);
      hitShard(state, shard);
      return true;
    }
    return false;
  }

  function step(dt) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);

    if (state.mode === 'title') {
      moveShield(state.shield, input, dt, state.time);
      for (const comet of state.comets) updateComet(comet, dt, state);
      updateParticles(dt);
      return;
    }
    if (state.mode === 'paused' || state.mode === 'gameover') return;

    if (state.mode === 'waveclear') {
      updateParticles(dt);
      updateFloaters(dt);
      if (state.time >= state.waveClearAt) {
        const next = Math.min(state.wave + 1, WAVE_COUNT);
        startWave(state, next);
        state.mode = 'playing';
      }
      return;
    }

    // Playing.
    moveShield(state.shield, input, dt, state.time);
    expirePowerups(state);
    updatePowerups(state, dt);
    catchPowerups(state);

    for (const comet of state.comets) {
      for (const well of state.wells) applyGravityWell(comet, well, dt);
      const result = updateComet(comet, dt, state);
      if (result === 'shield' && state.catchArmed) {
        comet.stuck = true;
        state.catchArmed = false;
      }
      pushCometTrail(comet);
      if (result !== 'stuck') collideShards(comet);
    }

    // A comet that fell past the shield costs one life.
    const fallen = state.comets.filter((c) => cometFell(c));
    if (fallen.length > 0) {
      state.comets = state.comets.filter((c) => !cometFell(c));
      if (state.comets.length === 0) loseLife();
    }

    updateParticles(dt);
    updateFloaters(dt);

    if (state.mode === 'playing' && waveCleared(state)) {
      clearWave(state);
    }
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
  }

  function updateFloaters(dt) {
    for (const f of state.floaters) f.life -= dt;
    state.floaters = state.floaters.filter((f) => f.life > 0);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
    last = now;
    step(dt);
    renderFrame(ctx, state);
    requestAnimationFrame(frame);
  }

  // Deterministic screenshot states, applied once at load. A shot freezes
  // time and renders a single frame, so the same URL always shows the
  // same pixels no matter when the screenshot is taken.
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') ?? '1', 10);
  if (shot) {
    state.rng = createRng(Number.isFinite(seed) ? seed : 1);
    state.stars = makeStars(state.rng, 110, ARENA_WIDTH, ARENA_HEIGHT);
    startWave(state, 1);
    applyShot(state, shot);
    renderFrame(ctx, state);
  } else {
    startWave(state, 1);
    requestAnimationFrame(frame);
  }
  return state;
}

// Boot when the page loads.
const canvas = document.getElementById('game');
if (canvas) {
  const game = createGame(canvas);
  window.__cometbreak = game;
}
