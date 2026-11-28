// shots.js — screenshot scenes and the autopilot that plays the game for tests.
import { GROUND_Y, TURKEY_X, ESCAPE_DISTANCE } from './config.js';
import { Obstacle, OBSTACLE_KINDS } from './obstacles.js';
import { Collectible, cornArc, cornRow } from './collectibles.js';
import { obstacleIsGroundHazard } from './render.js';

// Set the game up as a frozen, legible scene for one screenshot.
export function setupShot(game, name) {
  game.mode = 'shot';
  game.now = 12.5;
  game.cameraX = 0;
  game.obstacles = [];
  game.collectibles = [];
  game.haystacks = [];
  game.particles.list = [];
  if (name === 'title') {
    game.mode = 'title';
    return;
  }
  if (name === 'chase') {
    game.distance = 520;
    game.score = 6410;
    game.lives = 3;
    game.speed = 330;
    game.stage = 'barn';
    game.farmer.gap = 88;
    game.farmer.x = TURKEY_X - 88 - 62;
    game.turkey.y = GROUND_Y - 64;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.turkey.runPhase = 2.1;
    game.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_GROUND, 640, 1));
    game.obstacles.push(new Obstacle(OBSTACLE_KINDS.OVEN, 900, 2));
    game.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_SWING, 1120, 3));
    game.collectibles.push(...cornArc(700, GROUND_Y, 5));
    game.collectibles.push(...cornRow(430, GROUND_Y, 3));
    game.haystacks.push({ x: 1180, used: false });
    game.cameraX = 5200;
    return;
  }
  if (name === 'kitchen') {
    game.distance = 1120;
    game.score = 12840;
    game.lives = 2;
    game.speed = 420;
    game.stage = 'kitchen';
    game.farmer.gap = 150;
    game.farmer.x = TURKEY_X - 150 - 62;
    game.turkey.y = GROUND_Y - 64 - 60;
    game.turkey.vy = -300;
    game.turkey.onGround = false;
    game.turkey.runPhase = 4.4;
    const oven = new Obstacle(OBSTACLE_KINDS.OVEN, 700, 5);
    game.obstacles.push(oven);
    const knife = new Obstacle(OBSTACLE_KINDS.KNIFE_FALL, 980, 6);
    knife.fallState = 'warn';
    knife.fallTimer = 0.2;
    game.obstacles.push(knife);
    game.obstacles.push(new Obstacle(OBSTACLE_KINDS.KNIFE_SWING, 1180, 7));
    game.collectibles.push(new Collectible('golden', 760, GROUND_Y - 170));
    game.collectibles.push(...cornArc(820, GROUND_Y, 4));
    game.cameraX = 11200;
    return;
  }
  if (name === 'escaped') {
    game.mode = 'escaped';
    game.result = 'escaped';
    game.distance = ESCAPE_DISTANCE + 12;
    game.score = 15420;
    game.lives = 2;
    game.cornCollected = 41;
    game.stage = 'woods';
    return;
  }
  if (name === 'caught') {
    game.mode = 'caught';
    game.result = 'caught';
    game.distance = 760;
    game.score = 8120;
    game.lives = 0;
    game.cornCollected = 23;
    game.stage = 'barn';
    game.farmer.gap = 40;
    game.farmer.x = TURKEY_X - 40 - 62;
    return;
  }
}

// The autopilot: time-based jumps, duck swinging knives, sprint when Bram closes in.
//
// The autopilot: per-kind jump timing, duck swinging knives, sprint when Bram closes in.
//
// Jump timing is the whole game: a single jump stays airborne ~0.72 s and only
// clears a hazard while Tom's feet are above the hazard's solid top, so the
// trigger is the TIME until the hazard starts overlapping Tom, centred in the
// hazard's safe window and therefore adapting to speed. The double jump is a
// rescue only: it fires when Tom is airborne, falling, and too low over a
// hazard that is already on him.
// The autopilot: per-kind jump timing, duck swinging knives, sprint when Bram closes in.
//
// Jump timing is the whole game: a single jump stays airborne ~0.72 s and only
// clears a hazard while Tom's feet are above the hazard's solid top, so the
// trigger is the TIME until the hazard starts overlapping Tom. That time is
// centred in the hazard's safe window (from the jump parabola
// h(t) = 860t - 1200t^2 against the height Tom must clear) and therefore
// adapts to speed: at base speed the window is a few frames wide, at full
// speed Tom jumps earlier and lands with room before the next hazard. Fixed
// distance triggers (225 px) and the apex double jump both failed in tests:
// the first lands Tom on the hazard at base speed, the second carries him
// airborne into the NEXT hazard (three swing-knife hits in the 956 m test
// were all met while falling, wantDuck on but Tom not on the ground). The
// double jump is a rescue only: it fires when Tom is airborne, falling, and
// too low over a hazard that is already on him, and never when a swinging
// knife will reach him inside the extended flight.
const JUMP_WINDOWS = {
  fence: { start: 0.064, end: 0.653, need: 50 },
  hayBale: { start: 0.070, end: 0.647, need: 54 },
  knifeGround: { start: 0.032, end: 0.685, need: 26 },
  oven: { start: 0.124, end: 0.593, need: 88 },
  knifeFall: { start: 0.190, end: 0.527, need: 120 },
};

function jumpTrigger(kind, width, speed) {
  const w = JUMP_WINDOWS[kind];
  if (!w) return 0.15;
  const span = (width + 74) / speed;
  const trigger = (w.start + w.end - span) / 2;
  return Math.max(0.08, Math.min(0.28, trigger));
}

export function autopilotDecide(game) {
  const turkey = game.turkey;
  const nose = turkey.x + turkey.width;
  const v = Math.max(200, game.speed);
  let wantJump = false;
  let wantDuck = false;
  let wantFast = false;
  let wantDouble = false;
  for (const ob of game.obstacles) {
    if (ob.right < turkey.x - 20) continue;
    const ahead = ob.left - nose;
    const tHit = (ahead + 8) / v;
    if (ob.kind === OBSTACLE_KINDS.KNIFE_SWING) {
      // Duck from well before the blade until it has fully passed Tom: the
      // overlap runs until the knife's right edge clears Tom's left edge
      // (ahead < -96), so cutting the duck off at -60 stood Tom up into it.
      if (ahead < 200 && ahead > -110) wantDuck = true;
      continue;
    }
    if (ob.kind === OBSTACLE_KINDS.KNIFE_FALL) {
      if (tHit < jumpTrigger('knifeFall', ob.width, v) && tHit > -0.12 && turkey.onGround) wantJump = true;
      continue;
    }
    if (obstacleIsGroundHazard(ob)) {
      const trigger = jumpTrigger(ob.kind, ob.width, v);
      if (tHit < trigger && tHit > -0.12 && turkey.onGround) wantJump = true;
    }
  }
  // No double-jump rescue: in tests it always traded one hazard for the next.
  // The turkey rescued over a fence, stayed airborne ~1.3 s, and met the
  // swinging knife 10 m behind it while still falling (three hits in the
  // 956 m test). The speed-adaptive trigger centres every jump in its safe
  // window, so a single jump clears each hazard with margin; the double jump
  // stays a player tool, not an autopilot one.
  if (game.farmer.gap < 130 && !wantDuck) wantFast = true;
  return { wantJump, wantDuck, wantFast, wantDouble };
}
