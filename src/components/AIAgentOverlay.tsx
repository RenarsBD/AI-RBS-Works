import { useEffect, useRef } from 'react';

type AgentPhase = 'spawn' | 'run' | 'shake' | 'explode' | 'pause';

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
  // Half-width and half-height in local coords (centered around 0,0)
  hw: number;
  hh: number;
  // Slight organic corner skews matching each robot in the screenshot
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

const ROBOT_VARIANTS: RobotVariant[] = [
  // Variant 0: Inspired by left robot in screenshot (wider head, gently leaning antenna)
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
  // Variant 1: Inspired by middle robot (slightly taller head, prominent top stroke & tall antenna)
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
  // Variant 2: Inspired by right robot (straight slender antenna, slightly higher wider eyes)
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

const BASE_SCALE = 0.5;
const SPARK_COLORS = ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#E6FFFD', '#C2FAF4', '#FFF5D6'];

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// Half-size robot visual bounds (BASE_SCALE = 0.5) plus breathing room around cards/chips
const ROBOT_PAD_X = 24;
const ROBOT_PAD_TOP = 38;
const ROBOT_PAD_BOT = 48;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function getObstacles(width: number, height: number): Rect[] {
  const els = document.querySelectorAll('.app-card, .question-chip');
  const rects: Rect[] = [];
  for (let i = 0; i < els.length; i++) {
    const r = els[i].getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.bottom < -40 || r.top > height + 40 || r.right < -40 || r.left > width + 40) continue;
    rects.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  }
  return rects;
}

function rectOverlapArea(a: Rect, b: Rect): number {
  const ow = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  if (ow <= 0) return 0;
  const oh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  if (oh <= 0) return 0;
  return ow * oh;
}

function boxOverlapScore(box: Rect, obstacles: Rect[]): number {
  let total = 0;
  for (let i = 0; i < obstacles.length; i++) {
    total += rectOverlapArea(box, obstacles[i]);
  }
  return total;
}

function robotBoxAt(x: number, y: number, extra = 0): Rect {
  return {
    left: x - ROBOT_PAD_X - extra,
    top: y - ROBOT_PAD_TOP - extra,
    right: x + ROBOT_PAD_X + extra,
    bottom: y + ROBOT_PAD_BOT + extra,
  };
}

function segmentOverlapScore(a: Point, b: Point, obstacles: Rect[]): number {
  if (obstacles.length === 0) return 0;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(2, Math.ceil(dist / 36));
  let score = 0;
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const px = a.x + (b.x - a.x) * t;
    const py = a.y + (b.y - a.y) * t;
    score += boxOverlapScore(robotBoxAt(px, py, 2), obstacles);
  }
  return score;
}

function sampleOpenCandidate(
  width: number,
  height: number,
  obstacles: Rect[],
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  attempt: number,
): Point {
  // Bias some samples toward left/right viewport gutters & bottom/top open bands
  if (obstacles.length > 0 && attempt % 3 === 1) {
    const band = attempt % 4;
    if (band === 0) return { x: rand(minX, Math.min(maxX, minX + width * 0.14)), y: rand(minY, maxY) };
    if (band === 1) return { x: rand(Math.max(minX, maxX - width * 0.14), maxX), y: rand(minY, maxY) };
    if (band === 2) return { x: rand(minX, maxX), y: rand(minY, Math.min(maxY, minY + height * 0.18)) };
    return { x: rand(minX, maxX), y: rand(Math.max(minY, maxY - height * 0.25), maxY) };
  }
  return { x: rand(minX, maxX), y: rand(minY, maxY) };
}

function pickSafeWaypoint(
  width: number,
  height: number,
  obstacles: Rect[],
  avoid?: Point,
): Point {
  const padX = clamp(width * 0.05, 36, 90);
  const padTop = clamp(height * 0.09, 64, 110);
  const padBottom = clamp(height * 0.1, 68, 108);

  const minX = padX;
  const maxX = Math.max(minX + 40, width - padX);
  const minY = padTop;
  const maxY = Math.max(minY + 40, height - padBottom);
  const minDist = Math.min(width, height) * 0.22;

  let best: Point = { x: rand(minX, maxX), y: rand(minY, maxY) };
  let bestScore = Infinity;

  for (let i = 0; i < 36; i++) {
    const candidate = sampleOpenCandidate(width, height, obstacles, minX, maxX, minY, maxY, i);
    const pointOverlap = boxOverlapScore(robotBoxAt(candidate.x, candidate.y, 4), obstacles);
    const pathOverlap = avoid ? segmentOverlapScore(avoid, candidate, obstacles) : 0;
    const dist = avoid ? Math.hypot(candidate.x - avoid.x, candidate.y - avoid.y) : minDist;
    const distPenalty = dist < minDist ? (minDist - dist) * 18 : 0;
    const score = pointOverlap * 4 + pathOverlap * 0.35 + distPenalty;

    if (score === 0) return candidate;
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

function pickSafeSpawn(
  width: number,
  height: number,
  obstacles: Rect[],
): { x: number; y: number; hingeSide: -1 | 1 } {
  const padX = clamp(width * 0.05, 36, 90);
  const padTop = clamp(height * 0.1, 70, 115);
  const padBottom = clamp(height * 0.11, 74, 112);

  const minX = padX;
  const maxX = Math.max(minX + 40, width - padX);
  const minY = padTop;
  const maxY = Math.max(minY + 40, height - padBottom);

  let best = {
    x: rand(minX, maxX),
    y: rand(minY, maxY),
    hingeSide: (Math.random() < 0.5 ? -1 : 1) as -1 | 1,
  };
  let bestScore = Infinity;

  for (let i = 0; i < 48; i++) {
    const pt = sampleOpenCandidate(width, height, obstacles, minX, maxX, minY, maxY, i);
    const allowHingeLeft = pt.x + 106 < width - 16; // facing right (+1)
    const allowHingeRight = pt.x - 106 > 16; // facing left (-1)
    const hinges: Array<-1 | 1> = [];
    if (allowHingeLeft) hinges.push(-1);
    if (allowHingeRight) hinges.push(1);
    if (hinges.length === 0) hinges.push(pt.x < width * 0.5 ? -1 : 1);

    // Shuffle order if both sides fit on screen
    if (hinges.length === 2 && Math.random() < 0.5) hinges.reverse();

    for (const hingeSide of hinges) {
      const facing = -hingeSide;
      const corridor: Rect = {
        left: Math.min(pt.x - 28, pt.x + facing * 98),
        right: Math.max(pt.x + 28, pt.x + facing * 98),
        top: pt.y - 40,
        bottom: pt.y + 50,
      };
      const score = boxOverlapScore(corridor, obstacles);
      if (score === 0) return { x: pt.x, y: pt.y, hingeSide };
      if (score < bestScore) {
        bestScore = score;
        best = { x: pt.x, y: pt.y, hingeSide };
      }
    }
  }
  return best;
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

  // Hand-drawn scribble ring highlight matching screenshot antenna balls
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
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 3.2;

  const neckTopY = Math.max(variant.bottomLeft.y, variant.bottomRight.y);
  const torsoTopY = neckTopY + 7;
  const torsoBotY = torsoTopY + 34;
  const torsoHalfW = 19;
  const hipY = torsoBotY;
  const shoulderY = torsoTopY + 6;

  // Walking swing driven by actual travel phase
  const stride = Math.sin(walkPhase) * walkAmt;
  const liftL = Math.max(0, Math.cos(walkPhase)) * walkAmt;
  const liftR = Math.max(0, -Math.cos(walkPhase)) * walkAmt;

  // Panic flail when shaking before explosion OR windmilling arms when tripping
  const panicWave = Math.max(shakeIntensity, tripFactor * 0.75) * Math.sin(time * 42);
  const panicArmRaise = shakeIntensity * 22;

  // --- Back/side legs & feet ---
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

    // Classic cartoon faceplant: feet kick upward toward the sky (-facing * X in rotated local space)
    if (proneAmt > 0.05) {
      const kickUp = -facing; // local -facing*X maps to world UP when rotated +facing*90deg
      const stagger = Math.sign(hipX) > 0 ? 1 : 0.65;
      kneeX = kneeX + (hipX + kickUp * 5 * stagger - kneeX) * proneAmt;
      kneeY = kneeY + (hipY + 14 - kneeY) * proneAmt;
      footX = footX + (hipX + kickUp * 22 * stagger - footX) * proneAmt;
      footY = footY + (hipY + 18 - footY) * proneAmt;
    }

    // Upper & lower leg
    drawSketchLine(ctx, hipX, hipY, kneeX, kneeY, boil, seed);
    drawSketchLine(ctx, kneeX, kneeY, footX, footY, boil, seed + 0.7);
    // Cute sketchy foot pointing in direction of walk
    const toeDir = walkAmt > 0.12 ? facing : Math.sign(hipX);
    drawSketchLine(ctx, footX - toeDir * 2, footY, footX + toeDir * 10, footY + 0.5, boil, seed + 1.3);
  };

  drawLeg(-9, -stride, liftR, 21.1);
  drawLeg(9, stride, liftL, 24.4);

  // --- Arms & hands (swing opposite to legs; flail when shaking/tripping; brush chest when brushing off) ---
  const drawArm = (
    side: -1 | 1,
    swing: number,
    seed: number,
  ) => {
    const sx = side * torsoHalfW;
    const sy = shoulderY;

    // Normal / walk / trip / shake target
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

    // Brushing-off override: left arm brushes first, then right arm sweeps across the chest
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

    // Flat-on-stomach override: arms splayed out flat beneath/beside the torso to brace on the floor & push back up
    if (proneAmt > 0.02) {
      // Because the robot is rotated +/-90deg, local +facing*X points UP and local -facing*X points DOWN toward the floor!
      const floorDir = facing; // rotated by +facing*90deg: local +X maps to world +Y (toward floor)!
      const targetElbowX = floorDir * (torsoHalfW + 10);
      const targetElbowY = sy - 10 + (side === 1 ? 8 : -2);
      const targetHandX = floorDir * (torsoHalfW + 18);
      const targetHandY = sy - 18 + (side === 1 ? 8 : -2);
      elbowX = elbowX + (targetElbowX - elbowX) * proneAmt;
      elbowY = elbowY + (targetElbowY - elbowY) * proneAmt;
      handX = handX + (targetHandX - handX) * proneAmt;
      handY = handY + (targetHandY - handY) * proneAmt;
    }

    // Upper arm + forearm
    drawSketchLine(ctx, sx, sy, elbowX, elbowY, boil, seed);
    drawSketchLine(ctx, elbowX, elbowY, handX, handY, boil, seed + 0.8);

    // Small hand (tiny sketchy circle / C-claw matching hand-drawn vibe)
    ctx.beginPath();
    ctx.arc(handX, handY + (shakeIntensity > 0.2 ? -1 : 1), 3.6, 0, Math.PI * 2);
    ctx.stroke();
  };

  drawArm(-1, stride, 30.2);
  drawArm(1, -stride, 33.8);

  // --- Neck (two short sketchy connector lines) ---
  drawSketchLine(ctx, -6, neckTopY - 0.5, -5.5, torsoTopY + 1, boil, 16.2);
  drawSketchLine(ctx, 6, neckTopY - 0.5, 5.5, torsoTopY + 1, boil, 17.4);

  // --- Torso box with hand-drawn overshoot ---
  drawSketchLine(ctx, -torsoHalfW - 1.5, torsoTopY, torsoHalfW + 1.5, torsoTopY - 0.5, boil, 18.1);
  drawSketchLine(ctx, torsoHalfW, torsoTopY - 1, torsoHalfW - 0.5, torsoBotY + 1, boil, 18.7);
  drawSketchLine(ctx, torsoHalfW + 0.5, torsoBotY, -torsoHalfW - 0.5, torsoBotY + 0.5, boil, 19.3);
  drawSketchLine(ctx, -torsoHalfW, torsoBotY + 1, -torsoHalfW + 0.5, torsoTopY - 1, boil, 19.9);

  // Minimal sketchy chest panel (keeps the white-line robot charming & readable at half size)
  drawSketchLine(ctx, -8, torsoTopY + 11, 8, torsoTopY + 10.5, boil, 20.3);
  drawSketchLine(ctx, 8, torsoTopY + 10.5, 7.5, torsoTopY + 23, boil, 20.7);
  drawSketchLine(ctx, 7.5, torsoTopY + 23, -7.5, torsoTopY + 23.5, boil, 21.1);
  drawSketchLine(ctx, -7.5, torsoTopY + 23.5, -8, torsoTopY + 11, boil, 21.5);

  // Tiny blinking/pulsing core dot inside chest panel
  const corePulse = 2.2 + shakeIntensity * (1.4 + Math.sin(time * 40) * 0.6);
  ctx.beginPath();
  ctx.arc(0, torsoTopY + 17, corePulse, 0, Math.PI * 2);
  ctx.fill();

  // --- Head box (unchanged silhouette from screenshot) ---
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

  // Subtle double-pass sketch on top edge
  ctx.save();
  ctx.lineWidth = 1.8;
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

  // Semicircular dome on top of head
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

  // Antenna stem reacting to velocity lag and panic shake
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

  // Antenna ball at tip
  const ballScale = 1 + shakeIntensity * (0.3 + Math.sin(time * 36) * 0.14);
  drawScribbleBall(ctx, axTip, ayTip - variant.ballR * 0.3, variant.ballR * ballScale, boil);

  // Left ear flap
  drawSketchLine(ctx, variant.topLeft.x, variant.earTopY, variant.topLeft.x - variant.earW, variant.earTopY + 1 + variant.earTilt, boil, 7.1);
  drawSketchLine(ctx, variant.topLeft.x - variant.earW, variant.earTopY + 1 + variant.earTilt, variant.topLeft.x - variant.earW - 1, variant.earBotY, boil, 8.2);
  drawSketchLine(ctx, variant.topLeft.x - variant.earW - 1, variant.earBotY, variant.topLeft.x, variant.earBotY - 0.5, boil, 9.4);

  // Right ear flap
  drawSketchLine(ctx, variant.topRight.x, variant.earTopY, variant.topRight.x + variant.earW, variant.earTopY + 0.5 + variant.earTilt, boil, 10.5);
  drawSketchLine(ctx, variant.topRight.x + variant.earW, variant.earTopY + 0.5 + variant.earTilt, variant.topRight.x + variant.earW + 1, variant.earBotY, boil, 11.6);
  drawSketchLine(ctx, variant.topRight.x + variant.earW + 1, variant.earBotY, variant.topRight.x, variant.earBotY - 1, boil, 12.7);

  // Eyes (normal scribbled dots, or dizzy X X eyes when faceplanted!)
  if (proneAmt > 0.45) {
    ctx.save();
    ctx.lineWidth = 2.6;
    for (const eye of [variant.leftEye, variant.rightEye]) {
      const r = 3.8;
      drawSketchLine(ctx, eye.x - r, eye.y - r, eye.x + r, eye.y + r, boil, 70.1);
      drawSketchLine(ctx, eye.x + r, eye.y - r, eye.x - r, eye.y + r, boil, 70.7);
    }
    ctx.restore();
  } else {
    const eyeScale = 1 + shakeIntensity * 0.25;
    drawScribbleBall(ctx, variant.leftEye.x, variant.leftEye.y, variant.eyeR * eyeScale, boil + 1);
    drawScribbleBall(ctx, variant.rightEye.x, variant.rightEye.y, variant.eyeR * eyeScale, boil + 2);
  }

  // Mouth (calm slight curve while walking; surprised 'o' when tripping; frantic squiggle when shaking)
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

const DOOR_HALF_W = 46;
const DOOR_TOP_Y = -74;
const DOOR_BOT_Y = 98;
const DOOR_LIFETIME = 3.65;
const DOOR_OPEN_START = 0.08;
const DOOR_OPEN_END = 0.30;
const ROBOT_EMERGE_START = 0.18;
const ROBOT_EMERGE_END = 2.78;
const DOOR_FADE_START = 1.85;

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

  // Soft dark-aqua square doorway interior
  const interiorAlpha = (0.38 + openClamped * 0.24) * alpha;
  const grad = ctx.createLinearGradient(0, DOOR_TOP_Y, 0, DOOR_BOT_Y);
  grad.addColorStop(0, `rgba(1, 56, 63, ${interiorAlpha})`);
  grad.addColorStop(0.55, `rgba(4, 92, 102, ${interiorAlpha * 0.88})`);
  grad.addColorStop(1, `rgba(1, 56, 63, ${interiorAlpha * 0.72})`);
  ctx.fillStyle = grad;
  ctx.fillRect(-DOOR_HALF_W, DOOR_TOP_Y, DOOR_HALF_W * 2, DOOR_BOT_Y - DOOR_TOP_Y);

  // Soft inner aqua glow spilling out as the door pops open
  if (openClamped > 0.04) {
    const spillGrad = ctx.createRadialGradient(
      0,
      (DOOR_TOP_Y + DOOR_BOT_Y) * 0.44,
      8,
      0,
      (DOOR_TOP_Y + DOOR_BOT_Y) * 0.44,
      78,
    );
    spillGrad.addColorStop(0, `rgba(255, 255, 255, ${0.28 * openClamped})`);
    spillGrad.addColorStop(0.55, `rgba(194, 250, 244, ${0.12 * openClamped})`);
    spillGrad.addColorStop(1, 'rgba(194, 250, 244, 0)');
    ctx.fillStyle = spillGrad;
    ctx.fillRect(-DOOR_HALF_W, DOOR_TOP_Y, DOOR_HALF_W * 2, DOOR_BOT_Y - DOOR_TOP_Y);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(1, 56, 63, 0.54)';
  ctx.shadowBlur = 5;

  // Raised cartoon doorstep threshold bar (the ledge the robot trips over!)
  ctx.lineWidth = 3.6;
  drawSketchLine(ctx, -DOOR_HALF_W - 10, DOOR_BOT_Y, DOOR_HALF_W + 10, DOOR_BOT_Y, boil, 41.2);
  ctx.lineWidth = 2.2;
  drawSketchLine(ctx, -DOOR_HALF_W - 7, DOOR_BOT_Y + 6, DOOR_HALF_W + 7, DOOR_BOT_Y + 5.5, boil, 41.8);

  // Square sketchy cartoon door frame with playful slight corner overshoots
  ctx.lineWidth = 3.4;
  drawSketchLine(ctx, -DOOR_HALF_W - 4, DOOR_TOP_Y, DOOR_HALF_W + 4, DOOR_TOP_Y - 0.5, boil, 42.1);
  drawSketchLine(ctx, -DOOR_HALF_W, DOOR_TOP_Y - 4, -DOOR_HALF_W - 0.5, DOOR_BOT_Y + 2, boil, 43.3);
  drawSketchLine(ctx, DOOR_HALF_W, DOOR_TOP_Y - 4, DOOR_HALF_W + 0.5, DOOR_BOT_Y + 2, boil, 44.5);

  // Outer boxy trim border for crisp cartoon depth
  ctx.save();
  ctx.lineWidth = 2.0;
  ctx.globalAlpha *= 0.72;
  const trim = 8;
  drawSketchLine(ctx, -DOOR_HALF_W - trim - 2, DOOR_TOP_Y - trim, DOOR_HALF_W + trim + 2, DOOR_TOP_Y - trim - 0.5, boil, 45.1);
  drawSketchLine(ctx, -DOOR_HALF_W - trim, DOOR_TOP_Y - trim - 2, -DOOR_HALF_W - trim - 0.5, DOOR_BOT_Y + 1, boil, 45.7);
  drawSketchLine(ctx, DOOR_HALF_W + trim, DOOR_TOP_Y - trim - 2, DOOR_HALF_W + trim + 0.5, DOOR_BOT_Y + 1, boil, 46.3);
  ctx.restore();

  // Two cute square cartoon hinges pinned on the active hinge jamb
  const hx = door.hingeSide * DOOR_HALF_W;
  ctx.fillStyle = '#FFFFFF';
  for (const hy of [-26, 48]) {
    ctx.beginPath();
    ctx.roundRect(hx - 3.5, hy - 8, 7, 16, 2);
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
  ctx.shadowColor = 'rgba(1, 56, 63, 0.58)';
  ctx.shadowBlur = 5;

  // Single-sided square cartoon door swinging wide outward past the hinge (~120 degrees open)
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

  // Solid-ish dark-aqua cartoon door face
  ctx.save();
  ctx.fillStyle = `rgba(3, 86, 96, ${0.74 * (1 - clamp(openProgress, 0, 1) * 0.22)})`;
  ctx.beginPath();
  ctx.moveTo(hingeX, DOOR_BOT_Y);
  ctx.lineTo(hingeX, DOOR_TOP_Y);
  ctx.lineTo(edgeX, edgeTopY);
  ctx.lineTo(edgeX, edgeBotY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Bold white square door outline
  ctx.lineWidth = 3.2;
  drawSketchLine(ctx, hingeX, DOOR_TOP_Y, edgeX, edgeTopY, boil, 51.1);
  drawSketchLine(ctx, edgeX, edgeTopY, edgeX, edgeBotY, boil, 52.2);
  drawSketchLine(ctx, edgeX, edgeBotY, hingeX, DOOR_BOT_Y, boil, 53.3);
  drawSketchLine(ctx, hingeX, DOOR_BOT_Y, hingeX, DOOR_TOP_Y, boil, 54.4);

  // Inner square/rectangular cartoon panels when wide enough to see
  if (Math.abs(edgeX - hingeX) > 12) {
    const pA = lerpDoor(0.2);
    const pB = lerpDoor(0.8);
    ctx.save();
    ctx.lineWidth = 2.1;
    ctx.globalAlpha *= 0.85;

    // Upper square/rectangular window panel with simple cross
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

    // Lower rectangular recessed panel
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

  // Chunky round cartoon doorknob near the swinging edge
  const knob = lerpDoor(0.84);
  const knobY = knob.tY + (knob.bY - knob.tY) * 0.55;
  const knobScaleX = Math.max(0.45, Math.abs(Math.cos(angle * 0.6)));
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(1, 56, 63, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(knob.x, knobY, 6.0 * knobScaleX, 6.0, 0, 0, Math.PI * 2);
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

    let obstacles: Rect[] = getObstacles(width, height);
    let obstacleRefreshTimer = 0;
    const refreshObstacles = () => {
      obstacles = getObstacles(width, height);
    };

    resize();
    refreshObstacles();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', refreshObstacles, { passive: true });

    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    // Single active agent state
    let phase: AgentPhase = 'spawn';
    let phaseTime = 0;
    let phaseDuration = ROBOT_EMERGE_END;
    let variantIndex = Math.floor(Math.random() * ROBOT_VARIANTS.length);

    const initialSpawn = pickSafeSpawn(width, height, obstacles);
    let pos: Point = { x: initialSpawn.x, y: initialSpawn.y };
    let target = pickSafeWaypoint(width, height, obstacles, pos);
    let vel = { x: 0, y: 0 };
    let waypointsLeft = 3;
    let scale = 0;
    let antennaLag = 0;
    let walkPhase = 0;
    let walkAmt = 0;
    let facing = -initialSpawn.hingeSide;
    let trailTimer = 0;
    let shakeSparkTimer = 0;
    let tripSnagSparked = false;
    let tripImpactSparked = false;

    let sparks: Spark[] = [];
    let shards: LineShard[] = [];
    let rings: ShockRing[] = [];
    let subBursts: SubBurst[] = [];
    let trail: TrailDot[] = [];
    let doors: DoorPortal[] = [
      {
        x: pos.x,
        y: pos.y,
        age: 0,
        lifetime: DOOR_LIFETIME,
        sparkleSpawned: false,
        hingeSide: initialSpawn.hingeSide,
      },
    ];

    const spawnNewAgent = () => {
      refreshObstacles();
      phase = 'spawn';
      phaseTime = 0;
      phaseDuration = ROBOT_EMERGE_END;
      // Rotate/pick randomly without repeating the same variant every time
      const nextIdx = Math.floor(Math.random() * ROBOT_VARIANTS.length);
      variantIndex = nextIdx === variantIndex ? (nextIdx + 1) % ROBOT_VARIANTS.length : nextIdx;
      const nextSpawn = pickSafeSpawn(width, height, obstacles);
      pos = { x: nextSpawn.x, y: nextSpawn.y };
      target = pickSafeWaypoint(width, height, obstacles, pos);
      vel = { x: 0, y: 0 };
      waypointsLeft = Math.floor(rand(3, 5.5));
      scale = 0;
      antennaLag = 0;
      walkPhase = 0;
      walkAmt = 0;
      // Always walk out and fall on the opposite side of the door hinges
      facing = -nextSpawn.hingeSide;
      tripSnagSparked = false;
      tripImpactSparked = false;
      doors.push({
        x: pos.x,
        y: pos.y,
        age: 0,
        lifetime: DOOR_LIFETIME,
        sparkleSpawned: false,
        hingeSide: nextSpawn.hingeSide,
      });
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
          size: rand(1.4, 2.8),
          color,
          history: [{ x: cx, y: cy }],
          gravity: rand(120, 210),
          drag: rand(0.92, 0.96),
          twinkleSeed: Math.random() * 100,
          kind: 'crack',
        });
      }
    };

    const triggerExplosion = (cx: number, cy: number, variant: RobotVariant) => {
      phase = 'explode';
      phaseTime = 0;
      phaseDuration = 2.35;

      // Primary expanding shockwave rings scaled to the smaller agent
      rings.push({
        x: cx,
        y: cy + 12,
        radius: 8,
        maxRadius: 88,
        life: 0,
        maxLife: 0.55,
      });
      rings.push({
        x: cx,
        y: cy + 12,
        radius: 4,
        maxRadius: 54,
        life: 0,
        maxLife: 0.36,
      });

      // Break the robot's head & body white lines into spinning flying shards
      const shardCount = 30;
      for (let i = 0; i < shardCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const r = rand(3, 24);
        const speed = rand(85, 270);
        shards.push({
          x: cx + Math.cos(angle) * r * 0.7,
          y: cy + 12 + Math.sin(angle) * r * 0.9,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(15, 65),
          angle: rand(0, Math.PI * 2),
          vAngle: rand(-12, 12),
          length: rand(4, 10),
          life: 0,
          maxLife: rand(0.55, 1.25),
          lineWidth: rand(1.1, 2.0),
        });
      }

      // Main radial firework sparks with glowing trails
      const sparkCount = 74;
      for (let i = 0; i < sparkCount; i++) {
        const angle = (i / sparkCount) * Math.PI * 2 + rand(-0.14, 0.14);
        const tier = i % 3;
        const speed =
          tier === 0 ? rand(180, 315) : tier === 1 ? rand(105, 210) : rand(45, 130);
        const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
        sparks.push({
          x: cx,
          y: cy + 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(10, 55),
          life: 0,
          maxLife: tier === 0 ? rand(1.1, 1.85) : tier === 1 ? rand(0.75, 1.4) : rand(0.5, 1.05),
          size: tier === 0 ? rand(1.8, 3.0) : rand(1.2, 2.1),
          color,
          history: [{ x: cx, y: cy + 12 }],
          gravity: rand(120, 210),
          drag: tier === 0 ? rand(0.952, 0.972) : rand(0.935, 0.96),
          twinkleSeed: Math.random() * 100,
          kind: tier === 2 ? 'glow' : 'spark',
        });
      }

      // Delayed secondary crackle bursts like real fireworks
      subBursts = Array.from({ length: 3 }, () => ({
        x: cx + rand(-70, 70),
        y: cy + 12 + rand(-50, 42),
        delay: rand(0.28, 0.6),
        triggered: false,
      }));
      void variant;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      phaseTime += dt;

      const variant = ROBOT_VARIANTS[variantIndex];
      const boil = Math.floor(elapsed * 8.5);

      ctx.clearRect(0, 0, width, height);

      // Update agent state machine
      let renderX = pos.x;
      let renderY = pos.y;
      let rotation = 0;
      let squashX = 1;
      let squashY = 1;
      let shakeIntensity = 0;
      let drawAgent = false;
      let agentAlpha = 1;
      let emergingDoor: DoorPortal | null = null;

      // Advance doorway portals & emit subtle seam sparkles right as doors swing open
      for (let i = doors.length - 1; i >= 0; i--) {
        const d = doors[i];
        d.age += dt;
        if (!d.sparkleSpawned && d.age >= DOOR_OPEN_START) {
          d.sparkleSpawned = true;
          for (let s = 0; s < 10; s++) {
            const sy = d.y + rand(-28, 38);
            sparks.push({
              x: d.x + rand(-4, 4),
              y: sy,
              vx: rand(-55, 55),
              vy: rand(-45, 10),
              life: 0,
              maxLife: rand(0.45, 0.85),
              size: rand(1.0, 1.9),
              color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
              history: [{ x: d.x, y: sy }],
              gravity: 55,
              drag: 0.94,
              twinkleSeed: Math.random() * 100,
              kind: 'glow',
            });
          }
        }
        if (d.age >= d.lifetime) {
          doors.splice(i, 1);
        }
      }

      let tripFactor = 0;
      let brushAmt = 0;
      let brushTime = 0;
      let proneAmt = 0;

      if (phase === 'spawn') {
        const door = doors[doors.length - 1] ?? null;
        if (phaseTime >= ROBOT_EMERGE_START) {
          drawAgent = true;
          emergingDoor = door;
          const t = phaseTime;

          // Sub-beat timings: 2x fast sprint out -> stumble -> balance wobble -> fast faceplant -> dazed -> get up -> brush off -> relaxed walk
          const tStepEnd = 0.45; // 0.27s exit sprint (2x faster than before!)
          const tSnagEnd = 0.54;
          const tBalanceEnd = 0.96;
          const tFallEnd = 1.14;
          const tDownEnd = 1.50;
          const tStandEnd = 2.06;
          const tBrushEnd = ROBOT_EMERGE_END;

          if (t < tStepEnd) {
            // Burst out of the doorway twice as fast, sprinting like someone is chasing him!
            const u = clamp((t - ROBOT_EMERGE_START) / (tStepEnd - ROBOT_EMERGE_START), 0, 1);
            const enterEase = clamp(u * 3.4, 0, 1);
            scale = 0.8 + 0.2 * (1 - Math.pow(1 - enterEase, 2));
            agentAlpha = clamp(u * 4.5, 0, 1);
            walkAmt = 1.25;
            walkPhase += dt * 52; // double-speed frantic sprint leg pump!
            const hop = Math.abs(Math.sin(walkPhase)) * 5.6;
            renderX = pos.x + facing * (u * 38);
            renderY = pos.y - (1 - enterEase) * 3 - hop;
            rotation = facing * 0.27; // steeper forward dash lean at 2x speed
            antennaLag = -facing * 14;

            trailTimer += dt;
            if (trailTimer > 0.025) {
              trailTimer = 0;
              trail.push({
                x: renderX - facing * rand(4, 12),
                y: pos.y + 44 + rand(-3, 2),
                life: 0,
                maxLife: rand(0.24, 0.38),
                r: rand(1.4, 2.7),
              });
            }
          } else if (t < tSnagEnd) {
            // Foot stumbles/catches on the step just past the threshold!
            if (!tripSnagSparked) {
              tripSnagSparked = true;
              for (let s = 0; s < 6; s++) {
                sparks.push({
                  x: pos.x + facing * 34,
                  y: pos.y + 47,
                  vx: rand(-50, 50) - facing * 25,
                  vy: rand(-75, -18),
                  life: 0,
                  maxLife: rand(0.28, 0.48),
                  size: rand(1.1, 2.0),
                  color: '#FFFFFF',
                  history: [{ x: pos.x + facing * 34, y: pos.y + 47 }],
                  gravity: 190,
                  drag: 0.93,
                  twinkleSeed: Math.random() * 100,
                  kind: 'spark',
                });
              }
            }
            const u = clamp((t - tStepEnd) / (tSnagEnd - tStepEnd), 0, 1);
            scale = 1;
            agentAlpha = 1;
            tripFactor = clamp(u * 1.2, 0, 0.9);
            walkAmt = 0.35 * (1 - u);
            renderX = pos.x + facing * (38 + u * 10);
            renderY = pos.y - Math.sin(u * Math.PI) * 6 + u * 3;
            rotation = facing * (0.22 + u * 0.34);
            antennaLag = -facing * 12 * u;
          } else if (t < tBalanceEnd) {
            // Barely keeps balance! Teeters forward -> backward -> forward with frantic windmilling arms
            const u = clamp((t - tSnagEnd) / (tBalanceEnd - tSnagEnd), 0, 1);
            const wobble =
              u < 0.35
                ? 0.48 - Math.sin((u / 0.35) * Math.PI * 0.5) * 0.88
                : u < 0.72
                  ? -0.4 + Math.sin(((u - 0.35) / 0.37) * Math.PI * 0.5) * 0.98
                  : 0.58 - Math.sin(((u - 0.72) / 0.28) * Math.PI * 0.5) * 0.28;
            const hop = Math.abs(Math.sin(u * Math.PI * 3)) * 5.5;
            scale = 1;
            agentAlpha = 1;
            tripFactor = 0.82 + 0.18 * Math.sin(u * Math.PI * 4);
            walkAmt = 0.65;
            walkPhase += dt * 18;
            renderX = pos.x + facing * (48 + u * 12 + Math.sin(u * Math.PI * 2.5) * 3);
            renderY = pos.y + 3 - hop;
            rotation = facing * wobble;
            antennaLag = Math.sin(u * Math.PI * 5) * 11;
          } else if (t < tFallEnd) {
            // Loses balance and dives head-first into a classic cartoon faceplant!
            const u = clamp((t - tBalanceEnd) / (tFallEnd - tBalanceEnd), 0, 1);
            const fallEase = Math.pow(u, 1.95);
            scale = 1;
            agentAlpha = 1;
            tripFactor = 1 - fallEase * 0.72;
            proneAmt = clamp((u - 0.25) / 0.75, 0, 1);
            walkAmt = 0;
            renderX = pos.x + facing * (60 + fallEase * 14);
            renderY = pos.y + 3 + fallEase * 35; // pitches head firmly onto floor line
            rotation = facing * (0.3 + fallEase * (1.72 - 0.3)); // ~98.5 deg so face smacks down first & feet kick up!
            antennaLag = -facing * 13 * (1 - u);
            if (u > 0.85 && !tripImpactSparked) {
              tripImpactSparked = true;
              const faceX = pos.x + facing * 88;
              // Face-impact dust puff bursting right around the nose/face!
              for (let s = 0; s < 10; s++) {
                trail.push({
                  x: faceX + rand(-14, 18),
                  y: pos.y + 45 + rand(-5, 3),
                  life: 0,
                  maxLife: rand(0.4, 0.72),
                  r: rand(1.8, 3.8),
                });
              }
              // Tiny comic dizzy sparks popping straight off the faceplant impact
              for (let s = 0; s < 5; s++) {
                sparks.push({
                  x: faceX + rand(-4, 4),
                  y: pos.y + 40,
                  vx: rand(-55, 55),
                  vy: rand(-95, -35),
                  life: 0,
                  maxLife: rand(0.35, 0.62),
                  size: rand(1.2, 2.2),
                  color: '#FFFFFF',
                  history: [{ x: faceX, y: pos.y + 40 }],
                  gravity: 165,
                  drag: 0.93,
                  twinkleSeed: Math.random() * 100,
                  kind: 'spark',
                });
              }
              rings.push({
                x: faceX,
                y: pos.y + 45,
                radius: 4,
                maxRadius: 26,
                life: 0,
                maxLife: 0.36,
              });
            }
          } else if (t < tDownEnd) {
            // Lies face-down on the floor with dizzy X eyes and legs settling from the kick-up!
            const u = clamp((t - tFallEnd) / (tDownEnd - tFallEnd), 0, 1);
            const flop = Math.exp(-u * 6.5) * Math.sin(u * Math.PI * 3.5);
            scale = 1;
            agentAlpha = 1;
            tripFactor = 0.2 * (1 - u);
            proneAmt = 1 - u * 0.15;
            walkAmt = 0;
            renderX = pos.x + facing * 74;
            renderY = pos.y + 38 - Math.max(0, flop * 3.2);
            squashX = 1 - Math.abs(flop) * 0.12;
            squashY = 1 + Math.abs(flop) * 0.14; // subtle head-first squish!
            rotation = facing * (1.72 - u * 0.15); // settles from ~98.5deg faceplant down to flat 90deg
            antennaLag = Math.sin(elapsed * 28) * 5 * (1 - u);
          } else if (t < tStandEnd) {
            // Pushes himself up off his face with both hands back onto his feet!
            const u = clamp((t - tDownEnd) / (tStandEnd - tDownEnd), 0, 1);
            const riseEase = 1 - Math.pow(1 - u, 2.2);
            scale = 1;
            agentAlpha = 1;
            tripFactor = 0;
            proneAmt = (1 - clamp(u * 1.45, 0, 1)) * 0.85;
            walkAmt = u * 0.18;
            walkPhase += dt * 4;
            renderX = pos.x + facing * 74;
            renderY = pos.y + 38 * (1 - riseEase);
            rotation = facing * 1.57 * (1 - riseEase);
            antennaLag = Math.sin(u * Math.PI * 2) * 3 * (1 - u);
          } else {
            // Calmly stands tall and brushes himself off with alternating hands + dust puffs
            const u = clamp((t - tStandEnd) / (tBrushEnd - tStandEnd), 0, 1);
            scale = 1;
            agentAlpha = 1;
            walkAmt = 0;
            brushAmt = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.25 + (u > 0.08 && u < 0.92 ? 0.75 : 0);
            brushAmt = clamp(brushAmt, 0, 1);
            brushTime = u;
            renderX = pos.x + facing * 74;
            renderY = pos.y + Math.sin(u * Math.PI * 4) * 0.8;
            rotation = (u < 0.5 ? 0.06 : -0.06) * brushAmt;
            antennaLag = Math.sin(u * Math.PI * 4) * 2.5 * brushAmt;

            trailTimer += dt;
            if (trailTimer > 0.09 && u > 0.1 && u < 0.9) {
              trailTimer = 0;
              const sideDir = u < 0.5 ? 1 : -1;
              trail.push({
                x: renderX + rand(-10, 10) + sideDir * 4,
                y: renderY + rand(6, 22),
                life: 0,
                maxLife: rand(0.32, 0.52),
                r: rand(1.1, 2.2),
              });
            }
          }
        }
        if (phaseTime >= phaseDuration) {
          pos.x += facing * 74;
          scale = 1;
          agentAlpha = 1;
          trailTimer = 0;
          phase = 'run';
          phaseTime = 0;
        }
      } else if (phase === 'run') {
        obstacleRefreshTimer += dt;
        if (obstacleRefreshTimer > 0.18) {
          obstacleRefreshTimer = 0;
          refreshObstacles();
        }
        drawAgent = true;
        scale = 1;
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy);

        const moveSpeed = 128;
        if (dist < 22) {
          waypointsLeft -= 1;
          if (waypointsLeft <= 0) {
            phase = 'shake';
            phaseTime = 0;
            phaseDuration = rand(1.15, 1.45);
            vel.x *= 0.25;
            vel.y *= 0.25;
          } else {
            target = pickSafeWaypoint(width, height, obstacles, pos);
          }
        } else {
          let desiredVx = (dx / dist) * moveSpeed;
          let desiredVy = (dy / dist) * moveSpeed;

          // Smoothly steer away from .app-card and .question-chip rects
          let avoidX = 0;
          let avoidY = 0;
          const avoidMargin = 22;
          for (let i = 0; i < obstacles.length; i++) {
            const o = obstacles[i];
            const left = o.left - ROBOT_PAD_X;
            const right = o.right + ROBOT_PAD_X;
            const top = o.top - ROBOT_PAD_BOT;
            const bottom = o.bottom + ROBOT_PAD_TOP;

            const inside =
              pos.x > left && pos.x < right && pos.y > top && pos.y < bottom;
            if (inside) {
              // Push out toward the nearest open edge of the card/chip
              const dl = pos.x - left;
              const dr = right - pos.x;
              const dtEdge = pos.y - top;
              const db = bottom - pos.y;
              const m = Math.min(dl, dr, dtEdge, db);
              if (m === dl) avoidX -= 220;
              else if (m === dr) avoidX += 220;
              else if (m === dtEdge) avoidY -= 220;
              else avoidY += 220;
            } else {
              const cx = clamp(pos.x, left, right);
              const cy = clamp(pos.y, top, bottom);
              const ox = pos.x - cx;
              const oy = pos.y - cy;
              const od = Math.hypot(ox, oy);
              if (od > 0.001 && od < avoidMargin) {
                const strength = (1 - od / avoidMargin) * 210;
                avoidX += (ox / od) * strength;
                avoidY += (oy / od) * strength;
              }
            }
          }

          desiredVx += avoidX;
          desiredVy += avoidY;
          const desiredMag = Math.hypot(desiredVx, desiredVy);
          if (desiredMag > moveSpeed * 1.15) {
            desiredVx = (desiredVx / desiredMag) * (moveSpeed * 1.15);
            desiredVy = (desiredVy / desiredMag) * (moveSpeed * 1.15);
          }

          const steer = 1 - Math.exp(-dt * 5.0);
          vel.x += (desiredVx - vel.x) * steer;
          vel.y += (desiredVy - vel.y) * steer;
          pos.x = clamp(pos.x + vel.x * dt, 28, Math.max(40, width - 28));
          pos.y = clamp(pos.y + vel.y * dt, 44, Math.max(60, height - 52));

          // If target itself drifted inside a card (e.g. after scroll), pick a fresh clear waypoint
          if (
            obstacleRefreshTimer === 0 &&
            boxOverlapScore(robotBoxAt(target.x, target.y, 0), obstacles) > 0
          ) {
            target = pickSafeWaypoint(width, height, obstacles, pos);
          }
        }

        // Relaxed strolling pace after recovering from the hurried fall
        const speedMag = Math.hypot(vel.x, vel.y);
        const speedNorm = clamp(speedMag / 130, 0, 1);
        walkAmt += (speedNorm * 0.78 - walkAmt) * (1 - Math.exp(-dt * 8));
        walkPhase += dt * (2.6 + speedNorm * 6.8);
        if (Math.abs(vel.x) > 10) {
          facing = vel.x >= 0 ? 1 : -1;
        }
        const hop = Math.abs(Math.sin(walkPhase)) * walkAmt * 2.6;
        renderY = pos.y - hop;
        rotation = clamp(vel.x / 128, -1, 1) * 0.055;
        squashX = 1 + (hop / 2.6 - 0.5) * 0.03;
        squashY = 1 - (hop / 2.6 - 0.5) * 0.03;
        antennaLag += (clamp(-vel.x * 0.025, -6, 6) - antennaLag) * (1 - Math.exp(-dt * 10));

        trailTimer += dt;
        if (trailTimer > 0.14 && speedMag > 45) {
          trailTimer = 0;
          trail.push({
            x: pos.x + rand(-4, 4),
            y: pos.y + 44 + rand(-2, 2),
            life: 0,
            maxLife: rand(0.32, 0.5),
            r: rand(1.0, 1.8),
          });
        }
      } else if (phase === 'shake') {
        drawAgent = true;
        walkAmt *= Math.exp(-dt * 10);
        scale = 1 + clamp(phaseTime / phaseDuration, 0, 1) * 0.14;
        const progress = clamp(phaseTime / phaseDuration, 0, 1);
        shakeIntensity = progress;
        const amp = 1.0 + progress * progress * 5.2;
        renderX = pos.x + (Math.random() * 2 - 1) * amp;
        renderY = pos.y + (Math.random() * 2 - 1) * amp * 0.72;
        rotation = (Math.random() * 2 - 1) * (0.04 + progress * 0.14);
        antennaLag *= Math.exp(-dt * 10);

        // Emit escalating warning sparks from antenna tip & body edges before explosion
        shakeSparkTimer += dt;
        const interval = 0.14 - progress * 0.105;
        if (shakeSparkTimer >= interval) {
          shakeSparkTimer = 0;
          const sx = renderX + rand(-16, 16);
          const sy = renderY + rand(-22, 26);
          const angle = rand(-Math.PI, Math.PI);
          const speed = rand(40, 115) * (0.7 + progress * 0.7);
          sparks.push({
            x: sx,
            y: sy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 25,
            life: 0,
            maxLife: rand(0.25, 0.5),
            size: rand(1.0, 2.0),
            color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
            history: [{ x: sx, y: sy }],
            gravity: 150,
            drag: 0.94,
            twinkleSeed: Math.random() * 100,
            kind: 'spark',
          });
        }

        if (phaseTime >= phaseDuration) {
          triggerExplosion(pos.x, pos.y, variant);
        }
      } else if (phase === 'explode') {
        for (const sb of subBursts) {
          if (!sb.triggered && phaseTime >= sb.delay) {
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
          }
        }
        if (phaseTime >= phaseDuration && sparks.length === 0 && shards.length === 0) {
          phase = 'pause';
          phaseTime = 0;
          phaseDuration = rand(0.9, 1.5);
        }
      } else if (phase === 'pause') {
        if (phaseTime >= phaseDuration) {
          spawnNewAgent();
        }
      }

      // Draw motion trail dots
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
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(td.x, td.y, td.r * (1 - td.life / td.maxLife), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw active shockwave rings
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
        ctx.lineWidth = 2 * (1 - t * 0.7);
        ctx.shadowColor = 'rgba(1, 56, 63, 0.45)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Helper to compute smooth door opacity & bouncy cartoon swing angle
      const getDoorState = (d: DoorPortal) => {
        const fadeIn = clamp(d.age / 0.28, 0, 1);
        const fadeOut =
          d.age <= DOOR_FADE_START
            ? 1
            : 1 - clamp((d.age - DOOR_FADE_START) / (d.lifetime - DOOR_FADE_START), 0, 1);
        const alpha = fadeIn * Math.pow(fadeOut, 1.35);
        const rawOpen = clamp((d.age - DOOR_OPEN_START) / (DOOR_OPEN_END - DOOR_OPEN_START), 0, 1);
        // Playful cartoon overshoot bounce as the door bursts open
        const c1 = 1.5;
        const c3 = c1 + 1;
        const openProgress = clamp(
          1 + c3 * Math.pow(rawOpen - 1, 3) + c1 * Math.pow(rawOpen - 1, 2),
          0,
          1.12,
        );
        return { alpha, openProgress };
      };

      // Draw doorway interior backdrops & outer frames (behind the robot)
      for (const d of doors) {
        const { alpha, openProgress } = getDoorState(d);
        if (alpha > 0.01) {
          drawDoorsBackground(ctx, d, boil, alpha, openProgress);
        }
      }

      // Draw swinging door panels for doors that the robot has already left behind
      for (const d of doors) {
        if (d === emergingDoor) continue;
        const { alpha, openProgress } = getDoorState(d);
        if (alpha > 0.01) {
          drawDoorsPanels(ctx, d, boil, alpha, openProgress);
        }
      }

      // Draw active hand-drawn AI agent (scaled to 0.5x)
      if (drawAgent && scale > 0.01) {
        const finalScale = scale * BASE_SCALE;
        ctx.save();
        ctx.globalAlpha = agentAlpha;
        ctx.translate(renderX, renderY);

        // Building halo right before detonation
        if (shakeIntensity > 0.15) {
          const glowR = 32 + shakeIntensity * 22;
          const grad = ctx.createRadialGradient(0, 12, 3, 0, 12, glowR);
          grad.addColorStop(0, `rgba(255, 255, 255, ${0.32 * shakeIntensity})`);
          grad.addColorStop(0.55, `rgba(194, 250, 244, ${0.14 * shakeIntensity})`);
          grad.addColorStop(1, 'rgba(194, 250, 244, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 12, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.rotate(rotation);
        ctx.scale(finalScale * squashX, finalScale * squashY);
        ctx.shadowColor = 'rgba(1, 56, 63, 0.62)';
        ctx.shadowBlur = 5 + shakeIntensity * 6;
        ctx.shadowOffsetY = 1.5;

        drawRobot(
          ctx,
          variant,
          boil,
          antennaLag,
          shakeIntensity,
          elapsed,
          walkPhase,
          walkAmt,
          facing,
          tripFactor,
          brushAmt,
          brushTime,
          proneAmt,
        );
        ctx.restore();
      }

      // Draw swinging door panels framing the emerging robot so it walks cleanly out of them
      if (emergingDoor) {
        const { alpha, openProgress } = getDoorState(emergingDoor);
        if (alpha > 0.01) {
          drawDoorsPanels(ctx, emergingDoor, boil, alpha, openProgress);
        }
      }

      // Draw shattering white line shards from the exploding robot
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
        const half = (sh.length * (1 - (sh.life / sh.maxLife) * 0.45)) * 0.5;
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.angle);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = sh.lineWidth;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(1, 56, 63, 0.55)';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.lineTo(half, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Draw dissolving firework sparks & tapered trails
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

        // Firework streak tail
        if (sp.history.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(0.8, sp.size * (1 - norm * 0.65));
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

        // Bright spark head
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = sp.kind === 'glow' ? 10 : 6;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(0.6, sp.size * (1 - norm * 0.55)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', refreshObstacles);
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
