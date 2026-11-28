// collectibles.js — corn kernels and golden corn Tom grabs on the run.
import { GROUND_Y, COLORS } from './config.js';

export class Collectible {
  constructor(kind, x, y) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.taken = false;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.width = kind === 'golden' ? 30 : 24;
    this.height = kind === 'golden' ? 30 : 24;
  }

  get value() {
    return this.kind === 'golden' ? 50 : 10;
  }

  draw(ctx, now) {
    const bob = Math.sin(now * 3 + this.bobPhase) * 4;
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2 + bob;
    ctx.save();
    if (this.kind === 'golden') {
      ctx.fillStyle = 'rgba(255, 157, 0, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = this.kind === 'golden' ? COLORS.goldenCorn : COLORS.corn;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 9, 12, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 70, 0, 0.5)';
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.arc(cx - 4 + r * 4, cy - 5, 1.6, 0, Math.PI * 2);
      ctx.arc(cx - 4 + r * 4, cy + 1, 1.6, 0, Math.PI * 2);
      ctx.arc(cx - 4 + r * 4, cy + 6, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d8a3a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx - 6, cy - 20);
    ctx.lineTo(cx + 2, cy - 13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function cornArc(x, groundY, count, golden = false) {
  // A little arc of corn over a jump: the safe path pays.
  const items = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1 || 1);
    const cx = x + t * 150;
    const cy = groundY - 40 - Math.sin(t * Math.PI) * 95;
    items.push(new Collectible(golden && i === Math.floor(count / 2) ? 'golden' : 'corn', cx, cy));
  }
  return items;
}

export function cornRow(x, groundY, count) {
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push(new Collectible('corn', x + i * 44, groundY - 34));
  }
  return items;
}
