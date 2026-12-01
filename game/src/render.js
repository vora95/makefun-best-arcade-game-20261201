// render.js — draws one frame: the star field, the wells, the shards,
// the power-ups, the shield, the comets, the particles, the floating
// score text, then the HUD and whichever overlay the mode needs.
import { ARENA_WIDTH, ARENA_HEIGHT, COLORS } from './config.js';
import { drawWells } from './wells.js';
import { drawShards } from './shards.js';
import { drawPowerups } from './powerups.js';
import { drawShield } from './shield.js';
import { drawComet } from './comet.js';
import { drawHud, drawTitle, drawPaused, drawWaveClear, drawDeathNotice, drawGameOver } from './hud.js';

export function drawBackground(ctx, stars, time) {
  ctx.save();
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  for (const star of stars) {
    const alpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(time * star.speed + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    ctx.restore();
  }
}

export function drawFloaters(ctx, floaters) {
  for (const f of floaters) {
    const t = 1 - f.life / f.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.sub ? `${f.text} ${f.sub}` : f.text, f.x, f.y - t * 40);
    ctx.restore();
  }
}

export function drawDangerLine(ctx, state) {
  // A faint red glow at the floor: the line the comet must never cross.
  if (state.mode !== 'playing') return;
  ctx.save();
  ctx.fillStyle = 'rgba(255,77,94,0.16)';
  ctx.fillRect(0, ARENA_HEIGHT - 6, ARENA_WIDTH, 6);
  ctx.restore();
}

export function renderFrame(ctx, state) {
  const shakeX = state.shake > 0 ? (state.rng() - 0.5) * state.shake : 0;
  const shakeY = state.shake > 0 ? (state.rng() - 0.5) * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawBackground(ctx, state.stars, state.time);
  drawWells(ctx, state.wells, state.time);
  drawShards(ctx, state.shards);
  drawPowerups(ctx, state.powerups);
  drawShield(ctx, state.shield, state.time);
  for (const comet of state.comets) drawComet(ctx, comet);
  drawParticles(ctx, state.particles);
  drawFloaters(ctx, state.floaters);
  drawDangerLine(ctx, state);
  drawHud(ctx, state);

  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'paused') drawPaused(ctx);
  if (state.mode === 'waveclear') drawWaveClear(ctx, state);
  if (state.mode === 'playing') drawDeathNotice(ctx, state);
  if (state.mode === 'gameover') drawGameOver(ctx, state);

  ctx.restore();
}
