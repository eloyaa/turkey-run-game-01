// world.js — the farmyard, the barn and the kitchen: scenery that scrolls by.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, COLORS, STAGE_FARMYARD_END, STAGE_BARN_END, ESCAPE_DISTANCE } from './config.js';
import { mulberry32 } from './random.js';

export function stageFor(distance) {
  if (distance < STAGE_FARMYARD_END) return 'farmyard';
  if (distance < STAGE_BARN_END) return 'barn';
  if (distance < ESCAPE_DISTANCE) return 'kitchen';
  return 'woods';
}

export function stageLabel(stage) {
  if (stage === 'farmyard') return 'THE FARMYARD';
  if (stage === 'barn') return 'THE BARN';
  if (stage === 'kitchen') return 'THE KITCHEN';
  return 'THE WOODS';
}

export class World {
  constructor() {
    this.trees = [];
    this.bushes = [];
    this.clouds = [];
    this.leaves = [];
    const rng = mulberry32(20261127);
    for (let i = 0; i < 40; i++) {
      this.trees.push({ x: i * 340 + rng() * 200, size: 0.8 + rng() * 0.7, kind: rng() < 0.5 ? 'oak' : 'pine' });
    }
    for (let i = 0; i < 30; i++) {
      this.bushes.push({ x: i * 420 + rng() * 260, size: 0.7 + rng() * 0.8 });
    }
    for (let i = 0; i < 8; i++) {
      this.clouds.push({ x: i * 320 + rng() * 200, y: 50 + rng() * 90, speed: 6 + rng() * 10 });
    }
    for (let i = 0; i < 26; i++) {
      this.leaves.push({ x: rng() * 2400, y: 100 + rng() * 380, size: 4 + rng() * 5, phase: rng() * 6.28, speed: 20 + rng() * 30 });
    }
  }

  skyColor(stage) {
    if (stage === 'farmyard') return COLORS.skyFarm;
    if (stage === 'barn') return COLORS.skyBarn;
    if (stage === 'kitchen') return COLORS.skyKitchen;
    return COLORS.skyWoods;
  }

  groundColor(stage) {
    if (stage === 'farmyard') return COLORS.groundFarm;
    if (stage === 'barn') return COLORS.groundBarn;
    if (stage === 'kitchen') return COLORS.groundKitchen;
    return COLORS.groundWoods;
  }

  draw(ctx, distance, now, cameraX) {
    const stage = stageFor(distance);
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, this.skyColor(stage));
    sky.addColorStop(1, '#f7e0a8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
    // Sun.
    ctx.fillStyle = '#fff0b0';
    ctx.beginPath();
    ctx.arc(1120, 90, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 176, 0.4)';
    ctx.beginPath();
    ctx.arc(1120, 90, 62, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drift slowly.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (const c of this.clouds) {
      const cx = ((c.x - cameraX * 0.08 + now * c.speed) % 1500 + 1500) % 1500 - 100;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 56, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, c.y + 6, 40, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Falling autumn leaves.
    for (const leaf of this.leaves) {
      const lx = ((leaf.x - cameraX * 0.25 + now * leaf.speed) % 1500 + 1500) % 1500 - 100;
      const ly = leaf.y + Math.sin(now * 1.4 + leaf.phase) * 14;
      ctx.fillStyle = leaf.phase > 3 ? '#d97b2b' : '#c94f2e';
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(now + leaf.phase) * 0.8);
      ctx.fillRect(-leaf.size / 2, -leaf.size / 3, leaf.size, leaf.size * 0.66);
      ctx.restore();
    }
    if (stage === 'kitchen') {
      this.drawKitchenBackdrop(ctx, cameraX);
    } else {
      this.drawFarmBackdrop(ctx, distance, cameraX, stage);
    }
    // Ground.
    ctx.fillStyle = this.groundColor(stage);
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 6);
    // Ground texture ticks scrolling with the world.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    const offset = cameraX % 90;
    for (let x = -offset; x < CANVAS_WIDTH; x += 90) {
      ctx.fillRect(x, GROUND_Y + 26, 34, 4);
      ctx.fillRect(x + 44, GROUND_Y + 62, 26, 4);
    }
    if (stage === 'woods') {
      this.drawWoodsGate(ctx, cameraX, distance);
    }
  }

  drawFarmBackdrop(ctx, distance, cameraX, stage) {
    // Distant trees.
    for (const t of this.trees) {
      const tx = ((t.x - cameraX * 0.35) % 2600 + 2600) % 2600 - 200;
      const base = GROUND_Y;
      const h = 130 * t.size;
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(tx - 5, base - h * 0.4, 10, h * 0.4);
      ctx.fillStyle = t.kind === 'oak' ? '#c96a2e' : '#5d7a45';
      ctx.beginPath();
      if (t.kind === 'oak') {
        ctx.arc(tx, base - h * 0.55, 46 * t.size, 0, Math.PI * 2);
        ctx.arc(tx - 30 * t.size, base - h * 0.42, 30 * t.size, 0, Math.PI * 2);
        ctx.arc(tx + 30 * t.size, base - h * 0.42, 30 * t.size, 0, Math.PI * 2);
      } else {
        ctx.moveTo(tx, base - h);
        ctx.lineTo(tx - 34 * t.size, base - h * 0.35);
        ctx.lineTo(tx + 34 * t.size, base - h * 0.35);
        ctx.closePath();
      }
      ctx.fill();
    }
    // The big red barn sits mid-distance in the barn stage.
    if (stage === 'barn' || stage === 'farmyard') {
      const barnX = ((2400 - cameraX * 0.5) % 3600 + 3600) % 3600 - 400;
      ctx.fillStyle = '#a83a2a';
      ctx.fillRect(barnX, GROUND_Y - 190, 260, 190);
      ctx.fillStyle = '#7a2a1e';
      ctx.beginPath();
      ctx.moveTo(barnX - 14, GROUND_Y - 190);
      ctx.lineTo(barnX + 130, GROUND_Y - 260);
      ctx.lineTo(barnX + 274, GROUND_Y - 190);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d1f14';
      ctx.fillRect(barnX + 100, GROUND_Y - 110, 60, 110);
      ctx.strokeStyle = '#e8d8b0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(barnX + 100, GROUND_Y - 110);
      ctx.lineTo(barnX + 160, GROUND_Y);
      ctx.moveTo(barnX + 160, GROUND_Y - 110);
      ctx.lineTo(barnX + 100, GROUND_Y);
      ctx.stroke();
    }
    // Bushes and pumpkins in the foreground.
    for (const b of this.bushes) {
      const bx = ((b.x - cameraX * 0.7) % 2600 + 2600) % 2600 - 150;
      ctx.fillStyle = '#6a8a3f';
      ctx.beginPath();
      ctx.arc(bx, GROUND_Y - 8, 26 * b.size, 0, Math.PI * 2);
      ctx.fill();
      if (Math.floor(b.x) % 3 === 0) {
        ctx.fillStyle = '#d97b2b';
        ctx.beginPath();
        ctx.arc(bx + 34, GROUND_Y - 8, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5d8a3a';
        ctx.fillRect(bx + 30, GROUND_Y - 24, 4, 10);
      }
    }
    // Fence posts scrolling by.
    ctx.fillStyle = '#8a6a42';
    const foff = cameraX % 130;
    for (let x = -foff; x < CANVAS_WIDTH; x += 130) {
      ctx.fillRect(x, GROUND_Y - 46, 8, 46);
    }
    ctx.fillRect(0, GROUND_Y - 40, CANVAS_WIDTH, 6);
  }

  drawKitchenBackdrop(ctx, cameraX) {
    // Tiled kitchen wall, a window and hanging pots.
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
    ctx.strokeStyle = 'rgba(120, 90, 60, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 0; y < GROUND_Y; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    for (let x = 0; x < CANVAS_WIDTH; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    // Window with the farm outside.
    const wx = 880 - ((cameraX * 0.1) % 200);
    ctx.fillStyle = '#7a9a5a';
    ctx.fillRect(wx, 110, 180, 150);
    ctx.fillStyle = '#f7c873';
    ctx.fillRect(wx, 110, 180, 150);
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(wx + 60, 220, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3a17';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, 110, 180, 150);
    ctx.beginPath();
    ctx.moveTo(wx + 90, 110);
    ctx.lineTo(wx + 90, 260);
    ctx.moveTo(wx, 185);
    ctx.lineTo(wx + 180, 185);
    ctx.stroke();
    // Hanging pots.
    for (let i = 0; i < 4; i++) {
      const px = 120 + i * 150;
      ctx.strokeStyle = '#4a4a52';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, 90, 34, 0, Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#6a6a72';
      ctx.beginPath();
      ctx.arc(px, 92, 30, 0, Math.PI);
      ctx.fill();
    }
    // The big kitchen table Tom must cross.
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(0, GROUND_Y - 26, CANVAS_WIDTH, 26);
  }

  drawWoodsGate(ctx, cameraX, distance) {
    // The forest edge: tall pines and the freedom sign.
    const gateX = 980 - (distance - ESCAPE_DISTANCE) * 0;
    for (let i = 0; i < 6; i++) {
      const tx = gateX + i * 90;
      ctx.fillStyle = '#4a6a35';
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 260);
      ctx.lineTo(tx - 52, GROUND_Y);
      ctx.lineTo(tx + 52, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(gateX - 30, GROUND_Y - 120, 12, 120);
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(gateX - 70, GROUND_Y - 170, 100, 56);
    ctx.fillStyle = '#3a5a2a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WOODS', gateX - 20, GROUND_Y - 148);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('FREEDOM!', gateX - 20, GROUND_Y - 126);
  }
}
