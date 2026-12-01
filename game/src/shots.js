// shots.js — deterministic states for the four screenshots, driven by
// ?shot=start|play|play2|end&seed=1. Each shot is a fixed, hand-placed
// scene built from the game's own state, so the same URL always renders
// the same frame. No randomness is read while a shot is staged.
import { COMET_START_SPEED } from './config.js';
import { createComet } from './comet.js';
import { startWave } from './waves.js';

// Break a few shards by hand so the play shots show a battle in progress.
// This marks shards dead WITHOUT scoring, combos, particles or drops, so
// the shot's score, combo and lives stay exactly what the shot sets.
function breakShardsAt(state, positions) {
  for (const [col, row] of positions) {
    const shard = state.shards.find(
      (s) => s.alive && Math.round((s.x - 44) / 100) === col && Math.round((s.y - 112) / 36) === row,
    );
    if (shard) {
      shard.alive = false;
      shard.hp = 0;
    }
  }
}

function placeComet(state, x, y, angle, speed) {
  const comet = createComet(x, y, angle, speed);
  comet.trail = [];
  for (let i = 1; i <= 14; i++) {
    comet.trail.push({ x: x - Math.sin(angle) * i * 9, y: y + Math.cos(angle) * i * 9 });
  }
  state.comets = [comet];
  return comet;
}

export function applyShot(state, shot) {
  state.mode = 'playing';
  state.score = 0;
  state.combo = 1;
  state.comboShown = 1;
  state.lives = 3;
  state.floaters = [];
  state.particles = [];
  state.powerups = [];
  state.activePowerups = [];
  state.catchArmed = false;
  state.slowUntil = 0;
  state.deathNoticeAt = 0;

  if (shot === 'start') {
    // Title screen: the arena waits behind the title, comet stuck to shield.
    startWave(state, 1);
    state.mode = 'title';
    state.shield.x = 640;
    state.resetComet(COMET_START_SPEED);
    return;
  }

  if (shot === 'play') {
    // Wave 3 TWIN WELLS mid-flight: combo x4, some shards gone, the comet
    // curving past a well with its trail behind it.
    startWave(state, 3);
    state.score = 2450;
    state.combo = 4;
    state.comboShown = 4;
    breakShardsAt(state, [
      [2, 1],
      [3, 1],
      [4, 0],
      [5, 2],
      [6, 1],
      [8, 2],
    ]);
    placeComet(state, 560, 420, -0.7, 470);
    state.shield.x = 560;
    state.floaters.push({
      x: 560,
      y: 200,
      text: '+150',
      sub: 'x4',
      life: 0.9,
      maxLife: 0.9,
      color: '#FF5C8A',
    });
    state.particles.push(
      { x: 480, y: 180, vx: -60, vy: -80, life: 0.6, maxLife: 0.75, size: 4, color: '#2FD6E8' },
      { x: 500, y: 190, vx: 70, vy: -60, life: 0.5, maxLife: 0.75, size: 3, color: '#2FD6E8' },
      { x: 460, y: 200, vx: -30, vy: 40, life: 0.7, maxLife: 0.75, size: 5, color: '#FFC93D' },
    );
    return;
  }

  if (shot === 'play2') {
    // Wave 5 CROSSWINDS at full tilt: three comets, combo x8, Wide Shield.
    startWave(state, 5);
    state.score = 8450;
    state.combo = 8;
    state.comboShown = 8;
    breakShardsAt(state, [
      [1, 0],
      [2, 0],
      [3, 1],
      [5, 0],
      [6, 2],
      [9, 1],
      [10, 0],
    ]);
    state.shield.wideUntil = 12;
    state.shield.x = 640;
    state.activePowerups.push({ kind: 'wide', until: 12 });
    placeComet(state, 640, 430, -0.35, 520);
    const second = createComet(480, 380, 0.5, 520);
    second.trail = [];
    for (let i = 1; i <= 14; i++) second.trail.push({ x: 480 - Math.sin(0.5) * i * 9, y: 380 + Math.cos(0.5) * i * 9 });
    const third = createComet(820, 350, -1.1, 520);
    third.trail = [];
    for (let i = 1; i <= 14; i++) third.trail.push({ x: 820 - Math.sin(-1.1) * i * 9, y: 350 + Math.cos(-1.1) * i * 9 });
    state.comets.push(second, third);
    state.floaters.push({
      x: 640,
      y: 220,
      text: '+300',
      sub: 'x8',
      life: 0.9,
      maxLife: 0.9,
      color: '#FFC93D',
    });
    state.powerups.push({ x: 700, y: 300, vy: 130, kind: 'wide', size: 26 });
    return;
  }

  if (shot === 'end') {
    // Game over: final score, wave reached, best, and the restart prompt.
    startWave(state, 5);
    state.score = 12450;
    state.best = 12450;
    state.lives = 0;
    state.wave = 5;
    state.waveName = 'CROSSWINDS';
    state.comets = [];
    state.mode = 'gameover';
    return;
  }
}
