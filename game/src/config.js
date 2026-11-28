// config.js — every tuning number for Tom's Great Escape lives here.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 320;

export const GRAVITY = 2400;
export const JUMP_VELOCITY = -860;
export const DOUBLE_JUMP_VELOCITY = -740;
export const MAX_FALL = 1200;

export const BASE_SPEED = 270;
export const MAX_SPEED = 540;
export const SPEED_RAMP_PER_METER = 0.22;
export const SLOW_SPEED = 190;
export const FAST_SPEED = 330;

export const ESCAPE_DISTANCE = 1400;
export const STAGE_FARMYARD_END = 400;
export const STAGE_BARN_END = 900;

export const MAX_LIVES = 3;
export const FARMER_GAP_START = 260;
export const FARMER_GAP_MIN = 10;
export const FARMER_GAP_MAX = 430;
export const FARMER_CATCH_DISTANCE = 46;

export const CORN_SCORE = 10;
export const GOLDEN_CORN_SCORE = 50;
export const DISTANCE_SCORE_PER_METER = 1;

export const TURKEY_WIDTH = 74;
export const TURKEY_HEIGHT = 64;
export const TURKEY_DUCK_HEIGHT = 40;

export const COLORS = {
  skyFarm: '#f7c873',
  skyBarn: '#e8956b',
  skyKitchen: '#c96a54',
  skyWoods: '#7fae6e',
  groundFarm: '#a4713b',
  groundBarn: '#8a5f33',
  groundKitchen: '#9a6a45',
  groundWoods: '#5d7a45',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#d8b48f',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#d43d2a',
  turkeyFeather: '#5d3a17',
  farmerShirt: '#4a7a3f',
  farmerOveralls: '#3a5a8a',
  farmerHat: '#c9a227',
  farmerSkin: '#e8b98a',
  ovenBody: '#4a4a52',
  ovenDoor: '#2a2a30',
  ovenFire: '#ff7a1a',
  knifeBlade: '#d8dce2',
  knifeHandle: '#5a2e1a',
  corn: '#ffd23e',
  goldenCorn: '#ff9d00',
  hudPanel: 'rgba(40, 24, 10, 0.62)',
  hudText: '#fff3d6',
  hudAccent: '#ffd23e',
};
