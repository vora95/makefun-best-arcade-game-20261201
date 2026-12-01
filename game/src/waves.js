// waves.js — the eight hand-made waves. Each layout is rows of 12
// characters ('.' empty, 'o' normal shard, 'C' core shard, 'S' star shard)
// plus the gravity wells that bend the comet on that wave.
// After wave 8 the game loops wave 8 with rising speed instead of ending.
import { WAVE_COUNT, WAVE_NAMES, COMET_START_SPEED, COMET_SPEED_PER_WAVE, COMET_MAX_SPEED } from './config.js';
import { buildShardGrid } from './shards.js';
import { createWell } from './wells.js';

const LAYOUTS = [
  // WAVE 1 — FIRST LIGHT: a gentle opening, four rows, no wells.
  [
    '............',
    '.oooooooooo.',
    '.oooooooooo.',
    '.oooooooooo.',
    '.oooooooooo.',
  ],
  // WAVE 2 — DUST RING: a ring with a hole in the middle, one well.
  [
    '.oooooooooo.',
    'oooooooooooo',
    'oo........oo',
    'oo........oo',
    'oooooooooooo',
    '.oooooooooo.',
  ],
  // WAVE 3 — TWIN WELLS: cores guard the star shards, two wells bend shots.
  [
    '..SS....SS..',
    '.oooooooooo.',
    'oCCooooooCCo',
    'oooooooooooo',
    '.oooooooooo.',
  ],
  // WAVE 4 — STARFALL: stars across the top row, one well low.
  [
    '.S..S..S..S.',
    'oooooooooooo',
    'oCooooooooCo',
    'oooooooooooo',
    '.oooooooooo.',
    '..oooooooo..',
  ],
  // WAVE 5 — CROSSWINDS: a dense wall with core pillars, two wells.
  [
    'oooooooooooo',
    'oCooooooooCo',
    'oooooooooooo',
    '.oCooooooCo.',
    'oooooooooooo',
    '..oooooooo..',
  ],
  // WAVE 6 — EMBER GRID: six solid rows, cores sprinkled through.
  [
    'oooooooooooo',
    'oCooCooCooCo',
    'oooooooooooo',
    'oooooooooooo',
    'oCooCooCooCo',
    'oooooooooooo',
  ],
  // WAVE 7 — THE MAW: a gaping centre the comet can slip through, two wells.
  [
    'oooooooooooo',
    'ooCooooooCoo',
    'ooo......ooo',
    'ooo..SS..ooo',
    'ooo......ooo',
    'ooCooooooCoo',
    'oooooooooooo',
  ],
  // WAVE 8 — LAST LIGHT: the densest wall, stars on top, two wells.
  [
    '.S..S..S..S.',
    'oooooooooooo',
    'oCooooooooCo',
    'oooooooooooo',
    'oCooooooooCo',
    'oooooooooooo',
    'oooooooooooo',
  ],
];

const WELL_SPOTS = [
  [],
  [{ x: 640, y: 330 }],
  [
    { x: 420, y: 320 },
    { x: 860, y: 320 },
  ],
  [{ x: 640, y: 420 }],
  [
    { x: 380, y: 380 },
    { x: 900, y: 380 },
  ],
  [{ x: 640, y: 350 }],
  [
    { x: 420, y: 400 },
    { x: 860, y: 400 },
  ],
  [
    { x: 380, y: 330 },
    { x: 900, y: 330 },
  ],
];

export function waveLayout(wave) {
  const index = Math.min(wave, WAVE_COUNT) - 1;
  return LAYOUTS[index];
}

export function waveSpeed(wave) {
  const speed = COMET_START_SPEED * Math.pow(COMET_SPEED_PER_WAVE, wave - 1);
  return Math.min(speed, COMET_MAX_SPEED);
}

export function startWave(state, wave) {
  state.wave = wave;
  state.waveName = WAVE_NAMES[Math.min(wave, WAVE_COUNT) - 1];
  state.shards = buildShardGrid(waveLayout(wave));
  state.wells = WELL_SPOTS[Math.min(wave, WAVE_COUNT) - 1].map((spot) => createWell(spot.x, spot.y));
  state.powerups = [];
  state.combo = 1;
  state.comboShown = 1;
  state.waveClearAt = 0;
  // One fresh comet, stuck to the shield, waiting for launch.
  const speed = waveSpeed(wave);
  for (const comet of state.comets) comet.speed = speed;
  state.resetComet(speed);
}

// The wave is clear when every shard is broken.
export function waveCleared(state) {
  return state.shards.every((s) => !s.alive);
}

// Bonus for clearing a wave, then the next wave begins.
export function clearWave(state) {
  const bonus = 500 + state.wave * 100;
  state.score += bonus;
  state.audio.waveClear();
  state.floaters.push({
    x: 640,
    y: 320,
    text: `WAVE CLEAR +${bonus}`,
    sub: state.waveName,
    life: 2.2,
    maxLife: 2.2,
    color: '#7DFFB2',
  });
  state.mode = 'waveclear';
  state.waveClearAt = state.time + 2.2;
}
