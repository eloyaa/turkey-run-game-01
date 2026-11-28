// farmer.js — Farmer Bram: he chases, searches at haystacks, and corners Tom.
import { GROUND_Y, COLORS, FARMER_GAP_START } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER_GAP_START;
    this.x = 0;
    this.runPhase = 0;
    this.searchingUntil = 0;
    this.grumbleUntil = 0;
    this.state = 'chase';
  }

  get frontX() {
    return this.x + 62;
  }

  // gap: pixels between the farmer's front and Tom's tail. Smaller = closer.
  update(dt, turkeyX, speed, now, audio) {
    this.runPhase += dt * (speed / 24);
    if (now < this.searchingUntil) {
      this.state = 'search';
      return;
    }
    this.state = 'chase';
    // He gains ground whenever Tom dawdles and loses it when Tom sprints.
    const BASE_SPEED = 270;
    if (speed < BASE_SPEED) {
      this.gap -= (BASE_SPEED - speed) * 0.12 * dt;
    } else {
      this.gap += (speed - BASE_SPEED) * 0.06 * dt;
    }
    if (this.gap > 430) this.gap = 430;
    if (this.gap < 10) this.gap = 10;
    this.x = turkeyX - this.gap - 62;
    if (this.gap < 130 && now > this.grumbleUntil) {
      this.grumbleUntil = now + 3.5;
      if (audio) audio.farmerGrumble();
    }
  }

  // Tom ducked into a haystack: Bram stops, scratches his head, loses time.
  startSearch(now, duration) {
    this.searchingUntil = now + duration;
    this.state = 'search';
  }

  isSearching(now) {
    return now < this.searchingUntil;
  }

  // Tom stumbled: Bram surges forward.
  surge(amount) {
    this.gap = Math.max(10, this.gap - amount);
  }

  // Tom sped away or grabbed corn: Bram falls back a little.
  fallBack(amount) {
    this.gap = Math.min(430, this.gap + amount);
  }

  draw(ctx) {
    const x = this.x;
    const y = GROUND_Y - 108;
    const legSwing = Math.sin(this.runPhase) * 9;
    ctx.save();
    // Legs.
    ctx.strokeStyle = COLORS.farmerOveralls;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 78);
    ctx.lineTo(x + 26 + legSwing, GROUND_Y);
    ctx.moveTo(x + 42, y + 78);
    ctx.lineTo(x + 42 - legSwing, GROUND_Y);
    ctx.stroke();
    // Body: overalls.
    ctx.fillStyle = COLORS.farmerOveralls;
    ctx.fillRect(x + 16, y + 42, 38, 40);
    ctx.fillStyle = COLORS.farmerShirt;
    ctx.fillRect(x + 16, y + 42, 38, 16);
    // Arms pumping, one hand holding the pitchfork.
    ctx.strokeStyle = COLORS.farmerShirt;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 50);
    ctx.lineTo(x + 4, y + 62 - legSwing * 0.5);
    ctx.moveTo(x + 50, y + 50);
    ctx.lineTo(x + 66, y + 60 + legSwing * 0.5);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = '#8a8a92';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 66, y + 96);
    ctx.lineTo(x + 78, y + 8);
    ctx.moveTo(x + 72, y + 8);
    ctx.lineTo(x + 78, y + 22);
    ctx.moveTo(x + 84, y + 8);
    ctx.lineTo(x + 78, y + 22);
    ctx.stroke();
    // Head.
    ctx.fillStyle = COLORS.farmerSkin;
    ctx.beginPath();
    ctx.arc(x + 35, y + 28, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beard.
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath();
    ctx.ellipse(x + 35, y + 40, 11, 7, 0, 0, Math.PI);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = COLORS.farmerHat;
    ctx.beginPath();
    ctx.ellipse(x + 35, y + 18, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 22, y + 2, 26, 14);
    // Angry eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 28, y + 24, 4, 3);
    ctx.fillRect(x + 38, y + 24, 4, 3);
    ctx.restore();
  }
}
