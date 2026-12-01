// wells.js — gravity wells: small dark planets that bend the comet's
// path as it passes. They never swallow the comet and never kill it;
// they only curve its flight, which the player reads from the ring and
// the curved arrow drawn around each well.
import { WELL_RADIUS, WELL_PULL, COLORS } from './config.js';

// Bend a comet toward the well while it is inside the radius of effect.
// The pull grows nearer the centre but the comet always escapes: the
// velocity is re-normalised to the comet's own speed afterwards.
export function applyGravityWell(comet, well, dt) {
  const dx = well.x - comet.x;
  const dy = well.y - comet.y;
  const dist = Math.hypot(dx, dy);
  if (dist === 0 || dist > well.radius) return;
  const closeness = 1 - dist / well.radius;
  const pull = well.strength * (0.35 + 0.65 * closeness) * dt;
  comet.vx += (dx / dist) * pull;
  comet.vy += (dy / dist) * pull;
  const len = Math.hypot(comet.vx, comet.vy) || 1;
  comet.vx = (comet.vx / len) * comet.speed;
  comet.vy = (comet.vy / len) * comet.speed;
}

export function createWell(x, y) {
  return { x, y, radius: WELL_RADIUS, strength: WELL_PULL };
}

export function drawWells(ctx, wells, time) {
  for (const well of wells) {
    const pulse = 1 + Math.sin(time * 2 + well.x) * 0.04;
    ctx.save();
    // Dark core.
    ctx.fillStyle = '#12082E';
    ctx.beginPath();
    ctx.arc(well.x, well.y, 34 * pulse, 0, Math.PI * 2);
    ctx.fill();
    // Glowing ring.
    ctx.strokeStyle = COLORS.well;
    ctx.lineWidth = 4;
    ctx.shadowColor = COLORS.well;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(well.x, well.y, 40 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Curved arrow showing the bend direction (clockwise).
    ctx.strokeStyle = COLORS.wellRing;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(well.x, well.y, 58, -0.6, 1.1);
    ctx.stroke();
    const tipX = well.x + Math.cos(1.1) * 58;
    const tipY = well.y + Math.sin(1.1) * 58;
    ctx.fillStyle = COLORS.wellRing;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - 12, tipY - 2);
    ctx.lineTo(tipX - 2, tipY - 12);
    ctx.closePath();
    ctx.fill();
    // Faint radius of effect, so the player can read the danger zone.
    ctx.strokeStyle = 'rgba(122,77,255,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(well.x, well.y, well.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
