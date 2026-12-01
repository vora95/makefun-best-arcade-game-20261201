// comet.js — the comet the player keeps alive. It bounces off walls and
// the shield, bends around gravity wells, and dies only by falling past
// the shield. Its bounce angle off the shield depends on where it lands:
// centre is straight up, the edge is a sharp 60 degrees.
import {
  ARENA_WIDTH,
  ARENA_HEIGHT,
  TOP_WALL_Y,
  COMET_RADIUS,
  COMET_MAX_BOUNCE_ANGLE,
  COMET_TRAIL_LENGTH,
  COLORS,
} from './config.js';
import { shieldWidth } from './shield.js';

export function createComet(x, y, angle, speed) {
  return {
    x,
    y,
    vx: Math.sin(angle) * speed,
    vy: -Math.cos(angle) * speed,
    speed,
    radius: COMET_RADIUS,
    trail: [],
    stuck: false,
  };
}

// Keep the comet's velocity at its current speed after a bend or bounce.
export function normalizeComet(comet) {
  const len = Math.hypot(comet.vx, comet.vy) || 1;
  comet.vx = (comet.vx / len) * comet.speed;
  comet.vy = (comet.vy / len) * comet.speed;
}

export function updateComet(comet, dt, state) {
  if (comet.stuck) {
    comet.x = state.shield.x;
    comet.y = state.shield.y - comet.radius - 2;
    return 'stuck';
  }
  comet.x += comet.vx * dt;
  comet.y += comet.vy * dt;

  // Walls: left, right, top. The floor is death, handled by the caller.
  if (comet.x - comet.radius < 0) {
    comet.x = comet.radius;
    comet.vx = Math.abs(comet.vx);
    state.audio.bounce();
  } else if (comet.x + comet.radius > ARENA_WIDTH) {
    comet.x = ARENA_WIDTH - comet.radius;
    comet.vx = -Math.abs(comet.vx);
    state.audio.bounce();
  }
  if (comet.y - comet.radius < TOP_WALL_Y) {
    comet.y = TOP_WALL_Y + comet.radius;
    comet.vy = Math.abs(comet.vy);
    state.audio.bounce();
  }

  // Shield bounce: only while falling, and only when the comet overlaps it.
  const half = shieldWidth(state.shield, state.time) / 2;
  if (
    comet.vy > 0 &&
    comet.y + comet.radius >= state.shield.y &&
    comet.y - comet.radius <= state.shield.y + state.shield.height &&
    Math.abs(comet.x - state.shield.x) <= half + comet.radius
  ) {
    const offset = Math.max(-1, Math.min(1, (comet.x - state.shield.x) / half));
    const angle = (offset * COMET_MAX_BOUNCE_ANGLE * Math.PI) / 180;
    comet.vx = Math.sin(angle) * comet.speed;
    comet.vy = -Math.cos(angle) * comet.speed;
    comet.y = state.shield.y - comet.radius - 1;
    state.audio.bounce();
    state.combo = 1;
    state.comboShown = 1;
    return 'shield';
  }

  return 'flying';
}

// The comet fell past the shield: the only way to lose a life.
export function cometFell(comet) {
  return comet.y - comet.radius > ARENA_HEIGHT;
}

export function pushCometTrail(comet) {
  comet.trail.push({ x: comet.x, y: comet.y });
  if (comet.trail.length > COMET_TRAIL_LENGTH) comet.trail.shift();
}

export function drawComet(ctx, comet) {
  // Trail: fading orange dots from oldest to newest.
  for (let i = 0; i < comet.trail.length; i++) {
    const p = comet.trail[i];
    const t = (i + 1) / comet.trail.length;
    ctx.save();
    ctx.globalAlpha = t * 0.55;
    ctx.fillStyle = COLORS.cometTrail;
    ctx.beginPath();
    ctx.arc(p.x, p.y, comet.radius * 0.7 * t + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Head: a bright core with an orange halo.
  ctx.save();
  ctx.shadowColor = COLORS.cometTrail;
  ctx.shadowBlur = 24;
  const grad = ctx.createRadialGradient(comet.x, comet.y, 1, comet.x, comet.y, comet.radius + 6);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.45, COLORS.comet);
  grad.addColorStop(1, COLORS.cometTrail);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, comet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
