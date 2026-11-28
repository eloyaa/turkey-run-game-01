// obstacles.js — the oven, the carving knife, the hay bale and the fence.
import { GROUND_Y, COLORS } from './config.js';

export const OBSTACLE_KINDS = {
  OVEN: 'oven',
  KNIFE_GROUND: 'knifeGround',
  KNIFE_SWING: 'knifeSwing',
  KNIFE_FALL: 'knifeFall',
  HAY_BALE: 'hayBale',
  FENCE: 'fence',
};

export class Obstacle {
  constructor(kind, x, seed = 0) {
    this.kind = kind;
    this.x = x;
    this.seed = seed;
    this.passed = false;
    this.hit = false;
    this.swingPhase = seed * 1.7;
    this.fallState = 'warn';
    this.fallTimer = 0;
    this.dropY = -140;
    this.width = 0;
    this.height = 0;
    this.y = GROUND_Y;
    switch (kind) {
      case OBSTACLE_KINDS.OVEN:
        this.width = 92;
        this.height = 96;
        this.y = GROUND_Y - this.height;
        break;
      case OBSTACLE_KINDS.KNIFE_GROUND:
        this.width = 74;
        this.height = 34;
        this.y = GROUND_Y - this.height;
        break;
      case OBSTACLE_KINDS.KNIFE_SWING:
        this.width = 30;
        this.height = 150;
        this.y = GROUND_Y - 260;
        break;
      case OBSTACLE_KINDS.KNIFE_FALL:
        this.width = 56;
        this.height = 130;
        this.y = -140;
        break;
      case OBSTACLE_KINDS.HAY_BALE:
        this.width = 78;
        this.height = 62;
        this.y = GROUND_Y - this.height;
        break;
      case OBSTACLE_KINDS.FENCE:
        this.width = 46;
        this.height = 58;
        this.y = GROUND_Y - this.height;
        break;
      default:
        this.width = 60;
        this.height = 60;
        this.y = GROUND_Y - this.height;
    }
  }

  get left() {
    return this.x;
  }

  get right() {
    return this.x + this.width;
  }

  get top() {
    if (this.kind === OBSTACLE_KINDS.KNIFE_SWING) return this.y + 60;
    if (this.kind === OBSTACLE_KINDS.KNIFE_FALL) return this.dropY;
    return this.y;
  }

  get bottom() {
    if (this.kind === OBSTACLE_KINDS.KNIFE_SWING) return this.y + this.height;
    if (this.kind === OBSTACLE_KINDS.KNIFE_FALL) return this.dropY + this.height;
    return this.y + this.height;
  }

  // Solid box Tom must jump over (ground hazards) or duck under (swinging knife).
  get solidTop() {
    if (this.kind === OBSTACLE_KINDS.KNIFE_SWING) return GROUND_Y - 96;
    return this.top;
  }

  update(dt) {
    if (this.kind === OBSTACLE_KINDS.KNIFE_SWING) {
      this.swingPhase += dt * 2.2;
    }
    if (this.kind === OBSTACLE_KINDS.KNIFE_FALL) {
      this.fallTimer += dt;
      if (this.fallState === 'warn' && this.fallTimer > 0.75) {
        this.fallState = 'drop';
      } else if (this.fallState === 'drop') {
        this.dropY += 1500 * dt;
        if (this.dropY >= GROUND_Y - this.height) {
          this.dropY = GROUND_Y - this.height;
          this.fallState = 'stuck';
        }
      }
    }
  }

  draw(ctx, now) {
    ctx.save();
    if (this.kind === OBSTACLE_KINDS.OVEN) this.drawOven(ctx, now);
    else if (this.kind === OBSTACLE_KINDS.KNIFE_GROUND) this.drawGroundKnife(ctx);
    else if (this.kind === OBSTACLE_KINDS.KNIFE_SWING) this.drawSwingKnife(ctx);
    else if (this.kind === OBSTACLE_KINDS.KNIFE_FALL) this.drawFallKnife(ctx, now);
    else if (this.kind === OBSTACLE_KINDS.HAY_BALE) this.drawHayBale(ctx);
    else if (this.kind === OBSTACLE_KINDS.FENCE) this.drawFence(ctx);
    ctx.restore();
  }

  drawOven(ctx, now) {
    const flicker = 0.75 + Math.sin(now * 9 + this.seed) * 0.25;
    ctx.fillStyle = COLORS.ovenBody;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillStyle = '#33333a';
    ctx.fillRect(this.x - 6, this.y - 10, this.width + 12, 12);
    ctx.fillStyle = COLORS.ovenDoor;
    ctx.fillRect(this.x + 12, this.y + 22, this.width - 24, this.height - 34);
    ctx.fillStyle = `rgba(255, 122, 26, ${flicker})`;
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2, this.y + 52, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2, this.y + 56, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', this.x + this.width / 2, this.y + 14);
    ctx.fillStyle = '#66666e';
    ctx.fillRect(this.x + this.width - 14, this.y - 34, 10, 26);
  }

  drawGroundKnife(ctx) {
    // A carving knife lying blade-up on the ground: jump it, never step on it.
    ctx.fillStyle = COLORS.knifeHandle;
    ctx.fillRect(this.x, this.y + 12, 22, 12);
    ctx.fillStyle = COLORS.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(this.x + 22, this.y + 6);
    ctx.lineTo(this.x + this.width, this.y + 16);
    ctx.lineTo(this.x + 22, this.y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x + 28, this.y + 12);
    ctx.lineTo(this.x + this.width - 8, this.y + 16);
    ctx.stroke();
  }

  drawSwingKnife(ctx) {
    // A carving knife swinging from a hook: duck under the blade's arc.
    const swing = Math.sin(this.swingPhase) * 0.55;
    const pivotX = this.x + 15;
    const pivotY = this.y;
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX - 20, pivotY - 8);
    ctx.lineTo(pivotX + 20, pivotY - 8);
    ctx.stroke();
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(swing);
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 60);
    ctx.stroke();
    ctx.fillStyle = COLORS.knifeHandle;
    ctx.fillRect(-6, 58, 12, 26);
    ctx.fillStyle = COLORS.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-13, 84);
    ctx.lineTo(13, 84);
    ctx.lineTo(0, 150);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawFallKnife(ctx, now) {
    if (this.fallState === 'warn') {
      const blink = Math.floor(now * 8) % 2 === 0;
      ctx.fillStyle = blink ? 'rgba(212, 61, 42, 0.75)' : 'rgba(212, 61, 42, 0.3)';
      ctx.beginPath();
      ctx.ellipse(this.x + this.width / 2, GROUND_Y + 4, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d43d2a';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', this.x + this.width / 2, GROUND_Y - 60);
      ctx.fillStyle = 'rgba(216, 220, 226, 0.35)';
      ctx.fillRect(this.x + this.width / 2 - 13, -10, 26, 120);
    } else {
      ctx.fillStyle = COLORS.knifeHandle;
      ctx.fillRect(this.x + this.width / 2 - 7, this.dropY, 14, 30);
      ctx.fillStyle = COLORS.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(this.x + 2, this.dropY + 30);
      ctx.lineTo(this.x + this.width - 2, this.dropY + 30);
      ctx.lineTo(this.x + this.width / 2, this.dropY + this.height);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawHayBale(ctx) {
    ctx.fillStyle = '#d8a93c';
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8892a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 - 8, this.height / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#a67c22';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(this.x + this.width / 2 - 14, this.y + this.height / 2 + i * 8);
      ctx.lineTo(this.x + this.width / 2 + 14, this.y + this.height / 2 + i * 8);
      ctx.stroke();
    }
  }

  drawFence(ctx) {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(this.x + 4, this.y + 6, 8, this.height - 6);
    ctx.fillRect(this.x + this.width - 12, this.y + 6, 8, this.height - 6);
    ctx.fillRect(this.x, this.y + 10, this.width, 9);
    ctx.fillRect(this.x, this.y + 30, this.width, 9);
  }
}
