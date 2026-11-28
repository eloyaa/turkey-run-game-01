// screens.js — the title screen and the caught / escaped end screens.
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from './config.js';

export function drawTitle(ctx, now, best) {
  const bob = Math.sin(now * 2) * 8;
  // Warm autumn backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, '#f7c873');
  sky.addColorStop(1, '#e8956b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(1120, 90, 42, 0, Math.PI * 2);
  ctx.fill();
  // Farm silhouette.
  ctx.fillStyle = '#a83a2a';
  ctx.fillRect(80, 470, 220, 130);
  ctx.beginPath();
  ctx.moveTo(66, 470);
  ctx.lineTo(190, 400);
  ctx.lineTo(314, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(980, 520, 180, 80);
  ctx.beginPath();
  ctx.ellipse(1070, 520, 90, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a4713b';
  ctx.fillRect(0, 600, CANVAS_WIDTH, 120);
  // Tom, front and centre.
  drawBigTurkey(ctx, 640, 330 + bob, now);
  // Title.
  ctx.fillStyle = '#4a2410';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText("TOM'S GREAT", CANVAS_WIDTH / 2, 130);
  ctx.fillText('ESCAPE', CANVAS_WIDTH / 2, 214);
  ctx.fillStyle = '#d43d2a';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('A turkey runs for his life this Thanksgiving', CANVAS_WIDTH / 2, 258);
  // Instructions panel.
  ctx.fillStyle = 'rgba(40, 24, 10, 0.72)';
  ctx.beginPath();
  ctx.roundRect(390, 470, 500, 150, 14);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('↑ / SPACE / CLICK  —  jump (twice for a double jump)', CANVAS_WIDTH / 2, 508);
  ctx.fillText('↓  —  duck under the swinging knife', CANVAS_WIDTH / 2, 540);
  ctx.fillText('← / →  —  slow down / sprint    •    P pause    •    M mute', CANVAS_WIDTH / 2, 572);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Outrun Farmer Bram, dodge the oven and the knives,', CANVAS_WIDTH / 2, 606);
  ctx.fillText('grab corn — and reach the woods 1,400 m away!', CANVAS_WIDTH / 2, 632);
  // Start prompt, blinking.
  if (Math.floor(now * 2) % 2 === 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO START', CANVAS_WIDTH / 2, 682);
  }
  if (best > 0) {
    ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`BEST RUN: ${Math.floor(best)} m`, CANVAS_WIDTH / 2, 446);
  }
}

function drawBigTurkey(ctx, cx, cy, now) {
  const legSwing = Math.sin(now * 6) * 8;
  ctx.save();
  ctx.translate(cx, cy);
  // Tail feathers.
  ctx.fillStyle = COLORS.turkeyFeather;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(-0.5 + i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-52, -14, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 52);
  ctx.lineTo(-14 + legSwing, 84);
  ctx.moveTo(14, 52);
  ctx.lineTo(14 - legSwing, 84);
  ctx.stroke();
  // Body.
  ctx.fillStyle = COLORS.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 10, 62, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-6, 14, 34, 28, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = COLORS.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(48, -52, 24, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(68, -58);
  ctx.lineTo(96, -48);
  ctx.lineTo(68, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(70, -30, 8, 13, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(52, -60, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnd(ctx, result, score, distance, corn, best) {
  const escaped = result === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(30, 70, 30, 0.55)' : 'rgba(60, 16, 8, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = escaped ? '#b8e6a0' : '#ff9d8a';
  ctx.font = 'bold 76px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 210);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(
    escaped
      ? 'Tom made it to the woods — no Thanksgiving dinner today!'
      : 'Farmer Bram got his turkey. The oven was already hot…',
    CANVAS_WIDTH / 2,
    264,
  );
  // Stats panel.
  ctx.fillStyle = 'rgba(40, 24, 10, 0.72)';
  ctx.beginPath();
  ctx.roundRect(440, 310, 400, 190, 14);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE  ${score}`, CANVAS_WIDTH / 2, 356);
  ctx.fillText(`DISTANCE  ${Math.floor(distance)} m`, CANVAS_WIDTH / 2, 396);
  ctx.fillText(`CORN  ${corn}`, CANVAS_WIDTH / 2, 436);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.fillText(`BEST  ${Math.floor(Math.max(best, distance))} m`, CANVAS_WIDTH / 2, 476);
  if (Math.floor(performance.now() / 500) % 2 === 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', CANVAS_WIDTH / 2, 570);
  }
}
