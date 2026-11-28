// particles.js — feathers, leaves and corn sparks for hits, pickups and escapes.
export class Particles {
  constructor() {
    this.list = [];
  }

  burst(x, y, count, color, speed = 180, size = 5, gravity = 500) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.list.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 80,
        life: 0.5 + Math.random() * 0.5,
        age: 0,
        size: size * (0.6 + Math.random() * 0.8),
        color,
        gravity,
        spin: (Math.random() - 0.5) * 8,
        rot: Math.random() * Math.PI,
      });
    }
  }

  feathers(x, y, count = 10) {
    this.burst(x, y, count, '#8a5a2b', 220, 7, 320);
    this.burst(x, y, Math.floor(count / 2), '#d8b48f', 160, 5, 300);
  }

  cornSparkle(x, y) {
    this.burst(x, y, 8, '#ffd23e', 140, 4, 200);
  }

  leaves(x, y, count = 3) {
    const colors = ['#d97b2b', '#c94f2e', '#e8a13a'];
    for (let i = 0; i < count; i++) {
      this.burst(x, y, 1, colors[i % colors.length], 60, 6, 120);
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  draw(ctx) {
    for (const p of this.list) {
      const alpha = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      ctx.restore();
    }
  }
}
