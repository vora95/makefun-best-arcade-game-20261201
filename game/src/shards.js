// shards.js — the shard grid the comet shatters. Three kinds:
//   normal  1 hit, 50 points
//   core    2 hits (cracks first), 150 points
//   star    1 hit, 300 points, always drops a power-up
// Breaking shards in a row without touching the shield raises the combo
// multiplier, which is what pays for risky play.
import {
  SHARD_COLS,
  SHARD_WIDTH,
  SHARD_HEIGHT,
  SHARD_GAP_X,
  SHARD_GAP_Y,
  SHARD_TOP_Y,
  SHARD_MARGIN_X,
  SCORE_NORMAL,
  SCORE_CORE,
  SCORE_STAR,
  COMBO_MAX,
  COLORS,
} from './config.js';
import { roundRect } from './shield.js';

export const SHARD_KIND = { NORMAL: 'normal', CORE: 'core', STAR: 'star' };

export function shardColor(shard) {
  if (shard.kind === SHARD_KIND.STAR) return COLORS.shardStar;
  if (shard.kind === SHARD_KIND.CORE) return shard.hp === 2 ? COLORS.shardCore : COLORS.shardCoreCracked;
  return COLORS.shardNormal;
}

// Build a grid from a layout: rows of 12 characters.
// '.' empty, 'o' normal, 'C' core, 'S' star.
export function buildShardGrid(layout) {
  const shards = [];
  layout.forEach((row, rowIndex) => {
    for (let col = 0; col < SHARD_COLS; col++) {
      const ch = row[col] ?? '.';
      if (ch === '.') continue;
      const kind = ch === 'C' ? SHARD_KIND.CORE : ch === 'S' ? SHARD_KIND.STAR : SHARD_KIND.NORMAL;
      shards.push({
        x: SHARD_MARGIN_X + col * (SHARD_WIDTH + SHARD_GAP_X),
        y: SHARD_TOP_Y + rowIndex * (SHARD_HEIGHT + SHARD_GAP_Y),
        w: SHARD_WIDTH,
        h: SHARD_HEIGHT,
        kind,
        hp: kind === SHARD_KIND.CORE ? 2 : 1,
        maxHp: kind === SHARD_KIND.CORE ? 2 : 1,
        alive: true,
      });
    }
  });
  return shards;
}

export function shardsRemaining(shards) {
  return shards.filter((s) => s.alive).length;
}

// Hit a shard: crack it or break it. Returns 'cracked', 'broken' or null.
export function hitShard(state, shard) {
  if (!shard.alive) return null;
  shard.hp -= 1;
  if (shard.hp > 0) {
    state.audio.bounce();
    spawnShardParticles(state, shard, 4);
    return 'cracked';
  }
  shard.alive = false;
  breakShard(state, shard);
  return 'broken';
}

export function breakShard(state, shard) {
  const base = shard.kind === SHARD_KIND.CORE ? SCORE_CORE : shard.kind === SHARD_KIND.STAR ? SCORE_STAR : SCORE_NORMAL;
  const gained = base * state.combo;
  state.score += gained;
  state.combo = Math.min(state.combo + 1, COMBO_MAX);
  state.comboShown = state.combo;
  state.audio.breakShard(state.combo);
  spawnShardParticles(state, shard, 14);
  state.floaters.push({
    x: shard.x + shard.w / 2,
    y: shard.y,
    text: `+${gained}`,
    sub: state.combo > 1 ? `x${state.combo}` : '',
    life: 0.9,
    maxLife: 0.9,
    color: shardColor(shard),
  });
  // Star shards always drop a power-up; others sometimes do.
  const dropChance = shard.kind === SHARD_KIND.STAR ? 1 : shard.kind === SHARD_KIND.CORE ? 0.18 : 0.05;
  if (state.rng() < dropChance) {
    state.spawnPowerup(shard.x + shard.w / 2, shard.y + shard.h / 2);
  }
  // An extra shield every 5,000 points, up to the cap.
  if (state.score >= state.nextExtraLifeAt) {
    state.nextExtraLifeAt += 5000;
    if (state.lives < 5) {
      state.lives += 1;
      state.floaters.push({
        x: 640,
        y: 300,
        text: 'EXTRA SHIELD',
        sub: '',
        life: 1.4,
        maxLife: 1.4,
        color: COLORS.waveClear,
      });
    }
  }
}

export function spawnShardParticles(state, shard, count) {
  const color = shardColor(shard);
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: shard.x + state.rng() * shard.w,
      y: shard.y + state.rng() * shard.h,
      vx: (state.rng() - 0.5) * 320,
      vy: (state.rng() - 0.7) * 260,
      life: 0.45 + state.rng() * 0.3,
      maxLife: 0.75,
      size: 2 + state.rng() * 4,
      color,
    });
  }
}

export function drawShards(ctx, shards) {
  for (const shard of shards) {
    if (!shard.alive) continue;
    ctx.save();
    ctx.shadowColor = shardColor(shard);
    ctx.shadowBlur = shard.kind === SHARD_KIND.STAR ? 16 : 8;
    ctx.fillStyle = shardColor(shard);
    roundRect(ctx, shard.x, shard.y, shard.w, shard.h, 6);
    ctx.fill();
    ctx.shadowBlur = 0;
    // A bright top edge so each shard reads at a glance.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(ctx, shard.x + 4, shard.y + 3, shard.w - 8, 4, 2);
    ctx.fill();
    if (shard.kind === SHARD_KIND.CORE && shard.hp === 1) {
      // Crack line across a damaged core shard.
      ctx.strokeStyle = 'rgba(7,11,26,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(shard.x + 12, shard.y + 4);
      ctx.lineTo(shard.x + shard.w / 2, shard.y + shard.h / 2);
      ctx.lineTo(shard.x + shard.w - 14, shard.y + shard.h - 4);
      ctx.stroke();
    }
    if (shard.kind === SHARD_KIND.STAR) {
      // Star mark on the bonus shard.
      ctx.fillStyle = '#070B1A';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('\u2605', shard.x + shard.w / 2, shard.y + shard.h / 2 + 1);
    }
    ctx.restore();
  }
}
