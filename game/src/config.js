// config.js — every tuning constant for COMETBREAK in one place.
// The arena is a fixed 1280x720 logical space so screenshots are stable.
export const ARENA_WIDTH = 1280;
export const ARENA_HEIGHT = 720;

// HUD band at the top; the comet bounces off the wall just below it.
export const HUD_HEIGHT = 84;
export const TOP_WALL_Y = 80;

// Shield (the paddle the player moves).
export const SHIELD_Y = 668;
export const SHIELD_HEIGHT = 16;
export const SHIELD_WIDTH = 120;
export const SHIELD_SPEED = 980; // px per second, keyboard
export const SHIELD_WIDE_MULTIPLIER = 1.5;
export const SHIELD_WIDE_SECONDS = 15;

// Comet (the ball the player keeps alive).
export const COMET_RADIUS = 11;
export const COMET_START_SPEED = 430;
export const COMET_SPEED_PER_WAVE = 1.06;
export const COMET_MAX_SPEED = 800;
export const COMET_MAX_BOUNCE_ANGLE = 60; // degrees from vertical at shield edge
export const COMET_TRAIL_LENGTH = 14;

// Shards (the bricks the comet shatters).
export const SHARD_COLS = 12;
export const SHARD_WIDTH = 92;
export const SHARD_HEIGHT = 26;
export const SHARD_GAP_X = 8;
export const SHARD_GAP_Y = 10;
export const SHARD_TOP_Y = 112;
export const SHARD_MARGIN_X = (ARENA_WIDTH - (SHARD_COLS * SHARD_WIDTH + (SHARD_COLS - 1) * SHARD_GAP_X)) / 2;

// Scoring.
export const SCORE_NORMAL = 50;
export const SCORE_CORE = 150;
export const SCORE_STAR = 300;
export const COMBO_MAX = 8;
export const WAVE_CLEAR_BONUS = 500;
export const WAVE_CLEAR_BONUS_PER_WAVE = 100;

// Lives.
export const LIVES_START = 3;
export const LIVES_MAX = 5;
export const EXTRA_LIFE_EVERY = 5000;

// Waves.
export const WAVE_COUNT = 8;
export const WAVE_NAMES = [
  'FIRST LIGHT',
  'DUST RING',
  'TWIN WELLS',
  'STARFALL',
  'CROSSWINDS',
  'EMBER GRID',
  'THE MAW',
  'LAST LIGHT',
];

// Gravity wells: how hard a well bends a passing comet.
export const WELL_RADIUS = 150;
export const WELL_PULL = 420; // px/s^2 at the well's edge, stronger near the centre

// Power-ups.
export const POWERUP_FALL_SPEED = 130;
export const POWERUP_SIZE = 26;
export const SLOW_SECONDS = 10;
export const SLOW_MULTIPLIER = 0.65;
export const MAX_ACTIVE_POWERUPS = 3;

// Palette: deep-space navy, high-contrast shards, a bright comet.
export const COLORS = {
  background: '#070B1A',
  star: '#8FA3D9',
  hudText: '#EAF2FF',
  hudDim: '#7E93C4',
  shield: '#35E0D4',
  shieldGlow: '#19B8AD',
  comet: '#FFF3B0',
  cometTrail: '#FF9E3D',
  shardNormal: '#2FD6E8',
  shardCore: '#FF5C8A',
  shardCoreCracked: '#C22E5E',
  shardStar: '#FFC93D',
  well: '#7A4DFF',
  wellRing: '#B79CFF',
  danger: '#FF4D5E',
  waveClear: '#7DFFB2',
};
