// shield.js — the shield the player moves along the bottom of the arena.
// Mouse sets its target directly; arrow keys drive it at a fixed speed.
// Its width grows while the Wide Shield power-up is active.
import {
  ARENA_WIDTH,
  SHIELD_Y,
  SHIELD_HEIGHT,
  SHIELD_WIDTH,
  SHIELD_SPEED,
  SHIELD_WIDE_MULTIPLIER,
  COLORS,
} from './config.js';

export function createShield() {
  return {
    x: ARENA_WIDTH / 2,
    y: SHIELD_Y,
    width: SHIELD_WIDTH,
    height: SHIELD_HEIGHT,
    wideUntil: 0,
  };
}

export function shieldWidth(shield, now) {
  return now < shield.wideUntil ? shield.width * SHIELD_WIDE_MULTIPLIER : shield.width;
}

export function moveShield(shield, input, dt, now) {
  const half = shieldWidth(shield, now) / 2;
  if (input.mouseActive) {
    // The mouse answers in the same frame: snap straight to the cursor.
    shield.x = Math.max(half, Math.min(ARENA_WIDTH - half, input.mouseX));
    return;
  }
  let dir = 0;
  if (input.leftHeld) dir -= 1;
  if (input.rightHeld) dir += 1;
  if (dir !== 0) {
    shield.x = Math.max(half, Math.min(ARENA_WIDTH - half, shield.x + dir * SHIELD_SPEED * dt));
  }
}

export function drawShield(ctx, shield, now) {
  const w = shieldWidth(shield, now);
  const x = shield.x - w / 2;
  const y = shield.y;
  const h = shield.height;
  ctx.save();
  ctx.shadowColor = COLORS.shield;
  ctx.shadowBlur = 18;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#8FF7EF');
  grad.addColorStop(0.5, COLORS.shield);
  grad.addColorStop(1, COLORS.shieldGlow);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.shadowBlur = 0;
  // A bright core line so the shield reads even when shrunk.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, x + 6, y + h / 2 - 2, w - 12, 4, 2);
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
