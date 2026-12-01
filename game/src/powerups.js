// powerups.js — falling power-up capsules dropped by shattered shards.
// Catch one with the shield to use it. At most three may be active at once.
//   wide  Wide Shield: +50% shield width for 15 seconds
//   multi Multi-Comet: the comet splits into three
//   slow  Slow Orbit: comet speed -35% for 10 seconds
//   catch Catch & Aim: the next comet sticks to the shield until launched
import {
  POWERUP_FALL_SPEED,
  POWERUP_SIZE,
  SHIELD_WIDE_SECONDS,
  SLOW_SECONDS,
  SLOW_MULTIPLIER,
  MAX_ACTIVE_POWERUPS,
  COLORS,
} from './config.js';
import { createComet } from './comet.js';
import { shieldWidth } from './shield.js';

export const POWERUP_KIND = {
  WIDE: 'wide',
  MULTI: 'multi',
  SLOW: 'slow',
  CATCH: 'catch',
};

const LABELS = {
  wide: { letter: 'W', name: 'WIDE SHIELD', color: '#35E0D4' },
  multi: { letter: '3', name: 'MULTI-COMET', color: '#FFC93D' },
  slow: { letter: 'S', name: 'SLOW ORBIT', color: '#7A4DFF' },
  catch: { letter: 'C', name: 'CATCH & AIM', color: '#FF5C8A' },
};

export function spawnPowerup(state, x, y) {
  const kinds = [POWERUP_KIND.WIDE, POWERUP_KIND.MULTI, POWERUP_KIND.SLOW, POWERUP_KIND.CATCH];
  const kind = kinds[Math.floor(state.rng() * kinds.length)];
  state.powerups.push({ x, y, vy: POWERUP_FALL_SPEED, kind, size: POWERUP_SIZE });
}

export function updatePowerups(state, dt) {
  for (const p of state.powerups) {
    p.y += p.vy * dt;
  }
  state.powerups = state.powerups.filter((p) => p.y < 730);
}

export function catchPowerups(state) {
  const half = shieldWidth(state.shield, state.time) / 2;
  for (const p of state.powerups) {
    if (
      p.y + p.size / 2 >= state.shield.y &&
      p.y - p.size / 2 <= state.shield.y + state.shield.height &&
      Math.abs(p.x - state.shield.x) <= half + p.size / 2
    ) {
      p.caught = true;
      applyPowerup(state, p.kind);
    }
  }
  state.powerups = state.powerups.filter((p) => !p.caught);
}

export function applyPowerup(state, kind) {
  const active = state.activePowerups;
  if (active.length >= MAX_ACTIVE_POWERUPS && kind !== POWERUP_KIND.MULTI && kind !== POWERUP_KIND.CATCH) {
    return;
  }
  state.audio.powerup();
  if (kind === POWERUP_KIND.WIDE) {
    state.shield.wideUntil = state.time + SHIELD_WIDE_SECONDS;
    active.push({ kind, until: state.time + SHIELD_WIDE_SECONDS });
  } else if (kind === POWERUP_KIND.SLOW) {
    for (const comet of state.comets) comet.speed *= SLOW_MULTIPLIER;
    state.slowUntil = state.time + SLOW_SECONDS;
    active.push({ kind, until: state.time + SLOW_SECONDS });
  } else if (kind === POWERUP_KIND.MULTI) {
    const base = state.comets[0];
    if (base && state.comets.length < 3) {
      const spread = 0.45;
      for (const delta of [-spread, spread]) {
        const angle = Math.atan2(base.vx, -base.vy) + delta;
        const extra = createComet(base.x, base.y, angle, base.speed);
        extra.trail = [...base.trail];
        state.comets.push(extra);
      }
    }
  } else if (kind === POWERUP_KIND.CATCH) {
    state.catchArmed = true;
  }
  state.floaters.push({
    x: state.shield.x,
    y: state.shield.y - 40,
    text: LABELS[kind].name,
    sub: '',
    life: 1.2,
    maxLife: 1.2,
    color: LABELS[kind].color,
  });
}

// Restore comet speed when the slow timer runs out.
export function expirePowerups(state) {
  const before = state.activePowerups.length;
  state.activePowerups = state.activePowerups.filter((p) => state.time < p.until);
  if (state.activePowerups.length !== before && state.time >= state.slowUntil && state.slowUntil > 0) {
    for (const comet of state.comets) comet.speed /= SLOW_MULTIPLIER;
    state.slowUntil = 0;
  }
}

export function drawPowerups(ctx, powerups) {
  for (const p of powerups) {
    const label = LABELS[p.kind];
    ctx.save();
    ctx.shadowColor = label.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#0B1230';
    ctx.strokeStyle = label.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = label.color;
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.letter, p.x, p.y + 1);
    ctx.restore();
  }
}
