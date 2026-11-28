// main.js — Tom's Great Escape: state machine, fixed-step loop, spawning, collisions.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, TURKEY_X, BASE_SPEED, MAX_SPEED,
  SPEED_RAMP_PER_METER, SLOW_SPEED, FAST_SPEED, ESCAPE_DISTANCE, MAX_LIVES,
  FARMER_CATCH_DISTANCE, DISTANCE_SCORE_PER_METER, CORN_SCORE,
} from './config.js';
import { World, stageFor, stageLabel } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Obstacle, OBSTACLE_KINDS } from './obstacles.js';
import { cornArc, cornRow } from './collectibles.js';
import { Particles } from './particles.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { Hud } from './hud.js';
import { drawTitle, drawEnd } from './screens.js';
import { drawFrame, obstacleIsGroundHazard } from './render.js';
import { setupShot, autopilotDecide } from './shots.js';
import { mulberry32, range, pick } from './random.js';

const STEP = 1 / 60;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.audio = new AudioEngine();
    this.world = new World();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.particles = new Particles();
    this.hud = new Hud();
    this.mode = 'title';
    this.result = null;
    this.now = 0;
    this.best = 0;
    this.testMode = null;
    this.autopilot = false;
    this.testDone = false;
    this.shotName = null;
    const params = new URLSearchParams(window.location.search);
    this.shotName = params.get('shot');
    this.testMode = params.get('test');
    const seedParam = params.get('seed');
    this.spawnRng = mulberry32(seedParam ? parseInt(seedParam, 10) : (Date.now() % 100000));
    this.reset();
    if (this.testMode) {
      this.autopilot = this.testMode === 'escape';
      this.start();
    } else if (this.shotName) {
      setupShot(this, this.shotName);
    }
    window.__game = this;
  }

  reset() {
    this.distance = 0;
    this.score = 0;
    this.cornScore = 0;
    this.cornCollected = 0;
    this.lives = MAX_LIVES;
    this.speed = BASE_SPEED;
    this.cameraX = 0;
    this.obstacles = [];
    this.collectibles = [];
    this.haystacks = [];
    this.particles.list = [];
    this.spawnIn = 420;
    this.stage = 'farmyard';
    this.bannerText = '';
    this.bannerAlpha = 0;
    this.turkey.reset();
    this.farmer.reset();
    this.result = null;
    this.testDone = false;
    this.hideCooldownUntil = 0;
    this.hitLog = [];
  }

  start() {
    this.reset();
    this.mode = 'playing';
    this.bannerText = stageLabel('farmyard');
    this.bannerAlpha = 1;
  }

  endRun(result) {
    if (this.mode !== 'playing') return;
    this.result = result;
    this.mode = result;
    this.best = Math.max(this.best, this.distance);
    if (result === 'escaped') this.audio.fanfare();
    else this.audio.caughtSting();
    if (this.testMode && !this.testDone) {
      this.testDone = true;
      const hits = (this.hitLog || []).map((h) => `${h.kind}@${h.distance}m[y${h.y} h${h.h} g${h.ground ? 1 : 0} d${h.duck ? 1 : 0} vy${h.vy} a${h.ahead} wd${h.wantDuck ? 1 : 0}]`).join(',');
      const text = `TURKEY-TEST result=${result} score=${this.score} distance=${Math.floor(this.distance)} corn=${this.cornCollected} lives=${this.lives} time=${this.now.toFixed(1)}s hits=[${hits}]`;
      document.title = text;
      window.__testResult = text;
    }
  }

  spawnPattern() {
    const stage = this.stage;
    const x = CANVAS_WIDTH + 60;
    const rng = this.spawnRng;
    const roll = rng();
    if (stage === 'farmyard') {
      if (roll < 0.22) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.FENCE, x, rng() * 10));
        this.collectibles.push(...cornArc(x + 40, GROUND_Y, 4));
      } else if (roll < 0.44) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.HAY_BALE, x, rng() * 10));
        this.collectibles.push(...cornArc(x + 40, GROUND_Y, 5));
      } else if (roll < 0.62) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_GROUND, x, rng() * 10));
        this.collectibles.push(...cornArc(x + 30, GROUND_Y, 4));
      } else if (roll < 0.82) {
        this.collectibles.push(...cornRow(x, GROUND_Y, 4));
      } else {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.HAY_BALE, x, rng() * 10));
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.FENCE, x + 320, rng() * 10));
      }
    } else if (stage === 'barn') {
      if (roll < 0.2) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_SWING, x, rng() * 10));
        this.collectibles.push(...cornRow(x + 120, GROUND_Y, 3));
      } else if (roll < 0.38) {
        this.haystacks.push({ x, used: false });
        this.collectibles.push(...cornRow(x + 40, GROUND_Y, 2));
      } else if (roll < 0.56) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.HAY_BALE, x, rng() * 10));
        this.collectibles.push(...cornArc(x + 40, GROUND_Y, 5));
      } else if (roll < 0.74) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_GROUND, x, rng() * 10));
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.FENCE, x + 330, rng() * 10));
      } else if (roll < 0.88) {
        this.collectibles.push(...cornRow(x, GROUND_Y, 5));
      } else {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_SWING, x, rng() * 10));
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.HAY_BALE, x + 360, rng() * 10));
      }
    } else {
      if (roll < 0.22) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.OVEN, x, rng() * 10));
        this.collectibles.push(...cornArc(x + 40, GROUND_Y, 5));
      } else if (roll < 0.4) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_FALL, x + 120, rng() * 10));
        this.collectibles.push(...cornRow(x, GROUND_Y, 3));
      } else if (roll < 0.58) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_SWING, x, rng() * 10));
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.OVEN, x + 380, rng() * 10));
      } else if (roll < 0.76) {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_GROUND, x, rng() * 10));
        this.collectibles.push(...cornArc(x + 30, GROUND_Y, 4));
      } else if (roll < 0.9) {
        this.haystacks.push({ x, used: false });
        this.collectibles.push(...cornRow(x + 50, GROUND_Y, 2));
      } else {
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.OVEN, x, rng() * 10));
        this.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_SWING, x + 480, rng() * 10));
      }
    }
    // Spacing is tuned so Tom can land between hazards: a jump covers ~0.72 s
    // of travel (~390 px at full speed), and a jump-then-duck (or
    // duck-then-jump) pair needs a clear gap between the two hazards. Tighter
    // spacing made pairs with opposite answers (jump vs duck) unwinnable in
    // autopilot tests: Tom was still airborne, falling, when the swinging
    // knife arrived. The minimum gap therefore stays above one jump's travel
    // even at max difficulty.
    const difficulty = Math.min(0.35, this.distance / 4000);
    this.spawnIn = range(rng, 560, 800) * (1 - difficulty * 0.4);
  }

  update(dt) {
    this.now += dt;
    if (this.mode === 'title' || this.mode === 'shot' || this.mode === 'caught' || this.mode === 'escaped') return;
    if (this.mode === 'paused') return;
    // Speed: ramps with distance, Left slows, Right (or autopilot sprint) speeds up.
    let targetSpeed = Math.min(BASE_SPEED + this.distance * SPEED_RAMP_PER_METER, MAX_SPEED);
    const auto = this.autopilot ? autopilotDecide(this) : null;
    this.lastAuto = auto;
    if (this.input.slowHeld()) targetSpeed = SLOW_SPEED;
    if (this.input.fastHeld() || (auto && auto.wantFast)) targetSpeed = Math.min(targetSpeed + 70, MAX_SPEED);
    this.speed += (targetSpeed - this.speed) * Math.min(1, dt * 4);
    this.distance += (this.speed * dt) / 10;
    this.cameraX += this.speed * dt;
    // Stage changes.
    const newStage = stageFor(this.distance);
    if (newStage !== this.stage) {
      this.stage = newStage;
      this.bannerText = stageLabel(newStage);
      this.bannerAlpha = 1;
    }
    if (this.bannerAlpha > 0) this.bannerAlpha = Math.max(0, this.bannerAlpha - dt / 2.5);
    // Turkey.
    let duck = this.input.duckHeld();
    if (auto) {
      if (auto.wantJump && this.turkey.onGround) this.turkey.tryJump(this.audio);
      // Double jump is a rescue only (see autopilotDecide): Tom is airborne,
      // falling, and too low over a hazard that is already on him.
      else if (auto.wantDouble) this.turkey.tryJump(this.audio);
      if (auto.wantDuck) duck = true;
    } else if (this.input.jumpPressed()) {
      this.turkey.tryJump(this.audio);
    }
    this.turkey.update(dt, duck, this.speed);
    // Farmer.
    this.farmer.update(dt, this.turkey.x, this.speed, this.now, this.audio);
    // Spawning.
    this.spawnIn -= this.speed * dt;
    if (this.spawnIn <= 0) this.spawnPattern();
    // Scroll world objects left.
    const dx = this.speed * dt;
    for (const ob of this.obstacles) {
      ob.x -= dx;
      ob.update(dt);
    }
    for (const corn of this.collectibles) corn.x -= dx;
    for (const hay of this.haystacks) hay.x -= dx;
    this.obstacles = this.obstacles.filter((ob) => ob.right > -80);
    this.collectibles = this.collectibles.filter((c) => !c.taken && c.x > -60);
    this.haystacks = this.haystacks.filter((h) => h.x > -140);
    this.particles.update(dt);
    this.checkCollisions();
    this.score = Math.floor(this.distance) * DISTANCE_SCORE_PER_METER + this.cornScore;
    if (this.distance >= ESCAPE_DISTANCE) {
      this.particles.feathers(this.turkey.centerX, this.turkey.y + 20, 16);
      this.endRun('escaped');
      return;
    }
    if (this.farmer.gap <= FARMER_CATCH_DISTANCE) {
      this.particles.feathers(this.turkey.centerX, this.turkey.y + 20, 14);
      this.endRun('caught');
    }
  }

  checkCollisions() {
    const t = this.turkey;
    const now = this.now;
    for (const ob of this.obstacles) {
      if (ob.hit) continue;
      const overlapX = t.x + t.width - 8 > ob.left && t.x + 8 < ob.right;
      if (!overlapX) continue;
      let hit = false;
      if (ob.kind === OBSTACLE_KINDS.KNIFE_SWING) {
        // Ducking keeps Tom's head below the blade's lowest swing.
        const bladeLow = GROUND_Y - 55;
        if (t.y < bladeLow && t.bottom > GROUND_Y - 150) hit = true;
      } else if (ob.kind === OBSTACLE_KINDS.KNIFE_FALL) {
        if (ob.fallState !== 'warn' && t.bottom > ob.dropY + 10 && t.y < ob.dropY + ob.height) hit = true;
      } else if (obstacleIsGroundHazard(ob)) {
        if (t.bottom > ob.solidTop + 8) hit = true;
      }
      if (hit) {
        ob.hit = true;
        this.lastHit = { kind: ob.kind, distance: Math.floor(this.distance), time: this.now.toFixed(1), lives: this.lives, y: Math.round(t.y), h: t.height, ground: t.onGround, duck: t.ducking, vy: Math.round(t.vy), ahead: Math.round(ob.left - (t.x + t.width)), wantDuck: this.lastAuto ? this.lastAuto.wantDuck : null };
        this.hitLog.push(this.lastHit);
        this.onTurkeyHit();
        if (this.mode !== 'playing') return;
      }
    }
    for (const corn of this.collectibles) {
      if (corn.taken) continue;
      const overlapX = t.x + t.width > corn.x && t.x < corn.x + corn.width;
      const overlapY = t.y + t.height > corn.y && t.y < corn.y + corn.height;
      if (overlapX && overlapY) {
        corn.taken = true;
        this.cornCollected++;
        this.cornScore += corn.value;
        this.farmer.fallBack(6);
        this.particles.cornSparkle(corn.x + 12, corn.y + 12);
        if (corn.kind === 'golden') this.audio.goldenCorn();
        else this.audio.corn();
      }
    }
    for (const hay of this.haystacks) {
      if (hay.used) continue;
      const overlapX = t.x + t.width > hay.x && t.x < hay.x + 90;
      if (overlapX && t.ducking && now >= this.hideCooldownUntil && !this.farmer.isSearching(now)) {
        hay.used = true;
        this.hideCooldownUntil = now + 4;
        this.farmer.startSearch(now, 1.6);
        this.farmer.fallBack(120);
        this.cornScore += 25;
        this.audio.gobble();
        this.particles.leaves(t.centerX, t.y, 8);
      }
    }
  }

  onTurkeyHit() {
    const t = this.turkey;
    if (t.isInvulnerable(this.now)) return;
    this.lives -= 1;
    this.farmer.surge(90);
    this.audio.thud();
    this.particles.feathers(t.centerX, t.y + 20, 12);
    t.hit(this.now);
    if (this.lives <= 0) {
      this.endRun('caught');
    }
  }

  handleInput() {
    if (this.input.pressed.size > 0 || this.input.mouseClicked) this.audio.ensure();
    if (this.input.mutePressed()) this.audio.toggleMute();
    if (this.mode === 'title') {
      if (this.input.confirmPressed()) this.start();
    } else if (this.mode === 'playing') {
      if (this.input.pausePressed()) this.mode = 'paused';
    } else if (this.mode === 'paused') {
      if (this.input.pausePressed() || this.input.confirmPressed()) this.mode = 'playing';
    } else if (this.mode === 'caught' || this.mode === 'escaped') {
      if (this.input.restartPressed() || this.input.confirmPressed()) this.start();
    }
  }

  render() {
    const ctx = this.ctx;
    if (this.mode === 'title') {
      drawTitle(ctx, this.now, this.best);
      return;
    }
    if (this.mode === 'caught' || this.mode === 'escaped') {
      drawFrame(ctx, this);
      drawEnd(ctx, this.result, this.score, this.distance, this.cornCollected, this.best);
      return;
    }
    drawFrame(ctx, this);
  }

  frame() {
    this.handleInput();
    const maxSteps = 4;
    let steps = 0;
    this.accumulator = (this.accumulator || 0) + (this.lastTime === undefined ? STEP : Math.min(0.1, (performance.now() - this.lastTime) / 1000));
    this.lastTime = performance.now();
    while (this.accumulator >= STEP && steps < maxSteps) {
      this.update(STEP);
      this.accumulator -= STEP;
      steps++;
    }
    if (steps === maxSteps) this.accumulator = 0;
    this.render();
    this.input.endFrame();
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);

function loop() {
  game.frame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
