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

interface DoorPortal {
  x: number;
  y: number;
  age: number;
  lifetime: number;
  sparkleSpawned: boolean;
  hingeSide: -1 | 1;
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
  door: DoorPortal | null;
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

const DOOR_HALF_W = 46;
const DOOR_TOP_Y = -74;
const DOOR_BOT_Y = 98;
const DOOR_LIFETIME = 3.65;
const DOOR_OPEN_START = 0.08;
const DOOR_OPEN_END = 0.30;
const ROBOT_EMERGE_START = 0.18;
const ROBOT_EMERGE_END = 2.78;
const DOOR_FADE_START = 1.85;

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

  const panicWave = Math.max(shakeIntensity, tripFactor * 0.75) * Math.sin(time * 42);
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

    if (brushAmt > 0.02) {
      const isLeftTurn = brushTime < 0.5;
      const localU = isLeftTurn ? brushTime / 0.5 : (brushTime - 0.5) / 0.5;
      const active = (side === -1 && isLeftTurn) || (side === 1 && !isLeftTurn);
      if (active) {
        const sweep = Math.sin(localU * Math.PI * 2);
        const targetElbowX = side * (torsoHalfW + 8);
        const targetElbowY = sy + 12 + sweep * 2;
        const targetHandX = -side * 4 + sweep * 12;
        const targetHandY = torsoTopY + 15 + Math.abs(sweep) * 5;
        elbowX = elbowX + (targetElbowX - elbowX) * brushAmt;
        elbowY = elbowY + (targetElbowY - elbowY) * brushAmt;
        handX = handX + (targetHandX - handX) * brushAmt;
        handY = handY + (targetHandY - handY) * brushAmt;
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

  // Eyes (normal scribbled dots, or dizzy X X eyes when faceplanted)
  if (proneAmt > 0.45) {
    ctx.save();
    ctx.lineWidth = 3.8;
    for (const eye of [variant.leftEye, variant.rightEye]) {
      const r = 4.2;
      drawSketchLine(ctx, eye.x - r, eye.y - r, eye.x + r, eye.y + r, boil, 70.1);
      drawSketchLine(ctx, eye.x + r, eye.y - r, eye.x - r, eye.y + r, boil, 70.7);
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
    ctx.ellipse(0, (variant.mouthL.y + variant.mouthR.y) * 0.5, 5.2, 4.2, 0, 0, Math.PI * 2);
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

function drawDoorsBackground(
  ctx: CanvasRenderingContext2D,
  door: DoorPortal,
  boil: number,
  alpha: number,
  openProgress: number,
) {
  ctx.save();
  ctx.translate(door.x, door.y);
  ctx.scale(BASE_SCALE, BASE_SCALE);
  ctx.globalAlpha = alpha;

  const openClamped = clamp(openProgress, 0, 1);

  const interiorAlpha = (0.4 + openClamped * 0.24) * alpha;
  const grad = ctx.createLinearGradient(0, DOOR_TOP_Y, 0, DOOR_BOT_Y);
  grad.addColorStop(0, `rgba(1, 56, 63, ${interiorAlpha})`);
  grad.addColorStop(0.55, `rgba(4, 92, 102, ${interiorAlpha * 0.88})`);
  grad.addColorStop(1, `rgba(1, 56, 63, ${interiorAlpha * 0.72})`);
  ctx.fillStyle = grad;
  ctx.fillRect(-DOOR_HALF_W, DOOR_TOP_Y, DOOR_HALF_W * 2, DOOR_BOT_Y - DOOR_TOP_Y);

  if (openClamped > 0.04) {
    const spillGrad = ctx.createRadialGradient(
      0,
      (DOOR_TOP_Y + DOOR_BOT_Y) * 0.44,
      8,
      0,
      (DOOR_TOP_Y + DOOR_BOT_Y) * 0.44,
      78,
    );
    spillGrad.addColorStop(0, `rgba(255, 255, 255, ${0.3 * openClamped})`);
    spillGrad.addColorStop(0.55, `rgba(194, 250, 244, ${0.14 * openClamped})`);
    spillGrad.addColorStop(1, 'rgba(194, 250, 244, 0)');
    ctx.fillStyle = spillGrad;
    ctx.fillRect(-DOOR_HALF_W, DOOR_TOP_Y, DOOR_HALF_W * 2, DOOR_BOT_Y - DOOR_TOP_Y);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(1, 56, 63, 0.58)';
  ctx.shadowBlur = 4;

  // Raised doorstep threshold bar
  ctx.lineWidth = 5.4;
  drawSketchLine(ctx, -DOOR_HALF_W - 10, DOOR_BOT_Y, DOOR_HALF_W + 10, DOOR_BOT_Y, boil, 41.2);
  ctx.lineWidth = 3.2;
  drawSketchLine(ctx, -DOOR_HALF_W - 7, DOOR_BOT_Y + 6, DOOR_HALF_W + 7, DOOR_BOT_Y + 5.5, boil, 41.8);

  // Square door frame
  ctx.lineWidth = 5.0;
  drawSketchLine(ctx, -DOOR_HALF_W - 4, DOOR_TOP_Y, DOOR_HALF_W + 4, DOOR_TOP_Y - 0.5, boil, 42.1);
  drawSketchLine(ctx, -DOOR_HALF_W, DOOR_TOP_Y - 4, -DOOR_HALF_W - 0.5, DOOR_BOT_Y + 2, boil, 43.3);
  drawSketchLine(ctx, DOOR_HALF_W, DOOR_TOP_Y - 4, DOOR_HALF_W + 0.5, DOOR_BOT_Y + 2, boil, 44.5);

  ctx.save();
  ctx.lineWidth = 3.0;
  ctx.globalAlpha *= 0.72;
  const trim = 8;
  drawSketchLine(ctx, -DOOR_HALF_W - trim - 2, DOOR_TOP_Y - trim, DOOR_HALF_W + trim + 2, DOOR_TOP_Y - trim - 0.5, boil, 45.1);
  drawSketchLine(ctx, -DOOR_HALF_W - trim, DOOR_TOP_Y - trim - 2, -DOOR_HALF_W - trim - 0.5, DOOR_BOT_Y + 1, boil, 45.7);
  drawSketchLine(ctx, DOOR_HALF_W + trim, DOOR_TOP_Y - trim - 2, DOOR_HALF_W + trim + 0.5, DOOR_BOT_Y + 1, boil, 46.3);
  ctx.restore();

  // Two square hinges
  const hx = door.hingeSide * DOOR_HALF_W;
  ctx.fillStyle = '#FFFFFF';
  for (const hy of [-26, 48]) {
    ctx.beginPath();
    ctx.roundRect(hx - 4.5, hy - 9, 9, 18, 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDoorsPanels(
  ctx: CanvasRenderingContext2D,
  door: DoorPortal,
  boil: number,
  alpha: number,
  openProgress: number,
) {
  ctx.save();
  ctx.translate(door.x, door.y);
  ctx.scale(BASE_SCALE, BASE_SCALE);
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(1, 56, 63, 0.62)';
  ctx.shadowBlur = 4;

  const side = door.hingeSide;
  const fullWidth = DOOR_HALF_W * 2;
  const maxSwingAngle = 2.08;
  const angle = Math.max(0, openProgress) * maxSwingAngle;
  const inwardDir = -side;
  const edgeOffsetX = Math.cos(angle) * fullWidth;
  const edgeDepth = Math.sin(angle);

  const hingeX = side * DOOR_HALF_W;
  const edgeX = hingeX + inwardDir * edgeOffsetX;
  const perspShift = edgeDepth * 14;
  const edgeTopY = DOOR_TOP_Y - perspShift;
  const edgeBotY = DOOR_BOT_Y + perspShift * 0.72;

  const lerpDoor = (t: number) => ({
    x: hingeX + (edgeX - hingeX) * t,
    tY: DOOR_TOP_Y + (edgeTopY - DOOR_TOP_Y) * t,
    bY: DOOR_BOT_Y + (edgeBotY - DOOR_BOT_Y) * t,
  });

  ctx.save();
  ctx.fillStyle = `rgba(3, 86, 96, ${0.76 * (1 - clamp(openProgress, 0, 1) * 0.22)})`;
  ctx.beginPath();
  ctx.moveTo(hingeX, DOOR_BOT_Y);
  ctx.lineTo(hingeX, DOOR_TOP_Y);
  ctx.lineTo(edgeX, edgeTopY);
  ctx.lineTo(edgeX, edgeBotY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 4.8;
  drawSketchLine(ctx, hingeX, DOOR_TOP_Y, edgeX, edgeTopY, boil, 51.1);
  drawSketchLine(ctx, edgeX, edgeTopY, edgeX, edgeBotY, boil, 52.2);
  drawSketchLine(ctx, edgeX, edgeBotY, hingeX, DOOR_BOT_Y, boil, 53.3);
  drawSketchLine(ctx, hingeX, DOOR_BOT_Y, hingeX, DOOR_TOP_Y, boil, 54.4);

  if (Math.abs(edgeX - hingeX) > 12) {
    const pA = lerpDoor(0.2);
    const pB = lerpDoor(0.8);
    ctx.save();
    ctx.lineWidth = 3.2;
    ctx.globalAlpha *= 0.85;

    const upTopA = pA.tY + 18;
    const upTopB = pB.tY + 18;
    const upBotA = pA.tY + 70;
    const upBotB = pB.tY + 70;
    drawSketchLine(ctx, pA.x, upTopA, pB.x, upTopB, boil, 55.0);
    drawSketchLine(ctx, pB.x, upTopB, pB.x, upBotB, boil, 55.4);
    drawSketchLine(ctx, pB.x, upBotB, pA.x, upBotA, boil, 55.8);
    drawSketchLine(ctx, pA.x, upBotA, pA.x, upTopA, boil, 56.2);

    const midX = (pA.x + pB.x) * 0.5;
    drawSketchLine(ctx, midX, (upTopA + upTopB) * 0.5, midX, (upBotA + upBotB) * 0.5, boil, 56.6);
    drawSketchLine(ctx, pA.x, (upTopA + upBotA) * 0.5, pB.x, (upTopB + upBotB) * 0.5, boil, 56.9);

    const lowTopA = pA.tY + 90;
    const lowTopB = pB.tY + 90;
    const lowBotA = pA.bY - 20;
    const lowBotB = pB.bY - 20;
    drawSketchLine(ctx, pA.x, lowTopA, pB.x, lowTopB, boil, 57.3);
    drawSketchLine(ctx, pB.x, lowTopB, pB.x, lowBotB, boil, 57.7);
    drawSketchLine(ctx, pB.x, lowBotB, pA.x, lowBotA, boil, 58.1);
    drawSketchLine(ctx, pA.x, lowBotA, pA.x, lowTopA, boil, 58.5);
    ctx.restore();
  }

  const knob = lerpDoor(0.84);
  const knobY = knob.tY + (knob.bY - knob.tY) * 0.55;
  const knobScaleX = Math.max(0.45, Math.abs(Math.cos(angle * 0.6)));
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(1, 56, 63, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(knob.x, knobY, 6.8 * knobScaleX, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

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
    let doors: DoorPortal[] = [];

    const pickDoorHinge = (spawnX: number): -1 | 1 => {
      if (spawnX < width * 0.28) return -1;
      if (spawnX > width * 0.72) return 1;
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
      door: null,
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
      const hingeSide = pickDoorHinge(spawnPos.x);
      const door: DoorPortal = {
        x: spawnPos.x,
        y: spawnPos.y,
        age: 0,
        lifetime: DOOR_LIFETIME,
        sparkleSpawned: false,
        hingeSide,
      };
      doors.push(door);

      agent.phase = 'spawn';
      agent.phaseTime = 0;
      agent.phaseDuration = ROBOT_EMERGE_END;
      agent.variantIndex = nextVariant;
      agent.pos = spawnPos;
      agent.target = pickLongWaypoint(width, height, spawnPos);
      agent.vel = { x: 0, y: 0 };
      agent.facing = -hingeSide;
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
      agent.door = door;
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

    const isCollidable = (a: Agent) =>
      a.phase === 'run' || a.phase === 'shrug' || (a.phase === 'spawn' && a.phaseTime >= 2.06);

    const getDoorState = (d: DoorPortal) => {
      const fadeIn = clamp(d.age / 0.28, 0, 1);
      const fadeOut =
        d.age <= DOOR_FADE_START
          ? 1
          : 1 - clamp((d.age - DOOR_FADE_START) / (d.lifetime - DOOR_FADE_START), 0, 1);
      const alpha = fadeIn * Math.pow(fadeOut, 1.35);
      const rawOpen = clamp((d.age - DOOR_OPEN_START) / (DOOR_OPEN_END - DOOR_OPEN_START), 0, 1);
      const c1 = 1.5;
      const c3 = c1 + 1;
      const openProgress = clamp(
        1 + c3 * Math.pow(rawOpen - 1, 3) + c1 * Math.pow(rawOpen - 1, 2),
        0,
        1.12,
      );
      return { alpha, openProgress };
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const boil = Math.floor(elapsed * 8.5);
      ctx.clearRect(0, 0, width, height);

      // Update doorway portals
      for (let i = doors.length - 1; i >= 0; i--) {
        const d = doors[i];
        d.age += dt;
        if (!d.sparkleSpawned && d.age >= DOOR_OPEN_START) {
          d.sparkleSpawned = true;
          for (let s = 0; s < 8; s++) {
            const sy = d.y + rand(-14, 19);
            sparks.push({
              x: d.x + rand(-2, 2),
              y: sy,
              vx: rand(-35, 35),
              vy: rand(-30, 8),
              life: 0,
              maxLife: rand(0.4, 0.78),
              size: rand(0.8, 1.5),
              color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
              history: [{ x: d.x, y: sy }],
              gravity: 48,
              drag: 0.94,
              twinkleSeed: Math.random() * 100,
              kind: 'glow',
            });
          }
        }
        if (d.age >= d.lifetime) {
          for (const a of agents) {
            if (a.door === d) a.door = null;
          }
          doors.splice(i, 1);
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
            a.door = null;
            b.door = null;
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

      // Render data for each agent so doors can layer correctly behind/in front of their emerging robot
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
        emergingDoor: DoorPortal | null;
      }

      const renders: AgentRender[] = [];
      const emergingDoors = new Set<DoorPortal>();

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
        let emergingDoor: DoorPortal | null = null;

        if (agent.phase === 'waiting' || agent.phase === 'pause') {
          if (agent.phaseTime >= agent.phaseDuration) {
            spawnAgent(agent);
          }
        } else if (agent.phase === 'spawn') {
          const door = agent.door;
          if (agent.phaseTime >= ROBOT_EMERGE_START) {
            drawAgent = true;
            emergingDoor = door;
            if (door) emergingDoors.add(door);
            const t = agent.phaseTime;
            const ms = MOTION_SCALE;

            const tStepEnd = 0.45;
            const tSnagEnd = 0.54;
            const tBalanceEnd = 0.96;
            const tFallEnd = 1.14;
            const tDownEnd = 1.50;
            const tStandEnd = 2.06;
            const tBrushEnd = ROBOT_EMERGE_END;

            if (t < tStepEnd) {
              // 2x fast sprint burst out of the doorway
              const u = clamp((t - ROBOT_EMERGE_START) / (tStepEnd - ROBOT_EMERGE_START), 0, 1);
              const enterEase = clamp(u * 3.4, 0, 1);
              agent.scale = 0.8 + 0.2 * (1 - Math.pow(1 - enterEase, 2));
              agentAlpha = clamp(u * 4.5, 0, 1);
              agent.walkAmt = 1.25;
              agent.walkPhase += dt * 52;
              const hop = Math.abs(Math.sin(agent.walkPhase)) * 5.6 * ms;
              renderX = agent.pos.x + agent.facing * (u * 38 * ms);
              renderY = agent.pos.y - (1 - enterEase) * 3 * ms - hop;
              rotation = agent.facing * 0.27;
              agent.antennaLag = -agent.facing * 14;

              agent.trailTimer += dt;
              if (agent.trailTimer > 0.028) {
                agent.trailTimer = 0;
                trail.push({
                  x: renderX - agent.facing * rand(2, 6),
                  y: agent.pos.y + 44 * ms + rand(-2, 1),
                  life: 0,
                  maxLife: rand(0.24, 0.38),
                  r: rand(0.9, 1.8),
                });
              }
            } else if (t < tSnagEnd) {
              if (!agent.tripSnagSparked) {
                agent.tripSnagSparked = true;
                for (let s = 0; s < 5; s++) {
                  sparks.push({
                    x: agent.pos.x + agent.facing * 34 * ms,
                    y: agent.pos.y + 47 * ms,
                    vx: rand(-35, 35) - agent.facing * 18,
                    vy: rand(-55, -14),
                    life: 0,
                    maxLife: rand(0.25, 0.44),
                    size: rand(0.8, 1.5),
                    color: '#FFFFFF',
                    history: [{ x: agent.pos.x + agent.facing * 34 * ms, y: agent.pos.y + 47 * ms }],
                    gravity: 165,
                    drag: 0.93,
                    twinkleSeed: Math.random() * 100,
                    kind: 'spark',
                  });
                }
              }
              const u = clamp((t - tStepEnd) / (tSnagEnd - tStepEnd), 0, 1);
              agent.scale = 1;
              tripFactor = clamp(u * 1.2, 0, 0.9);
              agent.walkAmt = 0.35 * (1 - u);
              renderX = agent.pos.x + agent.facing * (38 + u * 10) * ms;
              renderY = agent.pos.y + (-Math.sin(u * Math.PI) * 6 + u * 3) * ms;
              rotation = agent.facing * (0.22 + u * 0.34);
              agent.antennaLag = -agent.facing * 12 * u;
            } else if (t < tBalanceEnd) {
              const u = clamp((t - tSnagEnd) / (tBalanceEnd - tSnagEnd), 0, 1);
              const wobble =
                u < 0.35
                  ? 0.48 - Math.sin((u / 0.35) * Math.PI * 0.5) * 0.88
                  : u < 0.72
                    ? -0.4 + Math.sin(((u - 0.35) / 0.37) * Math.PI * 0.5) * 0.98
                    : 0.58 - Math.sin(((u - 0.72) / 0.28) * Math.PI * 0.5) * 0.28;
              const hop = Math.abs(Math.sin(u * Math.PI * 3)) * 5.5 * ms;
              agent.scale = 1;
              tripFactor = 0.82 + 0.18 * Math.sin(u * Math.PI * 4);
              agent.walkAmt = 0.65;
              agent.walkPhase += dt * 18;
              renderX = agent.pos.x + agent.facing * (48 + u * 12 + Math.sin(u * Math.PI * 2.5) * 3) * ms;
              renderY = agent.pos.y + 3 * ms - hop;
              rotation = agent.facing * wobble;
              agent.antennaLag = Math.sin(u * Math.PI * 5) * 11;
            } else if (t < tFallEnd) {
              // Fast head-first cartoon faceplant
              const u = clamp((t - tBalanceEnd) / (tFallEnd - tBalanceEnd), 0, 1);
              const fallEase = Math.pow(u, 1.95);
              agent.scale = 1;
              tripFactor = 1 - fallEase * 0.72;
              proneAmt = clamp((u - 0.25) / 0.75, 0, 1);
              agent.walkAmt = 0;
              renderX = agent.pos.x + agent.facing * (60 + fallEase * 14) * ms;
              renderY = agent.pos.y + (3 + fallEase * 35) * ms;
              rotation = agent.facing * (0.3 + fallEase * (1.72 - 0.3));
              agent.antennaLag = -agent.facing * 13 * (1 - u);
              if (u > 0.85 && !agent.tripImpactSparked) {
                agent.tripImpactSparked = true;
                const faceX = agent.pos.x + agent.facing * 88 * ms;
                for (let s = 0; s < 8; s++) {
                  trail.push({
                    x: faceX + rand(-7, 9),
                    y: agent.pos.y + 45 * ms + rand(-3, 2),
                    life: 0,
                    maxLife: rand(0.36, 0.65),
                    r: rand(1.1, 2.3),
                  });
                }
                for (let s = 0; s < 5; s++) {
                  sparks.push({
                    x: faceX + rand(-2, 2),
                    y: agent.pos.y + 40 * ms,
                    vx: rand(-38, 38),
                    vy: rand(-68, -24),
                    life: 0,
                    maxLife: rand(0.3, 0.56),
                    size: rand(0.9, 1.6),
                    color: '#FFFFFF',
                    history: [{ x: faceX, y: agent.pos.y + 40 * ms }],
                    gravity: 145,
                    drag: 0.93,
                    twinkleSeed: Math.random() * 100,
                    kind: 'spark',
                  });
                }
                rings.push({
                  x: faceX,
                  y: agent.pos.y + 45 * ms,
                  radius: 2,
                  maxRadius: 15,
                  life: 0,
                  maxLife: 0.32,
                });
              }
            } else if (t < tDownEnd) {
              const u = clamp((t - tFallEnd) / (tDownEnd - tFallEnd), 0, 1);
              const flop = Math.exp(-u * 6.5) * Math.sin(u * Math.PI * 3.5);
              agent.scale = 1;
              tripFactor = 0.2 * (1 - u);
              proneAmt = 1 - u * 0.15;
              agent.walkAmt = 0;
              renderX = agent.pos.x + agent.facing * 74 * ms;
              renderY = agent.pos.y + (38 - Math.max(0, flop * 3.2)) * ms;
              squashX = 1 - Math.abs(flop) * 0.12;
              squashY = 1 + Math.abs(flop) * 0.14;
              rotation = agent.facing * (1.72 - u * 0.15);
              agent.antennaLag = Math.sin(elapsed * 28) * 5 * (1 - u);
            } else if (t < tStandEnd) {
              const u = clamp((t - tDownEnd) / (tStandEnd - tDownEnd), 0, 1);
              const riseEase = 1 - Math.pow(1 - u, 2.2);
              agent.scale = 1;
              tripFactor = 0;
              proneAmt = (1 - clamp(u * 1.45, 0, 1)) * 0.85;
              agent.walkAmt = u * 0.18;
              agent.walkPhase += dt * 4;
              renderX = agent.pos.x + agent.facing * 74 * ms;
              renderY = agent.pos.y + 38 * ms * (1 - riseEase);
              rotation = agent.facing * 1.57 * (1 - riseEase);
              agent.antennaLag = Math.sin(u * Math.PI * 2) * 3 * (1 - u);
            } else {
              const u = clamp((t - tStandEnd) / (tBrushEnd - tStandEnd), 0, 1);
              agent.scale = 1;
              agent.walkAmt = 0;
              brushAmt = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.25 + (u > 0.08 && u < 0.92 ? 0.75 : 0);
              brushAmt = clamp(brushAmt, 0, 1);
              brushTime = u;
              renderX = agent.pos.x + agent.facing * 74 * ms;
              renderY = agent.pos.y + Math.sin(u * Math.PI * 4) * 0.5;
              rotation = (u < 0.5 ? 0.06 : -0.06) * brushAmt;
              agent.antennaLag = Math.sin(u * Math.PI * 4) * 2.5 * brushAmt;

              agent.trailTimer += dt;
              if (agent.trailTimer > 0.1 && u > 0.1 && u < 0.9) {
                agent.trailTimer = 0;
                const sideDir = u < 0.5 ? 1 : -1;
                trail.push({
                  x: renderX + rand(-5, 5) + sideDir * 2,
                  y: renderY + rand(3, 11),
                  life: 0,
                  maxLife: rand(0.3, 0.48),
                  r: rand(0.7, 1.4),
                });
              }
            }
          }
          if (agent.phaseTime >= agent.phaseDuration) {
            agent.pos.x += agent.facing * 74 * MOTION_SCALE;
            agent.scale = 1;
            agent.trailTimer = 0;
            agent.door = null;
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
            emergingDoor,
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

      // Door backdrops behind robots
      for (const d of doors) {
        const { alpha, openProgress } = getDoorState(d);
        if (alpha > 0.01) drawDoorsBackground(ctx, d, boil, alpha, openProgress);
      }

      // Door panels that no robot is currently emerging through
      for (const d of doors) {
        if (emergingDoors.has(d)) continue;
        const { alpha, openProgress } = getDoorState(d);
        if (alpha > 0.01) drawDoorsPanels(ctx, d, boil, alpha, openProgress);
      }

      // Draw active robots (scaled to 0.25x)
      for (const r of renders) {
        const variant = ROBOT_VARIANTS[r.agent.variantIndex];
        const finalScale = r.agent.scale * BASE_SCALE;
        ctx.save();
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
        );
        ctx.restore();

        if (r.emergingDoor) {
          const { alpha, openProgress } = getDoorState(r.emergingDoor);
          if (alpha > 0.01) drawDoorsPanels(ctx, r.emergingDoor, boil, alpha, openProgress);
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
