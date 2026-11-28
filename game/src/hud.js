// hud.js — the in-run HUD: score, distance, lives, stage and the farmer meter.
import { CANVAS_WIDTH, COLORS, MAX_LIVES } from './config.js';
import { stageLabel } from './world.js';

export class Hud {
  draw(ctx, state) {
    const { score, distance, lives, farmerGap, stage, speed, muted, best } = state;
    // Top-left panel: score and distance.
    ctx.fillStyle = COLORS.hudPanel;
    ctx.beginPath();
    ctx.roundRect(14, 14, 300, 84, 12);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE ${score}`, 28, 46);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.fillText(`${Math.floor(distance)} m  •  ${stageLabel(stage)}`, 28, 76);
    // Hearts top-right.
    ctx.fillStyle = COLORS.hudPanel;
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH - 214, 14, 200, 54, 12);
    ctx.fill();
    for (let i = 0; i < MAX_LIVES; i++) {
      const hx = CANVAS_WIDTH - 190 + i * 56;
      const hy = 42;
      ctx.fillStyle = i < lives ? '#e84a5a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10);
      ctx.bezierCurveTo(hx - 16, hy - 6, hx - 6, hy - 16, hx, hy - 6);
      ctx.bezierCurveTo(hx + 6, hy - 16, hx + 16, hy - 6, hx, hy + 10);
      ctx.fill();
    }
    // Farmer proximity bar, bottom-left: the closer he gets, the redder it burns.
    const closeness = 1 - farmerGap / 430;
    ctx.fillStyle = COLORS.hudPanel;
    ctx.beginPath();
    ctx.roundRect(14, 668, 300, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.roundRect(96, 680, 200, 14, 7);
    ctx.fill();
    const barColor = closeness > 0.75 ? '#e83a2a' : closeness > 0.5 ? '#ff9d00' : '#ffd23e';
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(96, 680, Math.max(8, 200 * closeness), 14, 7);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 24, 693);
    if (closeness > 0.75) {
      ctx.fillStyle = '#ff6a5a';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", 320, 693);
    }
    // Speed + mute, bottom-right.
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(speed * 0.36)} km/h   ${muted ? 'MUTED (M)' : 'SOUND ON (M)'}`, CANVAS_WIDTH - 16, 693);
    if (best > 0) {
      ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(`BEST ${Math.floor(best)} m`, CANVAS_WIDTH - 16, 116);
    }
  }

  drawStageBanner(ctx, bannerText, bannerAlpha) {
    if (bannerAlpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = bannerAlpha;
    ctx.fillStyle = 'rgba(40, 24, 10, 0.7)';
    ctx.fillRect(0, 300, CANVAS_WIDTH, 64);
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(bannerText, CANVAS_WIDTH / 2, 344);
    ctx.restore();
  }

  drawPause(ctx) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 720);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 56px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CANVAS_WIDTH / 2, 350);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press P to keep running', CANVAS_WIDTH / 2, 396);
  }
}
