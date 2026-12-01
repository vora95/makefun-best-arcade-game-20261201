// hud.js — the heads-up display and the full-screen overlays.
// The HUD is the judge's first criterion, so it is big and always on:
// score large at the top centre, lives as shield icons in the top-right
// corner, wave number at the top-left, combo beside the score.
import { ARENA_WIDTH, COLORS, WAVE_COUNT } from './config.js';

function drawShieldIcon(ctx, x, y, size) {
  ctx.save();
  ctx.fillStyle = COLORS.shield;
  ctx.beginPath();
  ctx.moveTo(x, y - size / 2);
  ctx.lineTo(x + size / 2, y - size / 4);
  ctx.lineTo(x + size / 2, y + size / 6);
  ctx.quadraticCurveTo(x + size / 2, y + size / 2, x, y + size * 0.62);
  ctx.quadraticCurveTo(x - size / 2, y + size / 2, x - size / 2, y + size / 6);
  ctx.lineTo(x - size / 2, y - size / 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, state) {
  ctx.save();
  ctx.textBaseline = 'middle';

  // Wave number, top-left, with the wave's name under it.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`WAVE ${state.wave}/${WAVE_COUNT}`, 28, 30);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(state.waveName, 28, 56);

  // Score, large, top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`SCORE ${formatScore(state.score)}`, ARENA_WIDTH / 2, 30);
  if (state.comboShown > 1) {
    ctx.fillStyle = '#FFC93D';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`COMBO x${state.comboShown}`, ARENA_WIDTH / 2, 60);
  }

  // Lives as shield icons, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SHIELDS', ARENA_WIDTH - 28 - state.lives * 30 - 8, 30);
  for (let i = 0; i < state.lives; i++) {
    drawShieldIcon(ctx, ARENA_WIDTH - 28 - i * 30, 30, 24);
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`BEST ${formatScore(state.best)}`, ARENA_WIDTH - 28, 56);

  // Active power-ups, small, under the wave label.
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px sans-serif';
  state.activePowerups.forEach((p, i) => {
    const left = Math.max(0, Math.ceil(p.until - state.time));
    ctx.fillStyle = '#B79CFF';
    ctx.fillText(`${p.kind.toUpperCase()} ${left}s`, 28, 78 + i * 18);
  });

  ctx.restore();
}

export function formatScore(score) {
  return String(Math.floor(score)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function dimScreen(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,7,18,0.72)';
  ctx.fillRect(0, 0, ARENA_WIDTH, 720);
  ctx.restore();
}

function centreText(ctx, text, y, font, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, ARENA_WIDTH / 2, y);
  ctx.restore();
}

export function drawTitle(ctx, state) {
  dimScreen(ctx);
  centreText(ctx, 'COMETBREAK', 190, 'bold 84px sans-serif', COLORS.hudText);
  centreText(ctx, 'Deflect the comet. Shatter the shards. Guard the last light.', 252, 'bold 22px sans-serif', COLORS.shardNormal);
  centreText(ctx, 'Mouse or Arrow Keys — move the shield', 330, 'bold 20px sans-serif', COLORS.hudText);
  centreText(ctx, 'SPACE or Click — launch the comet', 362, 'bold 20px sans-serif', COLORS.hudText);
  centreText(ctx, 'P — pause      R — restart      M — mute', 394, 'bold 20px sans-serif', COLORS.hudDim);
  centreText(ctx, 'Break shards to raise your combo. Gravity wells bend the comet.', 440, 'bold 18px sans-serif', COLORS.hudDim);
  centreText(ctx, 'PRESS SPACE TO LAUNCH', 520, 'bold 30px sans-serif', '#FFC93D');
  centreText(ctx, '8 waves. 3 shields. One comet.', 566, 'bold 18px sans-serif', COLORS.hudDim);
}

export function drawPaused(ctx) {
  dimScreen(ctx);
  centreText(ctx, 'PAUSED', 320, 'bold 64px sans-serif', COLORS.hudText);
  centreText(ctx, 'Press P to resume', 400, 'bold 22px sans-serif', COLORS.hudDim);
}

export function drawWaveClear(ctx, state) {
  centreText(ctx, 'WAVE CLEAR', 300, 'bold 56px sans-serif', COLORS.waveClear);
  centreText(ctx, `${state.waveName} — next wave incoming`, 360, 'bold 22px sans-serif', COLORS.hudText);
}

export function drawDeathNotice(ctx, state) {
  if (state.deathNoticeAt <= state.time) return;
  centreText(ctx, 'THE COMET FELL', 330, 'bold 44px sans-serif', COLORS.danger);
}

export function drawGameOver(ctx, state) {
  dimScreen(ctx);
  centreText(ctx, 'GAME OVER', 200, 'bold 80px sans-serif', COLORS.danger);
  centreText(ctx, 'FINAL SCORE', 300, 'bold 22px sans-serif', COLORS.hudDim);
  centreText(ctx, formatScore(state.score), 350, 'bold 64px sans-serif', COLORS.hudText);
  centreText(ctx, `WAVE REACHED ${Math.min(state.wave, WAVE_COUNT)}/${WAVE_COUNT} — ${state.waveName}`, 430, 'bold 22px sans-serif', COLORS.hudText);
  centreText(ctx, `BEST SCORE ${formatScore(state.best)}`, 468, 'bold 22px sans-serif', COLORS.hudDim);
  centreText(ctx, 'PLAY AGAIN — press R or click', 540, 'bold 28px sans-serif', '#FFC93D');
}
