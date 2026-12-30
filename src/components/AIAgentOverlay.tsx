import { useEffect, useRef } from 'react';

type AgentPhase = 'waiting' | 'spawn' | 'run' | 'shrug' | 'shake' | 'explode' | 'pause';

interface Point {
  x: number;
  y: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  history: Point[];
  gravity: number;
  drag: number;
  twinkleSeed: number;
  kind: 'spark' | 'glow' | 'crack';
}

interface LineShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  length: number;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

interface SubBurst {
  x: number;
  y: number;
  delay: number;
  triggered: boolean;
}

interface TrailDot {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  r: number;
}

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  life: number;
  maxLife: number;
  alpha: number;
}

interface CrackBranch {
  y: number;
  side: -1 | 1;
  len: number;
  dy: number;
  kink: number;
}

interface ConcreteChunk {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  gravity: number;
  life: number;
  maxLife: number;
  verts: Point[];
  fill: string;
}

interface ScatteredCrack {
  hitLevel: number;
  x1: number;
  y1: number;
  mx: number;
  my: number;
  x2: number;
  y2: number;
  width: number;
  seed: number;
}

interface CrackPortal {
  x: number;
  y: number;
  age: number;
  breakDuration: number;
  fadeStart: number;
  lifetime: number;
  hitCount: number;
  lastHitTime: number;
  exitDir: -1 | 1;
  spineOffsets: number[];
  branches: CrackBranch[];
  scatteredCracks: ScatteredCrack[];
}

interface RobotVariant {
  id: number;
  hw: number;
  hh: number;
  topLeft: Point;
  topRight: Point;
  bottomRight: Point;
  bottomLeft: Point;
  topOvershootL: number;
  topOvershootR: number;
  domeW: number;
  domeH: number;
  antennaBaseX: number;
  antennaTipX: number;
  antennaH: number;
  antennaMidCurve: number;
  ballR: number;
  leftEye: Point;
  rightEye: Point;
  eyeR: number;
  mouthL: Point;
  mouthR: Point;
  mouthCurveY: number;
  earTopY: number;
  earBotY: number;
  earW: number;
  earTilt: number;
}

interface Agent {
  id: number;
  phase: AgentPhase;
  phaseTime: number;
  phaseDuration: number;
  variantIndex: number;
  pos: Point;
  target: Point;
  vel: Point;
  facing: number;
  scale: number;
  antennaLag: number;
  walkPhase: number;
  walkAmt: number;
  nextShrugIn: number;
  shrugTiltDir: -1 | 1;
  trailTimer: number;
  shakeSparkTimer: number;
  tripSnagSparked: boolean;
  tripImpactSparked: boolean;
  brushPuffStep: number;
  squeezePopped: boolean;
  crack: CrackPortal | null;
  explosionCenter: Point | null;
  isExplosionLeader: boolean;
}

const ROBOT_VARIANTS: RobotVariant[] = [
  // Variant 0: wider head, gently leaning antenna
  {
    id: 0,
    hw: 30,
    hh: 23,
    topLeft: { x: -30, y: -22 },
    topRight: { x: 29, y: -21 },
    bottomRight: { x: 30, y: 23 },
    bottomLeft: { x: -29, y: 22 },
    topOvershootL: 3,
    topOvershootR: 4,
    domeW: 10,
    domeH: 6,
    antennaBaseX: -1,
    antennaTipX: -4,
    antennaH: 20,
    antennaMidCurve: 1.5,
    ballR: 4.5,
    leftEye: { x: -12, y: -2 },
    rightEye: { x: 11, y: -1 },
    eyeR: 3.1,
    mouthL: { x: -13, y: 12 },
    mouthR: { x: 12, y: 11 },
    mouthCurveY: 10,
    earTopY: -5,
    earBotY: 11,
    earW: 7,
    earTilt: 2,
  },
  // Variant 1: slightly taller head, prominent top stroke & tall antenna
  {
    id: 1,
    hw: 29,
    hh: 25,
    topLeft: { x: -29, y: -24 },
    topRight: { x: 28, y: -24 },
    bottomRight: { x: 29, y: 24 },
    bottomLeft: { x: -30, y: 25 },
    topOvershootL: 6,
    topOvershootR: 5,
    domeW: 10,
    domeH: 7.5,
    antennaBaseX: 0,
    antennaTipX: -3.5,
    antennaH: 26,
    antennaMidCurve: 3,
    ballR: 5.5,
    leftEye: { x: -13, y: -5 },
    rightEye: { x: 11, y: -4 },
    eyeR: 3.2,
    mouthL: { x: -18, y: 13 },
    mouthR: { x: 17, y: 12.5 },
    mouthCurveY: 13.5,
    earTopY: -6,
    earBotY: 13,
    earW: 8,
    earTilt: -1,
  },
  // Variant 2: straight slender antenna, slightly higher wider eyes
  {
    id: 2,
    hw: 28,
    hh: 23,
    topLeft: { x: -28, y: -23 },
    topRight: { x: 29, y: -22 },
    bottomRight: { x: 28, y: 22 },
    bottomLeft: { x: -29, y: 23 },
    topOvershootL: 2.5,
    topOvershootR: 3,
    domeW: 8.5,
    domeH: 5.5,
    antennaBaseX: 1,
    antennaTipX: -1.5,
    antennaH: 23,
    antennaMidCurve: 0.5,
    ballR: 4.3,
    leftEye: { x: -11, y: -6 },
    rightEye: { x: 10, y: -6.5 },
    eyeR: 3.5,
    mouthL: { x: -13, y: 12 },
    mouthR: { x: 14, y: 11 },
    mouthCurveY: 12.5,
    earTopY: -5,
    earBotY: 11,
    earW: 7,
    earTilt: 0.5,
  },
];

// Half the previous 0.5x scale
const BASE_SCALE = 0.25;
// Multiplier keeping door/floor/faceplant screen-space pixel offsets proportional to 0.25x scale
const MOTION_SCALE = BASE_SCALE / 0.5;
const AGENT_COUNT = 2;
const COLLISION_DIST = 26;
const SPARK_COLORS = ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#E6FFFD', '#C2FAF4', '#FFF5D6'];

const CRACK_TOP_Y = -96;
const CRACK_BOT_Y = 106;
const CRACK_SEGMENTS = 9;
const HIT_FRACTIONS = [0.06, 0.21, 0.37, 0.54, 0.72, 0.88] as const;
const PRY_END_OFFSET = 0.36;
const SQUEEZE_END_OFFSET = 1.02;
const SNAG_END_OFFSET = 1.16;
const BALANCE_END_OFFSET = 2.02;
const FALL_END_OFFSET = 2.22;
const DAZED_END_OFFSET = 3.12;
const STAND_END_OFFSET = 4.22;
const EMERGE_END_OFFSET = 5.36;
const CRACK_FADE_START_OFFSET = 4.40;
const CRACK_LIFETIME_OFFSET = 7.00;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function pickLongWaypoint(width: number, height: number, avoid?: Point, minDistRatio = 0.55): Point {
  const padX = clamp(width * 0.06, 40, 96);
  const padTop = clamp(height * 0.1, 64, 110);
  const padBottom = clamp(height * 0.1, 64, 108);

  const minX = padX;
  const maxX = Math.max(minX + 40, width - padX);
  const minY = padTop;
  const maxY = Math.max(minY + 40, height - padBottom);

  if (!avoid) return { x: rand(minX, maxX), y: rand(minY, maxY) };

  const targetDist = Math.max(width, height) * minDistRatio;
  let farthest = { x: rand(minX, maxX), y: rand(minY, maxY) };
  let farthestDist = Math.hypot(farthest.x - avoid.x, farthest.y - avoid.y);

  for (let i = 0; i < 18; i++) {
    const candidate = { x: rand(minX, maxX), y: rand(minY, maxY) };
    const dist = Math.hypot(candidate.x - avoid.x, candidate.y - avoid.y);
    if (dist >= targetDist) return candidate;
    if (dist > farthestDist) {
      farthestDist = dist;
      farthest = candidate;
    }
  }
  return farthest;
}

function drawSketchLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  boil: number,
  seed: number,
) {
  const mx = (x1 + x2) * 0.5 + Math.sin(seed * 12.7 + boil * 3.1) * 1.1;
  const my = (y1 + y2) * 0.5 + Math.cos(seed * 9.3 + boil * 2.7) * 1.1;
  ctx.beginPath();
  ctx.moveTo(x1 + Math.sin(seed + boil) * 0.45, y1 + Math.cos(seed + boil) * 0.45);
  ctx.quadraticCurveTo(mx, my, x2 + Math.cos(seed * 1.7 + boil) * 0.45, y2 + Math.sin(seed * 2.1 + boil) * 0.45);
  ctx.stroke();
}

function drawScribbleBall(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  boil: number,
) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(
    cx + Math.sin(boil * 2.3) * 0.8,
    cy + Math.cos(boil * 1.9) * 0.8,
    r * 0.82,
    0.4,
    Math.PI * 1.9,
  );
  ctx.stroke();
}

function drawRobot(
  ctx: CanvasRenderingContext2D,
  variant: RobotVariant,
  boil: number,
  antennaLag: number,
  shakeIntensity: number,
  time: number,
  walkPhase: number,
  walkAmt: number,
  facing: number,
  tripFactor = 0,
  brushAmt = 0,
  brushTime = 0,
  proneAmt = 0,
  shrugAmt = 0,
  squeezeAmt = 0,
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  // Slightly bolder local stroke so 0.25x scale stays crisp & legible
  ctx.lineWidth = 4.8;

  const shrugLift = shrugAmt * 8.5;
  const neckTopY = Math.max(variant.bottomLeft.y, variant.bottomRight.y);
  const baseTorsoTopY = neckTopY + 7;
  const torsoTopY = baseTorsoTopY - shrugLift * 0.55;
  const torsoBotY = baseTorsoTopY + 34;
  const torsoHalfW = 19;
  const hipY = torsoBotY;
  const shoulderY = torsoTopY + 6 - shrugLift * 0.35;

  const stride = Math.sin(walkPhase) * walkAmt;
  const liftL = Math.max(0, Math.cos(walkPhase)) * walkAmt;
  const liftR = Math.max(0, -Math.cos(walkPhase)) * walkAmt;

  const panicWave = Math.max(shakeIntensity, tripFactor * 0.9) * Math.sin(time * 42);
  const panicArmRaise = shakeIntensity * 22;

  const drawLeg = (
    hipX: number,
    swing: number,
    lift: number,
    seed: number,
  ) => {
    const legLen = 28;
    const isSnagLeg = tripFactor > 0.15 && Math.sign(hipX) === -facing;
    let footX =
      hipX +
      swing * 15 +
      (shakeIntensity > 0.05 ? Math.sign(hipX) * 5 * shakeIntensity : 0) +
      (isSnagLeg ? -facing * 12 * tripFactor : 0);
    let kneeX =
      (hipX + footX) * 0.5 +
      facing * 3.5 * walkAmt +
      (shakeIntensity > 0.05 ? Math.sin(time * 50 + seed) * 2.5 * shakeIntensity : 0);
    let kneeY = hipY + legLen * 0.5 - lift * 4.5 + (isSnagLeg ? -3 * tripFactor : 0);
    let footY = hipY + legLen - lift * 9 + (isSnagLeg ? -6 * tripFactor : 0);

    // Cartoon faceplant: feet kick upward toward the sky (-facing * X in rotated local space)
    if (proneAmt > 0.05) {
      const kickUp = -facing;
      const stagger = Math.sign(hipX) > 0 ? 1 : 0.65;
      kneeX = kneeX + (hipX + kickUp * 5 * stagger - kneeX) * proneAmt;
      kneeY = kneeY + (hipY + 14 - kneeY) * proneAmt;
      footX = footX + (hipX + kickUp * 22 * stagger - footX) * proneAmt;
      footY = footY + (hipY + 18 - footY) * proneAmt;
    }

    drawSketchLine(ctx, hipX, hipY, kneeX, kneeY, boil, seed);
    drawSketchLine(ctx, kneeX, kneeY, footX, footY, boil, seed + 0.7);
    const toeDir = walkAmt > 0.12 ? facing : Math.sign(hipX);
    drawSketchLine(ctx, footX - toeDir * 2, footY, footX + toeDir * 10, footY + 0.5, boil, seed + 1.3);
  };

  drawLeg(-9, -stride, liftR, 21.1);
  drawLeg(9, stride, liftL, 24.4);

  const drawArm = (
    side: -1 | 1,
    swing: number,
    seed: number,
  ) => {
    const sx = side * torsoHalfW;
    const sy = shoulderY;

    let elbowX =
      sx +
      side * (10 + shakeIntensity * 6) +
      swing * 5 * (1 - shakeIntensity) +
      facing * 14 * tripFactor;
    let elbowY =
      sy +
      13 * (1 - shakeIntensity) * (1 - tripFactor) -
      panicArmRaise * 0.4 +
      side * panicWave * 5 -
      10 * tripFactor;
    let handX =
      sx +
      side * (13 + shakeIntensity * 8) +
      swing * 12 * (1 - shakeIntensity) +
      side * panicWave * 4 +
      facing * 24 * tripFactor;
    let handY =
      sy +
      27 * (1 - shakeIntensity) * (1 - tripFactor) -
      panicArmRaise -
      Math.abs(swing) * 3 * (1 - shakeIntensity) +
      side * panicWave * 7 -
      18 * tripFactor;

    // Windmill flailing while frantically teetering on the threshold
    if (tripFactor > 0.05) {
      const windmill = Math.sin(time * 24 + (side === -1 ? 0 : Math.PI));
      const flailX = sx + side * (16 + Math.abs(windmill) * 14) + facing * 10 * Math.max(0, windmill);
      const flailY = sy - 8 + windmill * 18;
      elbowX = elbowX + (sx + side * 14 - elbowX) * tripFactor;
      elbowY = elbowY + (sy - 4 + windmill * 9 - elbowY) * tripFactor;
      handX = handX + (flailX - handX) * tripFactor;
      handY = handY + (flailY - handY) * tripFactor;
    }

    // Bracing outward against the torn wall crack while squeezing through
    if (squeezeAmt > 0.02) {
      const effortJiggle = Math.sin(time * 28 + side) * 3;
      const braceElbowX = side * (torsoHalfW + 14) + facing * 4;
      const braceElbowY = sy + 6 + effortJiggle;
      const braceHandX = side * (torsoHalfW + 22) + facing * 2;
      const braceHandY = sy - 4 + effortJiggle * 0.7;
      elbowX = elbowX + (braceElbowX - elbowX) * squeezeAmt;
      elbowY = elbowY + (braceElbowY - elbowY) * squeezeAmt;
      handX = handX + (braceHandX - handX) * squeezeAmt;
      handY = handY + (braceHandY - handY) * squeezeAmt;
    }

    if (brushAmt > 0.02) {
      // 4 crisp alternating sweeps: Left -> Right -> Left -> Right
      const scaled = clamp(brushTime * 4, 0, 3.999);
      const step = Math.floor(scaled);
      const localU = scaled - step;
      const activeSide: -1 | 1 = step % 2 === 0 ? -1 : 1;
      const arc = Math.sin(localU * Math.PI);
      if (side === activeSide) {
        const sweepAcross = Math.cos(localU * Math.PI);
        const targetElbowX = side * (torsoHalfW + 9) - side * arc * 4;
        const targetElbowY = sy + 13 - arc * 3;
        const targetHandX = -side * (10 * (1 - sweepAcross * 0.85)) + side * 4;
        const targetHandY = torsoTopY + 18 - arc * 7 + localU * 5;
        elbowX = elbowX + (targetElbowX - elbowX) * brushAmt;
        elbowY = elbowY + (targetElbowY - elbowY) * brushAmt;
        handX = handX + (targetHandX - handX) * brushAmt;
        handY = handY + (targetHandY - handY) * brushAmt;
      } else {
        // Opposite hand rests slightly away from the chest
        const restElbowX = side * (torsoHalfW + 9);
        const restElbowY = sy + 13;
        const restHandX = side * (torsoHalfW + 12);
        const restHandY = sy + 26;
        elbowX = elbowX + (restElbowX - elbowX) * brushAmt;
        elbowY = elbowY + (restElbowY - elbowY) * brushAmt;
        handX = handX + (restHandX - handX) * brushAmt;
        handY = handY + (restHandY - handY) * brushAmt;
      }
    }

    if (proneAmt > 0.02) {
      const floorDir = facing;
      const targetElbowX = floorDir * (torsoHalfW + 10);
      const targetElbowY = sy - 10 + (side === 1 ? 8 : -2);
      const targetHandX = floorDir * (torsoHalfW + 18);
      const targetHandY = sy - 18 + (side === 1 ? 8 : -2);
      elbowX = elbowX + (targetElbowX - elbowX) * proneAmt;
      elbowY = elbowY + (targetElbowY - elbowY) * proneAmt;
      handX = handX + (targetHandX - handX) * proneAmt;
      handY = handY + (targetHandY - handY) * proneAmt;
    }

    if (shrugAmt > 0.02) {
      const targetElbowX = side * (torsoHalfW + 14);
      const targetElbowY = sy + 9;
      const targetHandX = side * (torsoHalfW + 25);
      const targetHandY = sy - 9;
      elbowX = elbowX + (targetElbowX - elbowX) * shrugAmt;
      elbowY = elbowY + (targetElbowY - elbowY) * shrugAmt;
      handX = handX + (targetHandX - handX) * shrugAmt;
      handY = handY + (targetHandY - handY) * shrugAmt;
    }

    drawSketchLine(ctx, sx, sy, elbowX, elbowY, boil, seed);
    drawSketchLine(ctx, elbowX, elbowY, handX, handY, boil, seed + 0.8);

    ctx.beginPath();
    if (shrugAmt > 0.35) {
      ctx.arc(handX + side * 1.5, handY - 1, 4.2, Math.PI * 0.15, Math.PI * 1.15);
    } else {
      ctx.arc(handX, handY + (shakeIntensity > 0.2 ? -1 : 1), 3.8, 0, Math.PI * 2);
    }
    ctx.stroke();
  };

  drawArm(-1, stride, 30.2);
  drawArm(1, -stride, 33.8);

  // Neck
  drawSketchLine(ctx, -6, neckTopY - 0.5, -5.5, torsoTopY + 1, boil, 16.2);
  drawSketchLine(ctx, 6, neckTopY - 0.5, 5.5, torsoTopY + 1, boil, 17.4);

  // Torso box
  drawSketchLine(ctx, -torsoHalfW - 1.5, torsoTopY, torsoHalfW + 1.5, torsoTopY - 0.5, boil, 18.1);
  drawSketchLine(ctx, torsoHalfW, torsoTopY - 1, torsoHalfW - 0.5, torsoBotY + 1, boil, 18.7);
  drawSketchLine(ctx, torsoHalfW + 0.5, torsoBotY, -torsoHalfW - 0.5, torsoBotY + 0.5, boil, 19.3);
  drawSketchLine(ctx, -torsoHalfW, torsoBotY + 1, -torsoHalfW + 0.5, torsoTopY - 1, boil, 19.9);

  // Chest panel
  drawSketchLine(ctx, -8, torsoTopY + 11, 8, torsoTopY + 10.5, boil, 20.3);
  drawSketchLine(ctx, 8, torsoTopY + 10.5, 7.5, torsoTopY + 23, boil, 20.7);
  drawSketchLine(ctx, 7.5, torsoTopY + 23, -7.5, torsoTopY + 23.5, boil, 21.1);
  drawSketchLine(ctx, -7.5, torsoTopY + 23.5, -8, torsoTopY + 11, boil, 21.5);

  const corePulse = 2.6 + shakeIntensity * (1.6 + Math.sin(time * 40) * 0.6);
  ctx.beginPath();
  ctx.arc(0, torsoTopY + 17, corePulse, 0, Math.PI * 2);
  ctx.fill();

  // Head box
  drawSketchLine(
    ctx,
    variant.topLeft.x - variant.topOvershootL,
    variant.topLeft.y,
    variant.topRight.x + variant.topOvershootR,
    variant.topRight.y,
    boil,
    1.1,
  );
  drawSketchLine(
    ctx,
    variant.topRight.x,
    variant.topRight.y - 1.5,
    variant.bottomRight.x,
    variant.bottomRight.y + 1,
    boil,
    2.3,
  );
  drawSketchLine(
    ctx,
    variant.bottomRight.x + 1,
    variant.bottomRight.y,
    variant.bottomLeft.x - 1,
    variant.bottomLeft.y,
    boil,
    3.7,
  );
  drawSketchLine(
    ctx,
    variant.bottomLeft.x,
    variant.bottomLeft.y + 1,
    variant.topLeft.x,
    variant.topLeft.y - 2,
    boil,
    4.9,
  );

  ctx.save();
  ctx.lineWidth = 2.6;
  ctx.globalAlpha *= 0.6;
  drawSketchLine(
    ctx,
    variant.topLeft.x - 1,
    variant.topLeft.y + 1.2,
    variant.topRight.x + 1.5,
    variant.topRight.y + 1,
    boil + 1,
    6.2,
  );
  ctx.restore();

  const domeY = (variant.topLeft.y + variant.topRight.y) * 0.5;
  ctx.beginPath();
  ctx.ellipse(
    variant.antennaBaseX,
    domeY,
    variant.domeW,
    variant.domeH,
    0,
    Math.PI,
    0,
    false,
  );
  ctx.stroke();

  const wobble = antennaLag + shakeIntensity * Math.sin(time * 52) * 10;
  const axBase = variant.antennaBaseX;
  const ayBase = domeY - variant.domeH + 0.5;
  const axTip = variant.antennaTipX + wobble;
  const ayTip = ayBase - variant.antennaH;

  ctx.beginPath();
  ctx.moveTo(axBase, ayBase);
  ctx.quadraticCurveTo(
    (axBase + axTip) * 0.5 + variant.antennaMidCurve + wobble * 0.35,
    (ayBase + ayTip) * 0.5,
    axTip,
    ayTip,
  );
  ctx.stroke();

  const ballScale = 1 + shakeIntensity * (0.3 + Math.sin(time * 36) * 0.14);
  drawScribbleBall(ctx, axTip, ayTip - variant.ballR * 0.3, variant.ballR * ballScale, boil);

  // Ear flaps
  drawSketchLine(ctx, variant.topLeft.x, variant.earTopY, variant.topLeft.x - variant.earW, variant.earTopY + 1 + variant.earTilt, boil, 7.1);
  drawSketchLine(ctx, variant.topLeft.x - variant.earW, variant.earTopY + 1 + variant.earTilt, variant.topLeft.x - variant.earW - 1, variant.earBotY, boil, 8.2);
  drawSketchLine(ctx, variant.topLeft.x - variant.earW - 1, variant.earBotY, variant.topLeft.x, variant.earBotY - 0.5, boil, 9.4);

  drawSketchLine(ctx, variant.topRight.x, variant.earTopY, variant.topRight.x + variant.earW, variant.earTopY + 0.5 + variant.earTilt, boil, 10.5);
  drawSketchLine(ctx, variant.topRight.x + variant.earW, variant.earTopY + 0.5 + variant.earTilt, variant.topRight.x + variant.earW + 1, variant.earBotY, boil, 11.6);
  drawSketchLine(ctx, variant.topRight.x + variant.earW + 1, variant.earBotY, variant.topRight.x, variant.earBotY - 1, boil, 12.7);

  // Eyes (normal scribbled dots, or dizzy X X eyes + tiny dazed sparkles when faceplanted)
  if (proneAmt > 0.45) {
    ctx.save();
    ctx.lineWidth = 3.8;
    for (const eye of [variant.leftEye, variant.rightEye]) {
      const r = 4.2;
      drawSketchLine(ctx, eye.x - r, eye.y - r, eye.x + r, eye.y + r, boil, 70.1);
      drawSketchLine(ctx, eye.x + r, eye.y - r, eye.x - r, eye.y + r, boil, 70.7);
    }
    // Two tiny orbiting dazed dots above the head
    if (proneAmt > 0.72) {
      for (let d = 0; d < 2; d++) {
        const ang = time * 6.5 + d * Math.PI;
        const sx = Math.cos(ang) * 18;
        const sy = variant.topLeft.y - 18 + Math.sin(ang) * 6;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else {
    const eyeScale = 1 + shakeIntensity * 0.25;
    drawScribbleBall(ctx, variant.leftEye.x, variant.leftEye.y, variant.eyeR * eyeScale, boil + 1);
    drawScribbleBall(ctx, variant.rightEye.x, variant.rightEye.y, variant.eyeR * eyeScale, boil + 2);
  }

  // Mouth
  if (shakeIntensity > 0.15) {
    const segs = 6;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const mx = variant.mouthL.x + (variant.mouthR.x - variant.mouthL.x) * t;
      const my =
        variant.mouthL.y +
        (variant.mouthR.y - variant.mouthL.y) * t +
        Math.sin(t * Math.PI * 3 + time * 44) * (2.8 * shakeIntensity);
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();
  } else if (tripFactor > 0.25) {
    ctx.beginPath();
    ctx.ellipse(0, (variant.mouthL.y + variant.mouthR.y) * 0.5, 5.2, 4.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (squeezeAmt > 0.35) {
    // Strained squiggly grunt mouth while squeezing through the crack
    ctx.beginPath();
    const yMid = (variant.mouthL.y + variant.mouthR.y) * 0.5;
    ctx.moveTo(-10, yMid + 1);
    ctx.quadraticCurveTo(-4, yMid - 3.5, 0, yMid + 1);
    ctx.quadraticCurveTo(4, yMid + 4, 10, yMid);
    ctx.stroke();
  } else if (shrugAmt > 0.3) {
    drawSketchLine(
      ctx,
      variant.mouthL.x + 2,
      variant.mouthL.y + 1.5,
      variant.mouthR.x - 2,
      variant.mouthR.y - 2.0,
      boil,
      74.3,
    );
  } else {
    ctx.beginPath();
    ctx.moveTo(variant.mouthL.x, variant.mouthL.y);
    ctx.quadraticCurveTo(
      (variant.mouthL.x + variant.mouthR.x) * 0.5,
      variant.mouthCurveY + Math.sin(boil * 1.4) * 0.7,
      variant.mouthR.x,
      variant.mouthR.y,
    );
    ctx.stroke();
  }
}

function createCrackPortal(x: number, y: number, exitDir: -1 | 1): CrackPortal {
  const breakDuration = rand(5.0, 7.0);
  const spineOffsets: number[] = [];
  for (let i = 0; i <= CRACK_SEGMENTS; i++) {
    if (i === 0 || i === CRACK_SEGMENTS) {
      spineOffsets.push(rand(-4, 4));
    } else {
      const sign = i % 2 === 0 ? 1 : -1;
      spineOffsets.push(sign * rand(6, 15));
    }
  }
  const branches: CrackBranch[] = [
    { y: -56, side: -1, len: rand(26, 40), dy: rand(-16, -6), kink: rand(-5, 5) },
    { y: -24, side: 1, len: rand(28, 44), dy: rand(-12, 0), kink: rand(-5, 5) },
    { y: 18, side: -1, len: rand(24, 38), dy: rand(4, 14), kink: rand(-5, 5) },
    { y: 58, side: 1, len: rand(26, 42), dy: rand(8, 20), kink: rand(-5, 5) },
  ];

  // Small scattered fracture lines that accumulate hit by hit before the wall breaks open
  const scatteredCracks: ScatteredCrack[] = [];
  const countPerHit = [3, 4, 4, 4, 3];
  for (let level = 1; level <= 5; level++) {
    const spreadX = 18 + level * 12;
    const spreadY = 18 + level * 18;
    const n = countPerHit[level - 1];
    for (let k = 0; k < n; k++) {
      const cx = rand(-spreadX, spreadX);
      const cy = rand(-spreadY, spreadY) + 4;
      // Mostly vertical-diagonal fractures converging around the wall seam
      const angle = rand(-Math.PI * 0.72, Math.PI * 0.72) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      const len = rand(12, 24 + level * 4.5);
      const x1 = cx - Math.cos(angle) * len * 0.5;
      const y1 = cy - Math.sin(angle) * len * 0.5;
      const x2 = cx + Math.cos(angle) * len * 0.5;
      const y2 = cy + Math.sin(angle) * len * 0.5;
      const perpX = -Math.sin(angle) * rand(-7, 7);
      const perpY = Math.cos(angle) * rand(-7, 7);
      scatteredCracks.push({
        hitLevel: level,
        x1,
        y1,
        mx: cx + perpX,
        my: cy + perpY,
        x2,
        y2,
        width: rand(1.4, 2.3 + level * 0.16),
        seed: 100 + level * 17 + k * 3.1,
      });
    }
  }

  return {
    x,
    y,
    age: 0,
    breakDuration,
    fadeStart: breakDuration + CRACK_FADE_START_OFFSET,
    lifetime: breakDuration + CRACK_LIFETIME_OFFSET,
    hitCount: 0,
    lastHitTime: -10,
    exitDir,
    spineOffsets,
    branches,
    scatteredCracks,
  };
}

function getCrackGeometry(crack: CrackPortal, splitFrac: number, openWidth: number) {
  const span = (CRACK_BOT_Y - CRACK_TOP_Y) * splitFrac;
  const midY = (CRACK_TOP_Y + CRACK_BOT_Y) * 0.5;
  const topY = midY - span * 0.5;
  const leftPts: Point[] = [];
  const rightPts: Point[] = [];

  for (let i = 0; i <= CRACK_SEGMENTS; i++) {
    const t = i / CRACK_SEGMENTS;
    const py = topY + span * t;
    // Taper to jagged points at top & bottom, bulge widest near chest/shoulders
    const bulge = Math.sin(t * Math.PI);
    const widthProfile = Math.pow(Math.max(0, bulge), 0.58);
    const spine = crack.spineOffsets[i] * (0.45 + 0.55 * splitFrac);
    const halfW = openWidth * 0.5 * widthProfile;
    const jagL = (i % 2 === 1 ? -1 : 1) * 2.5 * widthProfile;
    const jagR = (i % 2 === 0 ? -1 : 1) * 2.5 * widthProfile;
    leftPts.push({ x: spine - halfW + jagL, y: py });
    rightPts.push({ x: spine + halfW + jagR, y: py });
  }
  return { leftPts, rightPts, topY, botY: topY + span };
}

function drawPryingHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: -1 | 1,
  gripAmt: number,
  boil: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(gripAmt * 1.4, 0, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#06343C';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cute chunky cartoon fingers curling out from inside the crack over the torn edge
  const dir = side;
  for (let f = -1; f <= 1; f++) {
    const fy = f * 6.8 + Math.sin(boil * 1.4 + f) * 0.6;
    ctx.beginPath();
    ctx.ellipse(dir * 2.5, fy, 7.2, 4.1, dir * f * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Thumb knuckle tucked just above
  ctx.beginPath();
  ctx.ellipse(-dir * 1.8, -11.5, 4.8, 3.8, -dir * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCrackBackdrop(
  ctx: CanvasRenderingContext2D,
  crack: CrackPortal,
  boil: number,
  alpha: number,
  splitFrac: number,
  openWidth: number,
) {
  if (splitFrac <= 0.02) return;
  const { leftPts, rightPts, topY, botY } = getCrackGeometry(crack, splitFrac, openWidth);

  ctx.save();
  ctx.translate(crack.x, crack.y);
  ctx.scale(BASE_SCALE, BASE_SCALE);
  ctx.globalAlpha = alpha;

  // Dark void inside the torn wall
  if (openWidth > 1.5) {
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i < leftPts.length; i++) {
      ctx.lineTo(leftPts[i].x, leftPts[i].y);
    }
    for (let i = rightPts.length - 1; i >= 0; i--) {
      ctx.lineTo(rightPts[i].x, rightPts[i].y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, topY, 0, botY);
    grad.addColorStop(0, 'rgba(1, 44, 52, 0.92)');
    grad.addColorStop(0.5, 'rgba(2, 66, 76, 0.86)');
    grad.addColorStop(1, 'rgba(1, 40, 48, 0.94)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft bright glow spilling just inside the crack mouth
    const glowGrad = ctx.createRadialGradient(0, 6, 4, 0, 6, Math.max(24, openWidth * 1.1));
    glowGrad.addColorStop(0, 'rgba(194, 250, 244, 0.28)');
    glowGrad.addColorStop(1, 'rgba(194, 250, 244, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fill();
  }

  // Secondary radiating hairline fractures on the wall around the crack
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.shadowColor = 'rgba(1, 56, 63, 0.22)';
  ctx.shadowBlur = 2;
  ctx.lineWidth = 1.7;
  for (let b = 0; b < crack.branches.length; b++) {
    const br = crack.branches[b];
    const bProgress = clamp((splitFrac - 0.35) / 0.5, 0, 1);
    if (bProgress <= 0.02) continue;
    const anchorIdx = clamp(
      Math.round(((br.y - CRACK_TOP_Y) / (CRACK_BOT_Y - CRACK_TOP_Y)) * CRACK_SEGMENTS),
      1,
      CRACK_SEGMENTS - 1,
    );
    const anchor = br.side === -1 ? leftPts[anchorIdx] : rightPts[anchorIdx];
    const midX = anchor.x + br.side * br.len * 0.5 * bProgress;
    const midY = anchor.y + br.dy * 0.45 * bProgress + br.kink;
    const endX = anchor.x + br.side * br.len * bProgress;
    const endY = anchor.y + br.dy * bProgress;
    drawSketchLine(ctx, anchor.x, anchor.y, midX, midY, boil, 80 + b * 2);
    drawSketchLine(ctx, midX, midY, endX, endY, boil, 81 + b * 2);
  }

  ctx.restore();
}

function drawCrackEdges(
  ctx: CanvasRenderingContext2D,
  crack: CrackPortal,
  boil: number,
  alpha: number,
  splitFrac: number,
  openWidth: number,
  handGripAmt: number,
  sideOnly?: -1 | 1,
) {
  if (crack.hitCount === 0 && splitFrac <= 0.02) return;

  // Brief impact shudder every time the robot bashes the wall from behind
  const sinceHit = crack.age - crack.lastHitTime;
  const hitShake = sinceHit >= 0 && sinceHit < 0.22 ? (1 - sinceHit / 0.22) * 5.2 : 0;
  const shakeX = hitShake * Math.sin(sinceHit * 92);
  const shakeY = hitShake * Math.cos(sinceHit * 74) * 0.55;

  ctx.save();
  ctx.translate(crack.x + shakeX * BASE_SCALE, crack.y + shakeY * BASE_SCALE);
  ctx.scale(BASE_SCALE, BASE_SCALE);
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.shadowColor = 'rgba(1, 56, 63, 0.28)';
  ctx.shadowBlur = 2.2;

  // Accumulating small scattered crack lines (visible from Hit 1 onward)
  if (sideOnly === undefined || sideOnly === -crack.exitDir) {
    const visibleLevel = Math.min(5, crack.hitCount);
    if (visibleLevel > 0) {
      const fadeScattered = openWidth > 56 ? clamp(1 - (openWidth - 56) / 44, 0.3, 1) : 1;
      ctx.save();
      ctx.globalAlpha *= fadeScattered * 0.68;
      for (const sc of crack.scatteredCracks) {
        if (sc.hitLevel > visibleLevel) continue;
        // Skip center segments once the main dark cavity rips wide open
        if (openWidth > 32 && Math.abs((sc.x1 + sc.x2) * 0.5) < openWidth * 0.34) continue;
        ctx.lineWidth = sc.width;
        drawSketchLine(ctx, sc.x1, sc.y1, sc.mx, sc.my, boil, sc.seed);
        ctx.lineWidth = sc.width * 0.72;
        drawSketchLine(ctx, sc.mx, sc.my, sc.x2, sc.y2, boil, sc.seed + 0.6);
      }
      ctx.restore();
    }
  }

  if (splitFrac > 0.02) {
    const { leftPts, rightPts } = getCrackGeometry(crack, splitFrac, openWidth);

    const drawLip = (pts: Point[], seedBase: number) => {
      ctx.lineWidth = 3.1;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(
          pts[i].x + Math.sin(seedBase + i * 2.1 + boil) * 0.7,
          pts[i].y + Math.cos(seedBase + i * 1.7 + boil) * 0.6,
        );
      }
      ctx.stroke();

      // Subtle chalky secondary rim for torn depth
      ctx.save();
      ctx.lineWidth = 1.5;
      ctx.globalAlpha *= 0.34;
      const outward = seedBase < 50 ? -4.5 : 4.5;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + outward * 0.3, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        ctx.lineTo(pts[i].x + outward, pts[i].y + 1);
      }
      ctx.lineTo(pts[pts.length - 1].x + outward * 0.3, pts[pts.length - 1].y);
      ctx.stroke();
      ctx.restore();
    };

    if (sideOnly === -1 || sideOnly === undefined) drawLip(leftPts, 40);
    if (sideOnly === 1 || sideOnly === undefined) drawLip(rightPts, 60);

    // Extending jagged top and bottom hairline crack lines
    if (splitFrac > 0.25) {
      const tailGrow = clamp((splitFrac - 0.25) / 0.65, 0, 1);
      const topMidX = (leftPts[0].x + rightPts[0].x) * 0.5;
      const topMidY = (leftPts[0].y + rightPts[0].y) * 0.5;
      const topKinkX = topMidX + (crack.exitDir === 1 ? -6 : 6) * tailGrow;
      const topKinkY = topMidY - 16 * tailGrow;
      const topEndX = topMidX + (crack.exitDir === 1 ? 5 : -5) * tailGrow;
      const topEndY = topMidY - 34 * tailGrow;

      const botL = leftPts[leftPts.length - 1];
      const botR = rightPts[rightPts.length - 1];
      const botMidX = (botL.x + botR.x) * 0.5;
      const botMidY = (botL.y + botR.y) * 0.5;
      const botKinkX = botMidX + (crack.exitDir === 1 ? 6 : -6) * tailGrow;
      const botKinkY = botMidY + 14 * tailGrow;
      const botEndX = botMidX + (crack.exitDir === 1 ? -4 : 4) * tailGrow;
      const botEndY = botMidY + 28 * tailGrow;

      if (sideOnly === undefined || sideOnly === -crack.exitDir) {
        ctx.save();
        ctx.globalAlpha *= 0.72;
        ctx.lineWidth = 2.2;
        drawSketchLine(ctx, topMidX, topMidY, topKinkX, topKinkY, boil, 91.1);
        ctx.lineWidth = 1.4;
        drawSketchLine(ctx, topKinkX, topKinkY, topEndX, topEndY, boil, 91.7);

        ctx.lineWidth = 2.2;
        drawSketchLine(ctx, botMidX, botMidY, botKinkX, botKinkY, boil, 92.3);
        ctx.lineWidth = 1.4;
        drawSketchLine(ctx, botKinkX, botKinkY, botEndX, botEndY, boil, 92.9);
        ctx.restore();
      }
    }

    // Wider jagged threshold highlight at the bottom where the robot trips
    if (sideOnly === undefined && splitFrac > 0.65) {
      ctx.save();
      ctx.globalAlpha *= 0.78;
      ctx.lineWidth = 2.6;
      const botL = leftPts[leftPts.length - 1];
      const botR = rightPts[rightPts.length - 1];
      drawSketchLine(ctx, botL.x - 30, botL.y + 1, botR.x + 30, botR.y + 1, boil, 95.3);
      ctx.restore();
    }

    // Peeking robot hands gripping the torn edges to pry the wall open
    if (handGripAmt > 0.04) {
      const midIdx = Math.floor(CRACK_SEGMENTS * 0.52);
      if (sideOnly === -1 || sideOnly === undefined) {
        const lp = leftPts[midIdx];
        drawPryingHand(ctx, lp.x, lp.y - 2, -1, handGripAmt, boil);
      }
      if (sideOnly === 1 || sideOnly === undefined) {
        const rp = rightPts[midIdx];
        drawPryingHand(ctx, rp.x, rp.y + 4, 1, handGripAmt, boil);
      }
    }
  }

  ctx.restore();
}

export function AIAgentOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    let sparks: Spark[] = [];
    let shards: LineShard[] = [];
    let rings: ShockRing[] = [];
    let subBursts: SubBurst[] = [];
    let trail: TrailDot[] = [];
    let dustPuffs: DustPuff[] = [];
    let concreteChunks: ConcreteChunk[] = [];
    let cracks: CrackPortal[] = [];

    const spawnConcreteChunks = (
      cx: number,
      cy: number,
      count: number,
      minR: number,
      maxR: number,
      speedMin: number,
      speedMax: number,
    ) => {
      const fills = ['#FFFFFF', '#E6FAF8', '#D1F4F1'];
      for (let i = 0; i < count; i++) {
        const baseR = rand(minR, maxR);
        const sides = Math.floor(rand(4, 6.9));
        const verts: Point[] = [];
        for (let s = 0; s < sides; s++) {
          const ang = (s / sides) * Math.PI * 2 + rand(-0.28, 0.28);
          const rr = baseR * rand(0.65, 1.18);
          verts.push({ x: Math.cos(ang) * rr, y: Math.sin(ang) * rr });
        }
        const vx = rand(-speedMax, speedMax);
        concreteChunks.push({
          x: cx + rand(-8, 8),
          y: cy + rand(-14, 14),
          vx: Math.abs(vx) < speedMin ? Math.sign(vx || 1) * speedMin : vx,
          vy: rand(-95, -24),
          angle: rand(0, Math.PI * 2),
          vAngle: rand(-9, 9),
          gravity: rand(220, 310),
          life: 0,
          maxLife: rand(0.95, 1.55),
          verts,
          fill: fills[Math.floor(Math.random() * fills.length)],
        });
      }
    };

    const spawnDustPuffCluster = (
      cx: number,
      cy: number,
      count: number,
      vxMin: number,
      vxMax: number,
      vyMin: number,
      vyMax: number,
      rMin = 2.4,
      rMax = 4.6,
      alpha = 0.52,
    ) => {
      for (let i = 0; i < count; i++) {
        dustPuffs.push({
          x: cx + rand(-3, 3),
          y: cy + rand(-2, 2),
          vx: rand(vxMin, vxMax),
          vy: rand(vyMin, vyMax),
          r: rand(rMin, rMax),
          grow: rand(7, 13),
          life: 0,
          maxLife: rand(0.42, 0.78),
          alpha: alpha * rand(0.75, 1.05),
        });
      }
    };

    const pickExitDir = (spawnX: number): -1 | 1 => {
      if (spawnX < width * 0.28) return 1;
      if (spawnX > width * 0.72) return -1;
      return Math.random() < 0.5 ? -1 : 1;
    };

    const createWaitingAgent = (id: number, delay: number): Agent => ({
      id,
      phase: 'waiting',
      phaseTime: 0,
      phaseDuration: delay,
      variantIndex: id % ROBOT_VARIANTS.length,
      pos: { x: width * 0.5, y: height * 0.5 },
      target: { x: width * 0.5, y: height * 0.5 },
      vel: { x: 0, y: 0 },
      facing: 1,
      scale: 0,
      antennaLag: 0,
      walkPhase: 0,
      walkAmt: 0,
      nextShrugIn: rand(15, 25),
      shrugTiltDir: Math.random() < 0.5 ? -1 : 1,
      trailTimer: 0,
      shakeSparkTimer: 0,
      tripSnagSparked: false,
      tripImpactSparked: false,
      brushPuffStep: -1,
      squeezePopped: false,
      crack: null,
      explosionCenter: null,
      isExplosionLeader: false,
    });

    const initialFirstDelay = rand(0.15, 0.8);
    const initialSecondDelay = initialFirstDelay + rand(10, 20);
    let nextLeaderDelay = 0;
    let nextSecondDelay = 0;
    let respawnPairAssigned = false;

    const agents: Agent[] = Array.from({ length: AGENT_COUNT }, (_, i) =>
      createWaitingAgent(i, i === 0 ? initialFirstDelay : initialSecondDelay),
    );

    const spawnAgent = (agent: Agent) => {
      const other = agents.find((a) => a.id !== agent.id && a.phase !== 'waiting' && a.phase !== 'pause' && a.phase !== 'explode');
      const otherVariant = agents.find((a) => a.id !== agent.id)?.variantIndex;

      let nextVariant = Math.floor(Math.random() * ROBOT_VARIANTS.length);
      if (nextVariant === agent.variantIndex || nextVariant === otherVariant) {
        nextVariant = (nextVariant + 1) % ROBOT_VARIANTS.length;
        if (nextVariant === otherVariant) {
          nextVariant = (nextVariant + 1) % ROBOT_VARIANTS.length;
        }
      }

      const spawnPos = pickLongWaypoint(width, height, other?.pos, 0.42);
      const exitDir = pickExitDir(spawnPos.x);
      const crack = createCrackPortal(spawnPos.x, spawnPos.y, exitDir);
      cracks.push(crack);

      agent.phase = 'spawn';
      agent.phaseTime = 0;
      agent.phaseDuration = crack.breakDuration + EMERGE_END_OFFSET;
      agent.variantIndex = nextVariant;
      agent.pos = spawnPos;
      agent.target = pickLongWaypoint(width, height, spawnPos);
      agent.vel = { x: 0, y: 0 };
      agent.facing = exitDir;
      agent.scale = 0;
      agent.antennaLag = 0;
      agent.walkPhase = 0;
      agent.walkAmt = 0;
      agent.nextShrugIn = rand(15, 25);
      agent.shrugTiltDir = Math.random() < 0.5 ? -1 : 1;
      agent.trailTimer = 0;
      agent.shakeSparkTimer = 0;
      agent.tripSnagSparked = false;
      agent.tripImpactSparked = false;
      agent.brushPuffStep = -1;
      agent.squeezePopped = false;
      agent.crack = crack;
      agent.explosionCenter = null;
      agent.isExplosionLeader = false;
    };

    const spawnMiniBurst = (cx: number, cy: number, count: number, speedMin: number, speedMax: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.22, 0.22);
        const speed = rand(speedMin, speedMax);
        const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: rand(0.45, 0.95),
          size: rand(1.1, 2.2),
          color,
          history: [{ x: cx, y: cy }],
          gravity: rand(120, 210),
          drag: rand(0.92, 0.96),
          twinkleSeed: Math.random() * 100,
          kind: 'crack',
        });
      }
    };

    const triggerCollisionExplosion = (cx: number, cy: number) => {
      const centerY = cy + 6;
      rings.push({
        x: cx,
        y: centerY,
        radius: 6,
        maxRadius: 96,
        life: 0,
        maxLife: 0.58,
      });
      rings.push({
        x: cx,
        y: centerY,
        radius: 3,
        maxRadius: 56,
        life: 0,
        maxLife: 0.36,
      });

      // Shards from both colliding robots
      const shardCount = 42;
      for (let i = 0; i < shardCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const r = rand(2, 16);
        const speed = rand(85, 295);
        shards.push({
          x: cx + Math.cos(angle) * r * 0.7,
          y: centerY + Math.sin(angle) * r * 0.9,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(15, 70),
          angle: rand(0, Math.PI * 2),
          vAngle: rand(-13, 13),
          length: rand(3, 8),
          life: 0,
          maxLife: rand(0.55, 1.3),
          lineWidth: rand(1.0, 1.9),
        });
      }

      // Main firework sparks
      const sparkCount = 92;
      for (let i = 0; i < sparkCount; i++) {
        const angle = (i / sparkCount) * Math.PI * 2 + rand(-0.14, 0.14);
        const tier = i % 3;
        const speed =
          tier === 0 ? rand(180, 320) : tier === 1 ? rand(105, 215) : rand(45, 135);
        const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
        sparks.push({
          x: cx,
          y: centerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(10, 55),
          life: 0,
          maxLife: tier === 0 ? rand(1.1, 1.85) : tier === 1 ? rand(0.75, 1.4) : rand(0.5, 1.05),
          size: tier === 0 ? rand(1.6, 2.7) : rand(1.1, 1.9),
          color,
          history: [{ x: cx, y: centerY }],
          gravity: rand(120, 210),
          drag: tier === 0 ? rand(0.952, 0.972) : rand(0.935, 0.96),
          twinkleSeed: Math.random() * 100,
          kind: tier === 2 ? 'glow' : 'spark',
        });
      }

      // Delayed secondary crackle bursts
      for (let b = 0; b < 4; b++) {
        subBursts.push({
          x: cx + rand(-78, 78),
          y: centerY + rand(-56, 46),
          delay: elapsed + rand(0.24, 0.62),
          triggered: false,
        });
      }
    };

    const isCollidable = (a: Agent) => a.phase === 'run' || a.phase === 'shrug';

    const getCrackState = (c: CrackPortal) => {
      const t = c.age;
      const d = c.breakDuration;
      const h4 = d * HIT_FRACTIONS[3];
      const h5 = d * HIT_FRACTIONS[4];
      const h6 = d * HIT_FRACTIONS[5];
      const tPryEnd = d + PRY_END_OFFSET;
      const tSqueezeEnd = d + SQUEEZE_END_OFFSET;

      // Vertical crack seam only starts splitting open on Hit 4, then rips fully open by Hit 6
      let splitFrac = 0;
      if (t >= h4 && t < h5) {
        splitFrac = 0.25 + 0.3 * clamp((t - h4) / (h5 - h4), 0, 1);
      } else if (t >= h5 && t < h6) {
        splitFrac = 0.55 + 0.45 * clamp((t - h5) / (h6 - h5), 0, 1);
      } else if (t >= h6) {
        splitFrac = 1;
      }

      let openWidth = 0;
      let handGripAmt = 0;
      if (t < h4) {
        openWidth = 0;
      } else if (t < h5) {
        // Narrow dark sliver opens after concrete starts falling
        openWidth = 6 + 10 * clamp((t - h4) / 0.14, 0, 1);
      } else if (t < h6) {
        // Cracks wider as bigger chunks fall out
        openWidth = 16 + 24 * clamp((t - h5) / 0.16, 0, 1);
      } else if (t < tPryEnd) {
        // Breakthrough! Hands grip edges and pry it wide open
        const u = clamp((t - h6) / (tPryEnd - h6), 0, 1);
        if (u < 0.42) {
          const p = u / 0.42;
          openWidth = 40 + 30 * (1 - Math.pow(1 - p, 2));
        } else if (u < 0.58) {
          const p = (u - 0.42) / 0.16;
          openWidth = 70 - 8 * Math.sin(p * Math.PI);
        } else {
          const p = (u - 0.58) / 0.42;
          openWidth = 65 + 27 * (1 - Math.pow(1 - p, 2.2));
        }
        handGripAmt = clamp(u * 6, 0, 1) * (1 - clamp((u - 0.82) / 0.18, 0, 1));
      } else if (t < tSqueezeEnd) {
        // Bulge & flex as robot struggles through
        const u = (t - tPryEnd) / (tSqueezeEnd - tPryEnd);
        openWidth = 86 + Math.sin(u * Math.PI) * 16 + Math.sin(u * Math.PI * 5) * 3;
      } else {
        // Relax gently while staying visibly cracked as the robot dusts off & walks away
        const u = clamp((t - tSqueezeEnd) / (c.lifetime - tSqueezeEnd), 0, 1);
        openWidth = 82 - u * 26;
      }

      const fadeOut =
        t <= c.fadeStart
          ? 1
          : 1 - clamp((t - c.fadeStart) / (c.lifetime - c.fadeStart), 0, 1);
      const alpha = clamp(t / 0.08, 0, 1) * Math.pow(fadeOut, 1.35);

      return { alpha, splitFrac, openWidth, handGripAmt };
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const boil = Math.floor(elapsed * 8.5);
      ctx.clearRect(0, 0, width, height);

      // Update wall cracks & trigger escalating hits from behind over 5-7 seconds
      for (let i = cracks.length - 1; i >= 0; i--) {
        const c = cracks[i];
        c.age += dt;
        const frac = c.age / c.breakDuration;

        while (c.hitCount < HIT_FRACTIONS.length && frac >= HIT_FRACTIONS[c.hitCount]) {
          c.hitCount += 1;
          c.lastHitTime = c.age;
          const hit = c.hitCount;

          if (hit === 1) {
            // Tiny first thump: small dust puff & a few faint scattered lines
            spawnDustPuffCluster(c.x, c.y + 2, 3, -18, 18, -14, 6, 2.2, 3.6, 0.42);
            rings.push({ x: c.x, y: c.y + 2, radius: 2, maxRadius: 11, life: 0, maxLife: 0.24 });
          } else if (hit === 2) {
            // Harder knock: more cracks & small dust puff
            spawnDustPuffCluster(c.x, c.y + 2, 4, -22, 22, -16, 6, 2.4, 4.0, 0.46);
            rings.push({ x: c.x, y: c.y + 2, radius: 3, maxRadius: 15, life: 0, maxLife: 0.26 });
          } else if (hit === 3) {
            // First tiny concrete chips break loose
            spawnDustPuffCluster(c.x, c.y + 2, 5, -26, 26, -18, 8, 2.6, 4.4, 0.5);
            spawnConcreteChunks(c.x, c.y + 2, 2, 2.0, 3.2, 16, 48);
            rings.push({ x: c.x, y: c.y + 2, radius: 3, maxRadius: 18, life: 0, maxLife: 0.28 });
          } else if (hit === 4) {
            // Heavy bash: slit cracks open & concrete chunks tumble out
            spawnDustPuffCluster(c.x, c.y + 2, 6, -32, 32, -22, 8, 2.8, 4.8, 0.54);
            spawnConcreteChunks(c.x, c.y + 2, 4, 2.4, 4.2, 20, 62);
            rings.push({ x: c.x, y: c.y + 2, radius: 4, maxRadius: 21, life: 0, maxLife: 0.3 });
          } else if (hit === 5) {
            // Huge smash: bigger chunks fall & crack widens
            spawnDustPuffCluster(c.x, c.y + 2, 7, -36, 36, -24, 10, 3.0, 5.2, 0.56);
            spawnConcreteChunks(c.x, c.y + 2, 6, 2.8, 5.0, 24, 76);
            rings.push({ x: c.x, y: c.y + 2, radius: 4, maxRadius: 24, life: 0, maxLife: 0.32 });
          } else if (hit === 6) {
            // Final breakthrough! Burst of concrete chunks & dust puff as crack rips open
            spawnDustPuffCluster(c.x, c.y + 2, 9, -42, 42, -28, 12, 3.2, 5.6, 0.62);
            spawnConcreteChunks(c.x, c.y + 2, 8, 2.6, 5.6, 28, 92);
            for (let s = 0; s < 8; s++) {
              const sy = c.y + rand(-18, 22);
              sparks.push({
                x: c.x + rand(-3, 3),
                y: sy,
                vx: rand(-48, 48),
                vy: rand(-42, 10),
                life: 0,
                maxLife: rand(0.3, 0.58),
                size: rand(0.8, 1.5),
                color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
                history: [{ x: c.x, y: sy }],
                gravity: 110,
                drag: 0.92,
                twinkleSeed: Math.random() * 100,
                kind: 'glow',
              });
            }
            rings.push({ x: c.x, y: c.y + 2, radius: 5, maxRadius: 28, life: 0, maxLife: 0.36 });
          }
        }

        if (c.age >= c.lifetime) {
          for (const a of agents) {
            if (a.crack === c) a.crack = null;
          }
          cracks.splice(i, 1);
        }
      }

      // Check collision between any pair of active robots (only way to explode!)
      for (let i = 0; i < agents.length; i++) {
        for (let j = i + 1; j < agents.length; j++) {
          const a = agents[i];
          const b = agents[j];
          if (!isCollidable(a) || !isCollidable(b)) continue;
          const dist = Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);
          if (dist < COLLISION_DIST) {
            const midX = (a.pos.x + b.pos.x) * 0.5;
            const midY = (a.pos.y + b.pos.y) * 0.5;
            const dir = a.pos.x <= b.pos.x ? -1 : 1;
            const shakeDur = rand(0.95, 1.25);

            a.pos = { x: midX + dir * 9, y: midY };
            b.pos = { x: midX - dir * 9, y: midY };
            a.facing = -dir;
            b.facing = dir;
            a.vel = { x: 0, y: 0 };
            b.vel = { x: 0, y: 0 };
            a.phase = 'shake';
            b.phase = 'shake';
            a.phaseTime = 0;
            b.phaseTime = 0;
            a.phaseDuration = shakeDur;
            b.phaseDuration = shakeDur;
            a.crack = null;
            b.crack = null;
            a.explosionCenter = { x: midX, y: midY };
            b.explosionCenter = { x: midX, y: midY };
            a.isExplosionLeader = true;
            b.isExplosionLeader = false;
            respawnPairAssigned = false;

            // Instant impact spark pop between the two bumped robots
            spawnMiniBurst(midX, midY, 12, 55, 130);
          }
        }
      }

      // Render data for each agent so cracks layer naturally around their emerging robot
      interface AgentRender {
        agent: Agent;
        renderX: number;
        renderY: number;
        rotation: number;
        squashX: number;
        squashY: number;
        shakeIntensity: number;
        agentAlpha: number;
        tripFactor: number;
        brushAmt: number;
        brushTime: number;
        proneAmt: number;
        shrugAmt: number;
        squeezeAmt: number;
        clipBehindCrack: boolean;
        emergingCrack: CrackPortal | null;
      }

      const renders: AgentRender[] = [];

      for (const agent of agents) {
        agent.phaseTime += dt;

        let renderX = agent.pos.x;
        let renderY = agent.pos.y;
        let rotation = 0;
        let squashX = 1;
        let squashY = 1;
        let shakeIntensity = 0;
        let drawAgent = false;
        let agentAlpha = 1;
        let tripFactor = 0;
        let brushAmt = 0;
        let brushTime = 0;
        let proneAmt = 0;
        let shrugAmt = 0;
        let squeezeAmt = 0;
        let clipBehindCrack = false;
        let emergingCrack: CrackPortal | null = null;

        if (agent.phase === 'waiting' || agent.phase === 'pause') {
          if (agent.phaseTime >= agent.phaseDuration) {
            spawnAgent(agent);
          }
        } else if (agent.phase === 'spawn') {
          const crack = agent.crack;
          const d = crack ? crack.breakDuration : 5.5;
          const tPryEnd = d + PRY_END_OFFSET;
          const tSqueezeEnd = d + SQUEEZE_END_OFFSET;
          const tSnagEnd = d + SNAG_END_OFFSET;
          const tBalanceEnd = d + BALANCE_END_OFFSET;
          const tFallEnd = d + FALL_END_OFFSET;
          const tDazedEnd = d + DAZED_END_OFFSET;
          const tStandEnd = d + STAND_END_OFFSET;
          const tEmergeEnd = d + EMERGE_END_OFFSET;

          if (agent.phaseTime >= tPryEnd) {
            drawAgent = true;
            emergingCrack = crack;
            const t = agent.phaseTime;
            const ms = MOTION_SCALE;

            if (t < tSqueezeEnd) {
              // Struggle and squeeze through the torn crack opening
              const u = clamp((t - tPryEnd) / (tSqueezeEnd - tPryEnd), 0, 1);
              // Push-pause-push struggle curve before popping out at u > 0.72
              const pushProgress =
                u < 0.35
                  ? (u / 0.35) * 0.28
                  : u < 0.52
                    ? 0.28 + Math.sin(((u - 0.35) / 0.17) * Math.PI) * 0.05
                    : u < 0.78
                      ? 0.28 + ((u - 0.52) / 0.26) * 0.32
                      : 0.6 + Math.pow((u - 0.78) / 0.22, 0.7) * 0.4;

              const shimmy = (1 - Math.pow(u, 2)) * Math.sin(u * Math.PI * 6);
              agent.scale = 0.86 + 0.14 * clamp(pushProgress * 1.15, 0, 1);
              agentAlpha = clamp(u * 6, 0, 1);
              squeezeAmt = u < 0.82 ? clamp(1 - (u - 0.65) * 4, 0.3, 1) : (1 - (u - 0.82) / 0.18) * 0.3;
              clipBehindCrack = u < 0.88;

              // Squished slightly horizontally while squeezing through the narrow crack
              const pop = u > 0.78 ? Math.sin(((u - 0.78) / 0.22) * Math.PI) * 0.13 : 0;
              squashX = 0.8 + 0.2 * pushProgress + pop;
              squashY = 1.12 - 0.12 * pushProgress - pop * 0.7;

              agent.walkAmt = 0.78;
              agent.walkPhase += dt * 16;
              renderX = agent.pos.x + agent.facing * (-10 + pushProgress * 44) * ms;
              renderY = agent.pos.y - Math.abs(Math.sin(u * Math.PI * 4)) * 2.8 * ms;
              rotation = agent.facing * (0.08 + shimmy * 0.15);
              agent.antennaLag = -agent.facing * (8 + shimmy * 7);

              agent.trailTimer += dt;
              if (agent.trailTimer > 0.14 && u > 0.12 && u < 0.85) {
                agent.trailTimer = 0;
                spawnDustPuffCluster(
                  agent.pos.x + agent.facing * 4 * ms,
                  agent.pos.y + rand(-6, 12),
                  2,
                  agent.facing * 6,
                  agent.facing * 24,
                  -14,
                  4,
                  1.9,
                  3.2,
                  0.38,
                );
              }
              if (u > 0.8 && !agent.squeezePopped) {
                agent.squeezePopped = true;
                spawnDustPuffCluster(
                  agent.pos.x + agent.facing * 12 * ms,
                  agent.pos.y + 6,
                  4,
                  agent.facing * 10,
                  agent.facing * 38,
                  -22,
                  6,
                  2.2,
                  3.8,
                  0.45,
                );
              }
            } else if (t < tSnagEnd) {
              // Foot snags on the jagged bottom crack threshold!
              if (!agent.tripSnagSparked) {
                agent.tripSnagSparked = true;
                const snagX = agent.pos.x + agent.facing * 28 * ms;
                const snagY = agent.pos.y + 46 * ms;
                spawnDustPuffCluster(snagX, snagY, 3, -18, 18, -20, -2, 2.0, 3.4, 0.48);
                for (let s = 0; s < 5; s++) {
                  sparks.push({
                    x: snagX,
                    y: snagY,
                    vx: rand(-34, 34) - agent.facing * 16,
                    vy: rand(-52, -16),
                    life: 0,
                    maxLife: rand(0.24, 0.42),
                    size: rand(0.8, 1.4),
                    color: '#FFFFFF',
                    history: [{ x: snagX, y: snagY }],
                    gravity: 160,
                    drag: 0.93,
                    twinkleSeed: Math.random() * 100,
                    kind: 'spark',
                  });
                }
              }
              const u = clamp((t - tSqueezeEnd) / (tSnagEnd - tSqueezeEnd), 0, 1);
              agent.scale = 1;
              tripFactor = clamp(u * 1.15, 0, 0.92);
              agent.walkAmt = 0.55;
              agent.walkPhase += dt * 24;
              renderX = agent.pos.x + agent.facing * (34 + u * 12) * ms;
              renderY = agent.pos.y + (-Math.sin(u * Math.PI) * 5 + u * 2) * ms;
              rotation = agent.facing * (0.14 + u * 0.42);
              agent.antennaLag = -agent.facing * 13 * u;
            } else if (t < tBalanceEnd) {
              // Teeters forward & backward, frantically shuffling feet while barely keeping balance
              const u = clamp((t - tSnagEnd) / (tBalanceEnd - tSnagEnd), 0, 1);
              let wobble = 0;
              if (u < 0.22) {
                // Big forward pitch
                wobble = 0.56 - Math.sin((u / 0.22) * Math.PI * 0.5) * 0.08;
              } else if (u < 0.46) {
                // Over-corrects leaning backward!
                wobble = 0.48 - Math.sin(((u - 0.22) / 0.24) * Math.PI * 0.5) * 1.0;
              } else if (u < 0.70) {
                // Lunges forward again!
                wobble = -0.52 + Math.sin(((u - 0.46) / 0.24) * Math.PI * 0.5) * 1.12;
              } else if (u < 0.88) {
                // Nearly catches it tilting back one last time
                wobble = 0.6 - Math.sin(((u - 0.70) / 0.18) * Math.PI * 0.5) * 0.88;
              } else {
                // Tips past the point of no return forward
                wobble = -0.28 + ((u - 0.88) / 0.12) * 0.68;
              }
              const hop = Math.abs(Math.sin(u * Math.PI * 7)) * 3.8 * ms;
              agent.scale = 1;
              tripFactor = 0.9 + 0.1 * Math.sin(u * Math.PI * 6);
              agent.walkAmt = 1.12;
              agent.walkPhase += dt * 44;
              renderX =
                agent.pos.x +
                agent.facing * (46 + u * 16 + Math.sin(u * Math.PI * 4) * 5) * ms;
              renderY = agent.pos.y + 2 * ms - hop;
              rotation = agent.facing * wobble;
              agent.antennaLag = Math.sin(u * Math.PI * 8) * 12;

              agent.trailTimer += dt;
              if (agent.trailTimer > 0.1) {
                agent.trailTimer = 0;
                trail.push({
                  x: renderX + rand(-5, 5),
                  y: agent.pos.y + 46 * ms,
                  life: 0,
                  maxLife: rand(0.24, 0.36),
                  r: rand(0.8, 1.4),
                });
              }
            } else if (t < tFallEnd) {
              // Fast head-first faceplant straight onto the ground
              const u = clamp((t - tBalanceEnd) / (tFallEnd - tBalanceEnd), 0, 1);
              const fallEase = Math.pow(u, 1.9);
              agent.scale = 1;
              tripFactor = 1 - fallEase * 0.75;
              proneAmt = clamp((u - 0.25) / 0.75, 0, 1);
              agent.walkAmt = 0;
              renderX = agent.pos.x + agent.facing * (62 + fallEase * 14) * ms;
              renderY = agent.pos.y + (2 + fallEase * 36) * ms;
              rotation = agent.facing * (0.4 + fallEase * (1.72 - 0.4));
              agent.antennaLag = -agent.facing * 13 * (1 - u);
              if (u > 0.84 && !agent.tripImpactSparked) {
                agent.tripImpactSparked = true;
                const faceX = agent.pos.x + agent.facing * 90 * ms;
                const floorY = agent.pos.y + 45 * ms;
                // Small soft cartoon dust puff on faceplant
                spawnDustPuffCluster(faceX, floorY, 6, -34, 34, -22, -2, 2.8, 5.2, 0.58);
                rings.push({
                  x: faceX,
                  y: floorY,
                  radius: 2,
                  maxRadius: 13,
                  life: 0,
                  maxLife: 0.28,
                });
              }
            } else if (t < tDazedEnd) {
              // Quick dazed pause flat on face with X X eyes and orbiting dots
              const u = clamp((t - tFallEnd) / (tDazedEnd - tFallEnd), 0, 1);
              const flop = Math.exp(-u * 7.0) * Math.sin(u * Math.PI * 3.5);
              agent.scale = 1;
              tripFactor = 0.12 * (1 - u);
              proneAmt = 1 - u * 0.08;
              agent.walkAmt = 0;
              renderX = agent.pos.x + agent.facing * 76 * ms;
              renderY = agent.pos.y + (38 - Math.max(0, flop * 2.8)) * ms;
              squashX = 1 - Math.abs(flop) * 0.1;
              squashY = 1 + Math.abs(flop) * 0.12;
              rotation = agent.facing * (1.72 - u * 0.12);
              agent.antennaLag = Math.sin(elapsed * 26) * 4.5 * (1 - u);
            } else if (t < tStandEnd) {
              // Slow, slightly labored push-up back to standing
              const u = clamp((t - tDazedEnd) / (tStandEnd - tDazedEnd), 0, 1);
              const baseRise =
                u < 0.42
                  ? (u / 0.42) * 0.36
                  : u < 0.54
                    ? 0.36 - Math.sin(((u - 0.42) / 0.12) * Math.PI) * 0.04
                    : 0.36 + (1 - Math.pow(1 - (u - 0.54) / 0.46, 2.0)) * 0.64;
              const riseEase = clamp(baseRise, 0, 1);
              agent.scale = 1;
              tripFactor = 0;
              proneAmt = (1 - clamp(u * 1.25, 0, 1)) * 0.9;
              agent.walkAmt = u * 0.15;
              agent.walkPhase += dt * 4;
              renderX = agent.pos.x + agent.facing * 76 * ms;
              renderY = agent.pos.y + 38 * ms * (1 - riseEase);
              rotation = agent.facing * 1.6 * (1 - riseEase);
              agent.antennaLag = Math.sin(u * Math.PI * 3) * 3.5 * (1 - u);
            } else {
              // Alternates sweeping both hands across chest to brush off puffs of dust
              const u = clamp((t - tStandEnd) / (tEmergeEnd - tStandEnd), 0, 1);
              agent.scale = 1;
              agent.walkAmt = 0;
              const fadeEdge = clamp(u * 10, 0, 1) * clamp((1 - u) * 10, 0, 1);
              brushAmt = fadeEdge;
              brushTime = u;
              renderX = agent.pos.x + agent.facing * 76 * ms;
              renderY = agent.pos.y + Math.sin(u * Math.PI * 8) * 0.6;
              const step = Math.min(3, Math.floor(u * 4));
              const swayDir = step % 2 === 0 ? 1 : -1;
              rotation = swayDir * 0.065 * brushAmt * Math.sin((u * 4 - step) * Math.PI);
              agent.antennaLag = swayDir * 3.0 * brushAmt;

              // Emit a cute puff of dust on each alternating swipe across the chest
              const localU = u * 4 - step;
              if (localU > 0.35 && agent.brushPuffStep < step) {
                agent.brushPuffStep = step;
                const puffDir = step % 2 === 0 ? 1 : -1;
                spawnDustPuffCluster(
                  renderX + puffDir * 4,
                  renderY + 8,
                  4,
                  puffDir * 10,
                  puffDir * 36,
                  -16,
                  4,
                  2.4,
                  4.2,
                  0.52,
                );
              }
            }
          }
          if (agent.phaseTime >= agent.phaseDuration) {
            agent.pos.x += agent.facing * 76 * MOTION_SCALE;
            agent.scale = 1;
            agent.trailTimer = 0;
            agent.crack = null;
            agent.phase = 'run';
            agent.phaseTime = 0;
          }
        } else if (agent.phase === 'run') {
          agent.nextShrugIn -= dt;
          drawAgent = true;
          agent.scale = 1;

          if (agent.nextShrugIn <= 0) {
            agent.phase = 'shrug';
            agent.phaseTime = 0;
            agent.phaseDuration = rand(2.6, 3.8);
            agent.shrugTiltDir = Math.random() < 0.5 ? -1 : 1;
            agent.nextShrugIn = rand(15, 25);
            agent.vel.x *= 0.2;
            agent.vel.y *= 0.2;
          } else {
            const dx = agent.target.x - agent.pos.x;
            const dy = agent.target.y - agent.pos.y;
            const dist = Math.hypot(dx, dy);

            const moveSpeed = 108;
            if (dist < 18) {
              // Always pick a long cross-screen destination before changing direction
              agent.target = pickLongWaypoint(width, height, agent.pos, 0.55);
            } else {
              const desiredVx = (dx / dist) * moveSpeed;
              const desiredVy = (dy / dist) * moveSpeed;
              const steer = 1 - Math.exp(-dt * 4.2);
              agent.vel.x += (desiredVx - agent.vel.x) * steer;
              agent.vel.y += (desiredVy - agent.vel.y) * steer;
              agent.pos.x += agent.vel.x * dt;
              agent.pos.y += agent.vel.y * dt;
            }
          }

          const speedMag = Math.hypot(agent.vel.x, agent.vel.y);
          const speedNorm = clamp(speedMag / 108, 0, 1);
          agent.walkAmt += (speedNorm * 0.85 - agent.walkAmt) * (1 - Math.exp(-dt * 8));
          agent.walkPhase += dt * (2.8 + speedNorm * 8.2);
          if (Math.abs(agent.vel.x) > 8) {
            agent.facing = agent.vel.x >= 0 ? 1 : -1;
          }
          const hop = Math.abs(Math.sin(agent.walkPhase)) * agent.walkAmt * 1.6;
          renderY = agent.pos.y - hop;
          rotation = clamp(agent.vel.x / 108, -1, 1) * 0.06;
          squashX = 1 + (hop / 1.6 - 0.5) * 0.03;
          squashY = 1 - (hop / 1.6 - 0.5) * 0.03;
          agent.antennaLag += (clamp(-agent.vel.x * 0.03, -6, 6) - agent.antennaLag) * (1 - Math.exp(-dt * 10));

          agent.trailTimer += dt;
          if (agent.trailTimer > 0.16 && speedMag > 38) {
            agent.trailTimer = 0;
            trail.push({
              x: agent.pos.x + rand(-2, 2),
              y: agent.pos.y + 44 * MOTION_SCALE + rand(-1, 1),
              life: 0,
              maxLife: rand(0.28, 0.44),
              r: rand(0.6, 1.2),
            });
          }
        } else if (agent.phase === 'shrug') {
          drawAgent = true;
          agent.scale = 1;
          agent.vel.x *= Math.exp(-dt * 10);
          agent.vel.y *= Math.exp(-dt * 10);
          agent.walkAmt *= Math.exp(-dt * 10);

          const u = clamp(agent.phaseTime / agent.phaseDuration, 0, 1);
          let rawShrug = 0;
          if (u >= 0.16 && u < 0.34) {
            const p = (u - 0.16) / 0.18;
            rawShrug = 1 - Math.pow(1 - p, 2);
          } else if (u >= 0.34 && u < 0.66) {
            rawShrug = 1 + Math.sin(((u - 0.34) / 0.32) * Math.PI) * 0.06;
          } else if (u >= 0.66 && u < 0.82) {
            const p = (u - 0.66) / 0.16;
            rawShrug = 1 - (p * p * (3 - 2 * p));
          }
          shrugAmt = clamp(rawShrug, 0, 1.06);
          rotation = agent.shrugTiltDir * 0.085 * clamp(shrugAmt, 0, 1);
          renderY = agent.pos.y - clamp(shrugAmt, 0, 1) * 0.8;
          agent.antennaLag += (agent.shrugTiltDir * 4 * clamp(shrugAmt, 0, 1) - agent.antennaLag) * (1 - Math.exp(-dt * 10));

          if (agent.phaseTime >= agent.phaseDuration) {
            agent.phase = 'run';
            agent.phaseTime = 0;
            agent.target = pickLongWaypoint(width, height, agent.pos, 0.55);
          }
        } else if (agent.phase === 'shake') {
          drawAgent = true;
          agent.walkAmt *= Math.exp(-dt * 10);
          const progress = clamp(agent.phaseTime / agent.phaseDuration, 0, 1);
          agent.scale = 1 + progress * 0.18;
          shakeIntensity = progress;
          const amp = 0.7 + progress * progress * 3.8;
          renderX = agent.pos.x + (Math.random() * 2 - 1) * amp;
          renderY = agent.pos.y + (Math.random() * 2 - 1) * amp * 0.72;
          rotation = (Math.random() * 2 - 1) * (0.05 + progress * 0.16);
          agent.antennaLag *= Math.exp(-dt * 10);

          agent.shakeSparkTimer += dt;
          const interval = 0.14 - progress * 0.105;
          if (agent.shakeSparkTimer >= interval) {
            agent.shakeSparkTimer = 0;
            const sx = renderX + rand(-10, 10);
            const sy = renderY + rand(-12, 14);
            const angle = rand(-Math.PI, Math.PI);
            const speed = rand(40, 115) * (0.7 + progress * 0.7);
            sparks.push({
              x: sx,
              y: sy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 25,
              life: 0,
              maxLife: rand(0.25, 0.5),
              size: rand(0.9, 1.8),
              color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
              history: [{ x: sx, y: sy }],
              gravity: 150,
              drag: 0.94,
              twinkleSeed: Math.random() * 100,
              kind: 'spark',
            });
          }

          if (agent.phaseTime >= agent.phaseDuration) {
            if (agent.isExplosionLeader) {
              const cx = agent.explosionCenter?.x ?? agent.pos.x;
              const cy = agent.explosionCenter?.y ?? agent.pos.y;
              triggerCollisionExplosion(cx, cy);
            }
            agent.phase = 'explode';
            agent.phaseTime = 0;
            agent.phaseDuration = 2.1;
          }
        } else if (agent.phase === 'explode') {
          if (agent.phaseTime >= agent.phaseDuration && sparks.length === 0 && shards.length === 0) {
            agent.phase = 'pause';
            agent.phaseTime = 0;
            // Respawn 10 to 20 seconds apart at random intervals
            if (!respawnPairAssigned) {
              respawnPairAssigned = true;
              nextLeaderDelay = rand(1.5, 4.5);
              nextSecondDelay = nextLeaderDelay + rand(10, 20);
            }
            agent.phaseDuration = agent.isExplosionLeader ? nextLeaderDelay : nextSecondDelay;
          }
        }

        if (drawAgent && agent.scale > 0.01) {
          renders.push({
            agent,
            renderX,
            renderY,
            rotation,
            squashX,
            squashY,
            shakeIntensity,
            agentAlpha,
            tripFactor,
            brushAmt,
            brushTime,
            proneAmt,
            shrugAmt,
            squeezeAmt,
            clipBehindCrack,
            emergingCrack,
          });
        }
      }

      // Trigger delayed secondary firework crackle bursts
      for (let i = subBursts.length - 1; i >= 0; i--) {
        const sb = subBursts[i];
        if (!sb.triggered && elapsed >= sb.delay) {
          sb.triggered = true;
          spawnMiniBurst(sb.x, sb.y, 18, 70, 175);
          rings.push({
            x: sb.x,
            y: sb.y,
            radius: 4,
            maxRadius: 36,
            life: 0,
            maxLife: 0.35,
          });
          subBursts.splice(i, 1);
        }
      }

      // Draw motion trail & dust dots
      for (let i = trail.length - 1; i >= 0; i--) {
        const td = trail[i];
        td.life += dt;
        if (td.life >= td.maxLife) {
          trail.splice(i, 1);
          continue;
        }
        const alpha = (1 - td.life / td.maxLife) * 0.55;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(1, 56, 63, 0.5)';
        ctx.shadowBlur = 3;
        ctx.beginPath();
        ctx.arc(td.x, td.y, td.r * (1 - td.life / td.maxLife), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.life += dt;
        if (ring.life >= ring.maxLife) {
          rings.splice(i, 1);
          continue;
        }
        const t = ring.life / ring.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        const r = ring.radius + (ring.maxRadius - ring.radius) * ease;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.8 * (1 - t * 0.7);
        ctx.shadowColor = 'rgba(1, 56, 63, 0.45)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw tumbling concrete wall chunks falling out of the crack
      for (let i = concreteChunks.length - 1; i >= 0; i--) {
        const ch = concreteChunks[i];
        ch.life += dt;
        if (ch.life >= ch.maxLife) {
          concreteChunks.splice(i, 1);
          continue;
        }
        ch.x += ch.vx * dt;
        ch.y += ch.vy * dt;
        ch.vy += ch.gravity * dt;
        ch.vx *= Math.pow(0.985, dt * 60);
        ch.angle += ch.vAngle * dt;
        const norm = ch.life / ch.maxLife;
        const alpha = norm < 0.72 ? 1 : 1 - (norm - 0.72) / 0.28;

        ctx.save();
        ctx.translate(ch.x, ch.y);
        ctx.rotate(ch.angle);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = ch.fill;
        ctx.strokeStyle = '#06343C';
        ctx.lineWidth = 1.1;
        ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(1, 56, 63, 0.35)';
        ctx.shadowBlur = 3;
        ctx.beginPath();
        ctx.moveTo(ch.verts[0].x, ch.verts[0].y);
        for (let v = 1; v < ch.verts.length; v++) {
          ctx.lineTo(ch.verts[v].x, ch.verts[v].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Draw soft dust puffs (cracking, faceplant, chest-brushing)
      for (let i = dustPuffs.length - 1; i >= 0; i--) {
        const dp = dustPuffs[i];
        dp.life += dt;
        if (dp.life >= dp.maxLife) {
          dustPuffs.splice(i, 1);
          continue;
        }
        const t = dp.life / dp.maxLife;
        dp.x += dp.vx * dt;
        dp.y += dp.vy * dt;
        dp.vx *= Math.pow(0.92, dt * 60);
        dp.vy *= Math.pow(0.93, dt * 60);
        const radius = dp.r + dp.grow * t * 0.7;
        const alpha = dp.alpha * Math.sin(clamp(t * 1.15, 0, 1) * Math.PI * 0.5) * (1 - Math.pow(t, 1.3));
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(1, 56, 63, 0.28)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw wall crack dark voids & hairline branches behind robots
      for (const c of cracks) {
        const { alpha, splitFrac, openWidth } = getCrackState(c);
        if (alpha > 0.01) drawCrackBackdrop(ctx, c, boil, alpha, splitFrac, openWidth);
      }

      // Track which cracks have a robot actively squeezing through (layered front/back)
      const activeCrackRenders = new Set<CrackPortal>();
      for (const r of renders) {
        if (r.emergingCrack && r.clipBehindCrack) activeCrackRenders.add(r.emergingCrack);
      }

      // Draw crack edges for cracks with no robot emerging (including prying hands!)
      for (const c of cracks) {
        if (activeCrackRenders.has(c)) continue;
        const { alpha, splitFrac, openWidth, handGripAmt } = getCrackState(c);
        if (alpha > 0.01) drawCrackEdges(ctx, c, boil, alpha, splitFrac, openWidth, handGripAmt);
      }

      // Draw active robots (scaled to 0.25x)
      for (const r of renders) {
        const variant = ROBOT_VARIANTS[r.agent.variantIndex];
        const finalScale = r.agent.scale * BASE_SCALE;

        // While squeezing through the crack, draw the far edge behind and clip the trailing back wall edge
        if (r.emergingCrack && r.clipBehindCrack) {
          const { alpha, splitFrac, openWidth } = getCrackState(r.emergingCrack);
          if (alpha > 0.01) {
            drawCrackEdges(ctx, r.emergingCrack, boil, alpha, splitFrac, openWidth, 0, r.emergingCrack.exitDir);
          }
        }

        ctx.save();
        if (r.emergingCrack && r.clipBehindCrack) {
          const c = r.emergingCrack;
          const { openWidth } = getCrackState(c);
          const halfW = openWidth * 0.44 * BASE_SCALE;
          ctx.beginPath();
          if (c.exitDir === 1) {
            ctx.rect(c.x - halfW, 0, width - (c.x - halfW), height);
          } else {
            ctx.rect(0, 0, c.x + halfW, height);
          }
          ctx.clip();
        }

        ctx.globalAlpha = r.agentAlpha;
        ctx.translate(r.renderX, r.renderY);

        if (r.shakeIntensity > 0.15) {
          const glowR = 20 + r.shakeIntensity * 16;
          const grad = ctx.createRadialGradient(0, 6, 2, 0, 6, glowR);
          grad.addColorStop(0, `rgba(255, 255, 255, ${0.35 * r.shakeIntensity})`);
          grad.addColorStop(0.55, `rgba(194, 250, 244, ${0.16 * r.shakeIntensity})`);
          grad.addColorStop(1, 'rgba(194, 250, 244, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 6, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.rotate(r.rotation);
        ctx.scale(finalScale * r.squashX, finalScale * r.squashY);
        ctx.shadowColor = 'rgba(1, 56, 63, 0.72)';
        ctx.shadowBlur = 4 + r.shakeIntensity * 5;
        ctx.shadowOffsetY = 1.2;

        drawRobot(
          ctx,
          variant,
          boil,
          r.agent.antennaLag,
          r.shakeIntensity,
          elapsed,
          r.agent.walkPhase,
          r.agent.walkAmt,
          r.agent.facing,
          r.tripFactor,
          r.brushAmt,
          r.brushTime,
          r.proneAmt,
          r.shrugAmt,
          r.squeezeAmt,
        );
        ctx.restore();

        // Draw foreground jagged lip on top while squeezing through
        if (r.emergingCrack && r.clipBehindCrack) {
          const { alpha, splitFrac, openWidth, handGripAmt } = getCrackState(r.emergingCrack);
          if (alpha > 0.01) {
            drawCrackEdges(
              ctx,
              r.emergingCrack,
              boil,
              alpha,
              splitFrac,
              openWidth,
              handGripAmt,
              (-r.emergingCrack.exitDir) as -1 | 1,
            );
          }
        }
      }

      // Draw shattering white line shards
      for (let i = shards.length - 1; i >= 0; i--) {
        const sh = shards[i];
        sh.life += dt;
        if (sh.life >= sh.maxLife) {
          shards.splice(i, 1);
          continue;
        }
        const dragPow = Math.pow(0.955, dt * 60);
        sh.vx *= dragPow;
        sh.vy *= dragPow;
        sh.vy += 175 * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.angle += sh.vAngle * dt;

        const alpha = 1 - Math.pow(sh.life / sh.maxLife, 1.5);
        const half = sh.length * (1 - (sh.life / sh.maxLife) * 0.45) * 0.5;
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.angle);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = sh.lineWidth;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(1, 56, 63, 0.55)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.lineTo(half, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Draw firework sparks & trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }

        const dragPow = Math.pow(sp.drag, dt * 60);
        sp.vx *= dragPow;
        sp.vy *= dragPow;
        sp.vy += sp.gravity * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        sp.history.push({ x: sp.x, y: sp.y });
        if (sp.history.length > 9) sp.history.shift();

        const norm = sp.life / sp.maxLife;
        const twinkle =
          norm > 0.45 ? 0.55 + 0.45 * Math.sin(elapsed * 32 + sp.twinkleSeed) : 1;
        const alpha = Math.pow(1 - norm, 1.45) * twinkle;

        if (sp.history.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(0.7, sp.size * (1 - norm * 0.65));
          ctx.globalAlpha = alpha * 0.65;
          ctx.shadowColor = 'rgba(1, 56, 63, 0.45)';
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.moveTo(sp.history[0].x, sp.history[0].y);
          for (let h = 1; h < sp.history.length; h++) {
            ctx.lineTo(sp.history[h].x, sp.history[h].y);
          }
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = sp.kind === 'glow' ? 9 : 5;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(0.5, sp.size * (1 - norm * 0.55)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full select-none"
    />
  );
}
