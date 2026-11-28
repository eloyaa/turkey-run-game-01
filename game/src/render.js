// render.js — draws one frame: world, haystacks, corn, hazards, farmer, Tom.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y } from './config.js';
import { OBSTACLE_KINDS } from './obstacles.js';

export function drawHaystack(ctx, x) {
  ctx.save();
  ctx.fillStyle = '#d8a93c';
  ctx.beginPath();
  ctx.ellipse(x + 45, GROUND_Y - 30, 52, 42, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#b8892a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + 45, GROUND_Y - 30, 38, 30, 0, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#a67c22';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 45 + i * 12, GROUND_Y - 66);
    ctx.lineTo(x + 45 + i * 14, GROUND_Y - 26);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d8a3a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE!', x + 45, GROUND_Y - 78);
  ctx.restore();
}

export function drawFrame(ctx, game) {
  const { world, turkey, farmer, obstacles, collectibles, haystacks, particles, now, cameraX, distance } = game;
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  world.draw(ctx, distance, now, cameraX);
  for (const hay of haystacks) {
    if (hay.x + 90 < 0 || hay.x > CANVAS_WIDTH) continue;
    drawHaystack(ctx, hay.x);
  }
  for (const corn of collectibles) {
    if (corn.taken) continue;
    if (corn.x + 30 < 0 || corn.x > CANVAS_WIDTH) continue;
    corn.draw(ctx, now);
  }
  for (const ob of obstacles) {
    if (ob.right < -20 || ob.left > CANVAS_WIDTH + 20) continue;
    ob.draw(ctx, now);
  }
  farmer.draw(ctx);
  turkey.draw(ctx, now);
  particles.draw(ctx);
  // Knife-fall warning markers are drawn by the obstacle itself.
  if (game.mode === 'playing' || game.mode === 'paused' || game.mode === 'shot') {
    game.hud.draw(ctx, {
      score: game.score,
      distance: game.distance,
      lives: game.lives,
      farmerGap: farmer.gap,
      stage: game.stage,
      speed: game.speed,
      muted: game.audio.muted,
      best: game.best,
    });
    game.hud.drawStageBanner(ctx, game.bannerText, game.bannerAlpha);
  }
  if (game.mode === 'paused') game.hud.drawPause(ctx);
}

export function obstacleIsGroundHazard(ob) {
  return ob.kind === OBSTACLE_KINDS.OVEN
    || ob.kind === OBSTACLE_KINDS.HAY_BALE
    || ob.kind === OBSTACLE_KINDS.FENCE
    || ob.kind === OBSTACLE_KINDS.KNIFE_GROUND
    || (ob.kind === OBSTACLE_KINDS.KNIFE_FALL && ob.fallState !== 'warn');
}
