// turkey.js — Tom the turkey: run, jump, double jump, duck and slide.
import {
  GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, MAX_FALL,
  GROUND_Y, TURKEY_X, TURKEY_WIDTH, TURKEY_HEIGHT, TURKEY_DUCK_HEIGHT, COLORS,
} from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y - TURKEY_HEIGHT;
    this.vy = 0;
    this.width = TURKEY_WIDTH;
    this.height = TURKEY_HEIGHT;
    this.onGround = true;
    this.jumpsUsed = 0;
    this.ducking = false;
    this.invulnerableUntil = 0;
    this.runPhase = 0;
    this.alive = true;
  }

  get bottom() {
    return this.y + this.height;
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  tryJump(audio) {
    if (!this.alive) return;
    if (this.onGround) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.jumpsUsed = 1;
      this.ducking = false;
      if (audio) audio.jump();
    } else if (this.jumpsUsed < 2) {
      this.vy = DOUBLE_JUMP_VELOCITY;
      this.jumpsUsed = 2;
      if (audio) audio.jump();
    }
  }

  update(dt, duckHeld, speed) {
    if (!this.alive) return;
    this.vy = Math.min(this.vy + GRAVITY * dt, MAX_FALL);
    this.y += this.vy * dt;
    if (this.vy >= 0 && this.y >= GROUND_Y - this.height) {
      this.y = GROUND_Y - this.height;
      this.vy = 0;
      this.onGround = true;
      this.jumpsUsed = 0;
    } else {
      this.onGround = false;
    }
    // Stance is decided AFTER the landing check, so Tom ducks on the very
    // frame he lands instead of standing up into a swinging knife for a
    // frame, and so jumping out of a duck works (before, the landing check
    // saw the duck's higher y, re-grounded Tom and cancelled the jump).
    this.ducking = duckHeld && this.onGround;
    this.height = this.ducking ? TURKEY_DUCK_HEIGHT : TURKEY_HEIGHT;
    if (this.onGround) this.y = GROUND_Y - this.height;
    this.runPhase += dt * (speed / 28);
  }

  hit(now) {
    this.invulnerableUntil = now + 1.2;
  }

  isInvulnerable(now) {
    return now < this.invulnerableUntil;
  }

  draw(ctx, now) {
    if (this.isInvulnerable(now) && Math.floor(now * 12) % 2 === 0) return;
    const x = this.x;
    const y = this.y;
    const w = this.width;
    const h = this.height;
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 10 : 6;
    ctx.save();
    // Tail feathers fanned behind.
    ctx.fillStyle = COLORS.turkeyFeather;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(x + 8, y + h * 0.42);
      ctx.rotate(-0.5 + i * 0.32);
      ctx.beginPath();
      ctx.ellipse(-16, -8, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.4, y + h - 4);
    ctx.lineTo(x + w * 0.4 + legSwing, GROUND_Y);
    ctx.moveTo(x + w * 0.62, y + h - 4);
    ctx.lineTo(x + w * 0.62 - legSwing, GROUND_Y);
    ctx.stroke();
    // Body.
    ctx.fillStyle = COLORS.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.45, y + h * 0.55, w * 0.42, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = COLORS.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.42, y + h * 0.58, w * 0.24, h * 0.24, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck.
    ctx.fillStyle = COLORS.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.82, y + h * 0.2, w * 0.16, h * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = COLORS.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.92, y + h * 0.16);
    ctx.lineTo(x + w * 1.12, y + h * 0.22);
    ctx.lineTo(x + w * 0.92, y + h * 0.3);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = COLORS.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.94, y + h * 0.34, 5, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x + w * 0.84, y + h * 0.14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + w * 0.85, y + h * 0.13, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
