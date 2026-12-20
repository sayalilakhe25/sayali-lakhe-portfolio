export type SharkSex = 'female' | 'male';

export interface PondShark {
  sex: SharkSex;
  x: number;
  y: number;
  angle: number;
  turnRate: number;
  speed: number;
  size: number;
  depth: number;
  swimPhase: number;
  tailAmp: number;
  wanderX: number;
  wanderY: number;
  wanderTimer: number;
  escortPhase: number;
  escortSide: number;
  calmBoostTimer: number;
  segBaseX: number[];
  segBaseY: number[];
  renderX: number[];
  renderY: number[];
  segLen: number;
  widthProfile: number[];
  palette: {
    dorsalDark: string;
    dorsalLight: string;
    flankDark: string;
    flankLight: string;
    finDark: string;
    finLight: string;
    finEdgeDark: string;
    finEdgeLight: string;
    gillDark: string;
    gillLight: string;
    eye: string;
  };
}

const SEGMENTS = 14;

const SHARK_WIDTH_WEIGHTS = [
  0.22, // pointed hydrodynamic snout
  0.58, // rostrum widening
  0.86, // gill region
  1.00, // muscular shoulders
  0.96, // anterior dorsal trunk
  0.88, // mid trunk
  0.76, // posterior dorsal
  0.62, // pelvic region
  0.48, // rear taper
  0.36, // lower body
  0.26, // tail stock
  0.19, // pre-caudal pit
  0.14, // caudal peduncle
  0.11, // tail fin root
];

function wrapAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function resetSharkSpine(shark: PondShark, x: number, y: number, angle: number) {
  shark.x = x;
  shark.y = y;
  shark.angle = angle;
  for (let i = 0; i < SEGMENTS; i++) {
    const sx = x - Math.cos(angle) * shark.segLen * i;
    const sy = y - Math.sin(angle) * shark.segLen * i;
    shark.segBaseX[i] = sx;
    shark.segBaseY[i] = sy;
    shark.renderX[i] = sx;
    shark.renderY[i] = sy;
  }
}

function makeShark(
  sex: SharkSex,
  x: number,
  y: number,
  angle: number,
  isMobile: boolean
): PondShark {
  const isFemale = sex === 'female';
  const size = isFemale ? (isMobile ? 106 : 148) : isMobile ? 92 : 128;
  const halfWidth = size * (isFemale ? 0.122 : 0.106);
  const segLen = size / (SEGMENTS - 1);

  const shark: PondShark = {
    sex,
    x,
    y,
    angle,
    turnRate: 0,
    speed: 36,
    size,
    depth: isFemale ? 0.68 : 0.74,
    swimPhase: isFemale ? 0.4 : 2.1,
    tailAmp: size * 0.085,
    wanderX: x + Math.cos(angle) * 260,
    wanderY: y + Math.sin(angle) * 140,
    wanderTimer: 3.5 + Math.random() * 2.5,
    escortPhase: 0.3,
    escortSide: 1,
    calmBoostTimer: 0,
    segBaseX: new Array(SEGMENTS).fill(0),
    segBaseY: new Array(SEGMENTS).fill(0),
    renderX: new Array(SEGMENTS).fill(0),
    renderY: new Array(SEGMENTS).fill(0),
    segLen,
    widthProfile: SHARK_WIDTH_WEIGHTS.map((w) => halfWidth * w),
    palette: isFemale
      ? {
          dorsalDark: '#385e74',
          dorsalLight: '#3c647a',
          flankDark: '#5b8298',
          flankLight: '#638ba0',
          finDark: '#2f5266',
          finLight: '#34586c',
          finEdgeDark: 'rgba(176, 214, 228, 0.36)',
          finEdgeLight: 'rgba(202, 228, 238, 0.42)',
          gillDark: 'rgba(10, 24, 34, 0.56)',
          gillLight: 'rgba(14, 32, 42, 0.50)',
          eye: '#091822',
        }
      : {
          dorsalDark: '#466678',
          dorsalLight: '#4c7082',
          flankDark: '#6c8d9e',
          flankLight: '#7698a8',
          finDark: '#3a5768',
          finLight: '#406072',
          finEdgeDark: 'rgba(188, 220, 232, 0.36)',
          finEdgeLight: 'rgba(210, 232, 242, 0.42)',
          gillDark: 'rgba(10, 24, 34, 0.54)',
          gillLight: 'rgba(14, 32, 42, 0.48)',
          eye: '#091822',
        },
  };

  resetSharkSpine(shark, x, y, angle);
  return shark;
}

export function createSharkPair(
  viewW: number,
  viewH: number,
  isMobile: boolean
): PondShark[] {
  const fx = viewW * (isMobile ? 0.42 : 0.46);
  const fy = viewH * 0.56;
  const startAngle = -0.18;
  const female = makeShark('female', fx, fy, startAngle, isMobile);
  const male = makeShark(
    'male',
    fx - (isMobile ? 96 : 138),
    fy + (isMobile ? 54 : 68),
    startAngle + 0.08,
    isMobile
  );
  return [female, male];
}

export function nudgeSharksOnClick(sharks: PondShark[], cx: number, cy: number) {
  for (const shark of sharks) {
    const dx = shark.x - cx;
    const dy = shark.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 120 && dist > 1) {
      // Calm, dignified banking turn away with brief muscular glide boost
      const away = Math.atan2(dy, dx);
      shark.angle += wrapAngle(away - shark.angle) * 0.22;
      shark.calmBoostTimer = 1.4;
    }
  }
}

export function repositionSharksIfOut(
  sharks: PondShark[],
  viewW: number,
  viewH: number
) {
  for (const shark of sharks) {
    if (
      shark.x < -180 ||
      shark.x > viewW + 180 ||
      shark.y < -180 ||
      shark.y > viewH + 180
    ) {
      resetSharkSpine(
        shark,
        viewW * 0.5,
        viewH * (shark.sex === 'female' ? 0.46 : 0.62),
        shark.angle
      );
    }
  }
}

function updateSharkSpine(
  shark: PondShark,
  dt: number,
  scrollActivity: number,
  speedScale: number
) {
  shark.segBaseX[0] = shark.x;
  shark.segBaseY[0] = shark.y;

  let prevHeading = shark.angle;
  const stiffness = Math.min(1, dt * 5.2);

  for (let i = 1; i < SEGMENTS; i++) {
    const px = shark.segBaseX[i - 1];
    const py = shark.segBaseY[i - 1];
    const dx = shark.segBaseX[i] - px;
    const dy = shark.segBaseY[i] - py;
    let backAngle = Math.atan2(dy, dx);
    const idealBack = prevHeading + Math.PI;
    // Stiffer muscular anterior trunk compared to koi
    const segStiff = i < 6 ? 0.52 : 0.34;
    backAngle += wrapAngle(idealBack - backAngle) * stiffness * segStiff;

    shark.segBaseX[i] = px + Math.cos(backAngle) * shark.segLen;
    shark.segBaseY[i] = py + Math.sin(backAngle) * shark.segLen;
    prevHeading = backAngle + Math.PI;
  }

  // Thunniform/carangiform wave concentrated in rear half of the shark
  const phaseSpeed =
    (2.9 + scrollActivity * 3.8 + (shark.calmBoostTimer > 0 ? 1.4 : 0)) *
    Math.max(0.55, speedScale);
  shark.swimPhase += dt * phaseSpeed;

  const targetTailAmp =
    shark.size * (0.072 + scrollActivity * 0.055 + (shark.calmBoostTimer > 0 ? 0.025 : 0));
  shark.tailAmp += (targetTailAmp - shark.tailAmp) * (1 - Math.exp(-5.0 * dt));

  shark.renderX[0] = shark.segBaseX[0];
  shark.renderY[0] = shark.segBaseY[0];

  for (let i = 1; i < SEGMENTS; i++) {
    const ax = shark.segBaseX[i - 1];
    const ay = shark.segBaseY[i - 1];
    const bx = shark.segBaseX[i];
    const by = shark.segBaseY[i];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = dy / len;
    const ny = -dx / len;

    const frac = i / (SEGMENTS - 1);
    const swayWeight = Math.pow(frac, 2.2);
    const offset = Math.sin(shark.swimPhase - frac * 3.9) * swayWeight * shark.tailAmp;

    shark.renderX[i] = bx + nx * offset;
    shark.renderY[i] = by + ny * offset;
  }
}

export function updateSharkPair(
  sharks: PondShark[],
  dt: number,
  viewW: number,
  viewH: number,
  scrollDelta: number,
  scrollVel: number,
  speedScale: number,
  isMobile: boolean
) {
  if (sharks.length < 2) return;
  const female = sharks[0];
  const male = sharks[1];
  const absVel = Math.abs(scrollVel);
  const scrollActivity = Math.min(1, absVel / 750);
  const isScrollingDown = scrollVel > 25;
  const isScrollingUp = scrollVel < -25;

  // Partial water parallax drift so sharks visibly track scroll immediately
  const driftY = Math.max(-60, Math.min(60, -scrollDelta * 0.34));
  for (const shark of sharks) {
    shark.calmBoostTimer = Math.max(0, shark.calmBoostTimer - dt);
    const prevY = shark.y;
    shark.y = Math.max(46, Math.min(viewH - 46, shark.y + driftY));
    const appliedDy = shark.y - prevY;
    for (let i = 0; i < SEGMENTS; i++) {
      shark.segBaseY[i] += appliedDy;
      shark.renderY[i] += appliedDy;
    }
  }

  // Female shark (leader): wide serpentine cruises + active pursuit along scroll direction
  female.wanderTimer -= dt;
  const femaleNearTarget = Math.hypot(female.wanderX - female.x, female.wanderY - female.y) < 110;
  if (female.wanderTimer <= 0 || femaleNearTarget) {
    female.wanderX = viewW * (0.14 + Math.random() * 0.72);
    female.wanderY = viewH * (0.20 + Math.random() * 0.60);
    female.wanderTimer = 5.0 + Math.random() * 4.5;
  }

  let fTargetX = female.wanderX;
  let fTargetY = female.wanderY;

  if (isScrollingDown) {
    fTargetY = viewH * 0.68;
    fTargetX = female.x + Math.cos(female.swimPhase * 0.08) * 140;
  } else if (isScrollingUp) {
    fTargetY = viewH * 0.30;
    fTargetX = female.x + Math.sin(female.swimPhase * 0.08) * 140;
  }

  let fSteerX = Math.cos(Math.atan2(fTargetY - female.y, fTargetX - female.x));
  let fSteerY = Math.sin(Math.atan2(fTargetY - female.y, fTargetX - female.x));

  // Proactive smooth edge turns
  const pad = isMobile ? 54 : 84;
  if (female.x < pad) fSteerX += ((pad - female.x) / pad) * 2.2;
  if (female.x > viewW - pad) fSteerX -= ((female.x - (viewW - pad)) / pad) * 2.2;
  if (female.y < pad) fSteerY += ((pad - female.y) / pad) * 2.2;
  if (female.y > viewH - pad) fSteerY -= ((female.y - (viewH - pad)) / pad) * 2.2;

  const fTurnCap = (0.72 + scrollActivity * 0.95) * dt;
  const fDiff = wrapAngle(Math.atan2(fSteerY, fSteerX) - female.angle);
  const fApplied = Math.max(-fTurnCap, Math.min(fTurnCap, fDiff));
  female.angle += fApplied;
  female.turnRate += ((dt > 0.001 ? fApplied / dt : 0) - female.turnRate) * (1 - Math.exp(-5.0 * dt));

  const fBaseSpeed = 30 + (Math.sin(female.swimPhase * 0.14) * 0.5 + 0.5) * 16;
  const fScrollSpeed = 85 + scrollActivity * 50;
  let fTargetSpeed =
    scrollActivity > 0.04
      ? Math.max(fBaseSpeed, fScrollSpeed * (0.65 + scrollActivity * 0.35))
      : fBaseSpeed;
  if (female.calmBoostTimer > 0) fTargetSpeed = Math.max(fTargetSpeed, 68);
  fTargetSpeed *= Math.max(0.65, speedScale);
  female.speed += (fTargetSpeed - female.speed) * (1 - Math.exp(-2.8 * dt));
  female.x += Math.cos(female.angle) * female.speed * dt;
  female.y += Math.sin(female.angle) * female.speed * dt;
  updateSharkSpine(female, dt, scrollActivity, speedScale);

  // Male shark (companion escort): tracks trailing/flanking formation beside the female
  male.escortPhase += dt * 0.18;
  male.escortSide = Math.sin(male.escortPhase) >= 0 ? 1 : -1;
  const trailDist = isMobile ? 92 : 128;
  const flankDist = (isMobile ? 54 : 74) * (0.65 + 0.35 * Math.abs(Math.sin(male.escortPhase * 0.8)));

  let mTargetX =
    female.x -
    Math.cos(female.angle) * trailDist -
    Math.sin(female.angle) * flankDist * male.escortSide;
  let mTargetY =
    female.y -
    Math.sin(female.angle) * trailDist +
    Math.cos(female.angle) * flankDist * male.escortSide;

  if (isScrollingDown) {
    mTargetY = Math.max(mTargetY, viewH * 0.56);
    mTargetY = Math.min(mTargetY, viewH * 0.80);
  } else if (isScrollingUp) {
    mTargetY = Math.max(viewH * 0.20, Math.min(mTargetY, viewH * 0.44));
  }

  let mSteerX = Math.cos(Math.atan2(mTargetY - male.y, mTargetX - male.x));
  let mSteerY = Math.sin(Math.atan2(mTargetY - male.y, mTargetX - male.x));

  // Keep graceful minimum separation (>= 92px desktop / >= 66px mobile)
  const sepMin = isMobile ? 66 : 92;
  const sdx = male.x - female.x;
  const sdy = male.y - female.y;
  const sDist = Math.hypot(sdx, sdy);
  if (sDist < sepMin && sDist > 1) {
    const push = ((sepMin - sDist) / sepMin) * 1.9;
    mSteerX += (sdx / sDist) * push;
    mSteerY += (sdy / sDist) * push;
  }

  if (male.x < pad) mSteerX += ((pad - male.x) / pad) * 2.2;
  if (male.x > viewW - pad) mSteerX -= ((male.x - (viewW - pad)) / pad) * 2.2;
  if (male.y < pad) mSteerY += ((pad - male.y) / pad) * 2.2;
  if (male.y > viewH - pad) mSteerY -= ((male.y - (viewH - pad)) / pad) * 2.2;

  const mTurnCap = (0.82 + scrollActivity * 1.0) * dt;
  const mDiff = wrapAngle(Math.atan2(mSteerY, mSteerX) - male.angle);
  const mApplied = Math.max(-mTurnCap, Math.min(mTurnCap, mDiff));
  male.angle += mApplied;
  male.turnRate += ((dt > 0.001 ? mApplied / dt : 0) - male.turnRate) * (1 - Math.exp(-5.0 * dt));

  const distToSlot = Math.hypot(mTargetX - male.x, mTargetY - male.y);
  const catchup = Math.min(28, distToSlot * 0.14);
  let mTargetSpeed =
    scrollActivity > 0.04
      ? Math.max(36, (85 + scrollActivity * 50) * (0.65 + scrollActivity * 0.35) + catchup * 0.35)
      : Math.min(54, 30 + catchup);
  if (male.calmBoostTimer > 0) mTargetSpeed = Math.max(mTargetSpeed, 72);
  mTargetSpeed *= Math.max(0.65, speedScale);
  male.speed += (mTargetSpeed - male.speed) * (1 - Math.exp(-3.0 * dt));
  male.x += Math.cos(male.angle) * male.speed * dt;
  male.y += Math.sin(male.angle) * male.speed * dt;
  updateSharkSpine(male, dt, scrollActivity, speedScale);
}

function getSharkNormals(shark: PondShark): { nx: number[]; ny: number[] } {
  const nx: number[] = new Array(SEGMENTS);
  const ny: number[] = new Array(SEGMENTS);
  for (let i = 0; i < SEGMENTS; i++) {
    const ax = i === 0 ? shark.renderX[0] : shark.renderX[i - 1];
    const ay = i === 0 ? shark.renderY[0] : shark.renderY[i - 1];
    const bx = i === SEGMENTS - 1 ? shark.renderX[i] : shark.renderX[i + 1];
    const by = i === SEGMENTS - 1 ? shark.renderY[i] : shark.renderY[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    nx[i] = dy / len;
    ny[i] = -dx / len;
  }
  return { nx, ny };
}

function traceSharkBody(
  ctx: CanvasRenderingContext2D,
  shark: PondShark,
  nx: number[],
  ny: number[],
  offsetX = 0,
  offsetY = 0,
  widthScale = 1
) {
  const lx: number[] = new Array(SEGMENTS);
  const ly: number[] = new Array(SEGMENTS);
  const rx: number[] = new Array(SEGMENTS);
  const ry: number[] = new Array(SEGMENTS);

  for (let i = 0; i < SEGMENTS; i++) {
    const w = shark.widthProfile[i] * widthScale;
    lx[i] = shark.renderX[i] + nx[i] * w + offsetX;
    ly[i] = shark.renderY[i] + ny[i] * w + offsetY;
    rx[i] = shark.renderX[i] - nx[i] * w + offsetX;
    ry[i] = shark.renderY[i] - ny[i] * w + offsetY;
  }

  const headX = Math.cos(shark.angle);
  const headY = Math.sin(shark.angle);
  const snoutX = shark.renderX[0] + headX * (shark.size * 0.085) + offsetX;
  const snoutY = shark.renderY[0] + headY * (shark.size * 0.085) + offsetY;

  ctx.beginPath();
  ctx.moveTo(snoutX, snoutY);
  ctx.quadraticCurveTo(lx[0], ly[0], lx[1], ly[1]);
  for (let i = 1; i < SEGMENTS - 1; i++) {
    ctx.quadraticCurveTo(lx[i], ly[i], (lx[i] + lx[i + 1]) * 0.5, (ly[i] + ly[i + 1]) * 0.5);
  }
  ctx.lineTo(lx[SEGMENTS - 1], ly[SEGMENTS - 1]);
  ctx.lineTo(rx[SEGMENTS - 1], ry[SEGMENTS - 1]);
  for (let i = SEGMENTS - 2; i >= 1; i--) {
    ctx.quadraticCurveTo(rx[i], ry[i], (rx[i] + rx[i + 1]) * 0.5, (ry[i] + ry[i + 1]) * 0.5);
  }
  ctx.quadraticCurveTo(rx[0], ry[0], snoutX, snoutY);
  ctx.closePath();
}

function drawScythePectorals(
  ctx: CanvasRenderingContext2D,
  shark: PondShark,
  nx: number[],
  ny: number[],
  isLight: boolean,
  offsetX = 0,
  offsetY = 0,
  shadowColor?: string
) {
  const isFemale = shark.sex === 'female';
  const finLen = shark.size * (isFemale ? 0.28 : 0.26);
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);

  for (const side of [-1, 1] as const) {
    const rootX = shark.renderX[3] + nx[3] * (shark.widthProfile[3] * 0.78 * side) + offsetX;
    const rootY = shark.renderY[3] + ny[3] * (shark.widthProfile[3] * 0.78 * side) + offsetY;
    const tipX = rootX + backX * (finLen * 0.62) + nx[3] * (finLen * 0.88 * side);
    const tipY = rootY + backY * (finLen * 0.62) + ny[3] * (finLen * 0.88 * side);
    const leadingCtrlX = rootX + backX * (finLen * 0.08) + nx[3] * (finLen * 0.64 * side);
    const leadingCtrlY = rootY + backY * (finLen * 0.08) + ny[3] * (finLen * 0.64 * side);
    const trailingCtrlX = rootX + backX * (finLen * 0.68) + nx[3] * (finLen * 0.34 * side);
    const trailingCtrlY = rootY + backY * (finLen * 0.68) + ny[3] * (finLen * 0.34 * side);
    const rearX = shark.renderX[5] + nx[5] * (shark.widthProfile[5] * 0.74 * side) + offsetX;
    const rearY = shark.renderY[5] + ny[5] * (shark.widthProfile[5] * 0.74 * side) + offsetY;

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(leadingCtrlX, leadingCtrlY, tipX, tipY);
    ctx.quadraticCurveTo(trailingCtrlX, trailingCtrlY, rearX, rearY);
    ctx.closePath();

    if (shadowColor) {
      ctx.fillStyle = shadowColor;
      ctx.fill();
    } else {
      ctx.fillStyle = isLight ? shark.palette.finLight : shark.palette.finDark;
      ctx.fill();
      ctx.strokeStyle = isLight ? shark.palette.finEdgeLight : shark.palette.finEdgeDark;
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }
  }
}

function drawSharkPelvicAndClaspers(
  ctx: CanvasRenderingContext2D,
  shark: PondShark,
  nx: number[],
  ny: number[],
  isLight: boolean
) {
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);
  const finLen = shark.size * 0.115;

  for (const side of [-1, 1] as const) {
    const rootX = shark.renderX[7] + nx[7] * (shark.widthProfile[7] * 0.78 * side);
    const rootY = shark.renderY[7] + ny[7] * (shark.widthProfile[7] * 0.78 * side);
    const tipX = rootX + backX * (finLen * 0.66) + nx[7] * (finLen * 0.76 * side);
    const tipY = rootY + backY * (finLen * 0.66) + ny[7] * (finLen * 0.76 * side);
    const rearX = shark.renderX[8] + nx[8] * (shark.widthProfile[8] * 0.72 * side);
    const rearY = shark.renderY[8] + ny[8] * (shark.widthProfile[8] * 0.72 * side);

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(
      rootX + backX * (finLen * 0.25) + nx[7] * (finLen * 0.65 * side),
      rootY + backY * (finLen * 0.25) + ny[7] * (finLen * 0.65 * side),
      tipX,
      tipY
    );
    ctx.lineTo(rearX, rearY);
    ctx.closePath();
    ctx.fillStyle = isLight ? shark.palette.finLight : shark.palette.finDark;
    ctx.fill();

    // Subtle biologically accurate paired pelvic claspers on the male shark
    if (shark.sex === 'male') {
      const clasperLen = shark.size * 0.068;
      const cStartX = shark.renderX[8] + nx[8] * (shark.widthProfile[8] * 0.56 * side);
      const cStartY = shark.renderY[8] + ny[8] * (shark.widthProfile[8] * 0.56 * side);
      ctx.beginPath();
      ctx.moveTo(cStartX, cStartY);
      ctx.lineTo(
        cStartX + backX * clasperLen + nx[8] * (clasperLen * 0.14 * side),
        cStartY + backY * clasperLen + ny[8] * (clasperLen * 0.14 * side)
      );
      ctx.strokeStyle = isLight ? shark.palette.finLight : shark.palette.finDark;
      ctx.lineWidth = Math.max(1.8, shark.size * 0.017);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
}

function drawHeterocercalTail(
  ctx: CanvasRenderingContext2D,
  shark: PondShark,
  nx: number[],
  ny: number[],
  isLight: boolean,
  offsetX = 0,
  offsetY = 0,
  shadowColor?: string
) {
  const baseIdx = SEGMENTS - 1;
  const prevIdx = SEGMENTS - 2;
  const dx = shark.renderX[baseIdx] - shark.renderX[prevIdx];
  const dy = shark.renderY[baseIdx] - shark.renderY[prevIdx];
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;

  const bx = shark.renderX[baseIdx] + offsetX;
  const by = shark.renderY[baseIdx] + offsetY;
  const whip = Math.sin(shark.swimPhase - 4.7) * (shark.tailAmp * 1.15);

  // Asymmetric shark tail: longer sweeping upper lobe + smaller lower lobe
  const upperLen = shark.size * 0.29;
  const upperSpread = shark.size * 0.165;
  const lowerLen = shark.size * 0.185;
  const lowerSpread = shark.size * 0.115;

  const uTipX = bx + tx * upperLen + nx[baseIdx] * (upperSpread + whip);
  const uTipY = by + ty * upperLen + ny[baseIdx] * (upperSpread + whip);
  const lTipX = bx + tx * lowerLen - nx[baseIdx] * (lowerSpread - whip);
  const lTipY = by + ty * lowerLen - ny[baseIdx] * (lowerSpread - whip);
  const notchX = bx + tx * (shark.size * 0.10) + nx[baseIdx] * (whip * 0.52);
  const notchY = by + ty * (shark.size * 0.10) + ny[baseIdx] * (whip * 0.52);

  ctx.beginPath();
  ctx.moveTo(bx + nx[baseIdx] * 1.6, by + ny[baseIdx] * 1.6);
  ctx.quadraticCurveTo(
    bx + tx * (upperLen * 0.42) + nx[baseIdx] * (upperSpread * 0.85 + whip * 0.35),
    by + ty * (upperLen * 0.42) + ny[baseIdx] * (upperSpread * 0.85 + whip * 0.35),
    uTipX,
    uTipY
  );
  ctx.quadraticCurveTo(notchX, notchY, lTipX, lTipY);
  ctx.quadraticCurveTo(
    bx + tx * (lowerLen * 0.40) - nx[baseIdx] * (lowerSpread * 0.85 - whip * 0.35),
    by + ty * (lowerLen * 0.40) - ny[baseIdx] * (lowerSpread * 0.85 - whip * 0.35),
    bx - nx[baseIdx] * 1.6,
    by - ny[baseIdx] * 1.6
  );
  ctx.closePath();

  if (shadowColor) {
    ctx.fillStyle = shadowColor;
    ctx.fill();
  } else {
    ctx.fillStyle = isLight ? shark.palette.finLight : shark.palette.finDark;
    ctx.fill();
    ctx.strokeStyle = isLight ? shark.palette.finEdgeLight : shark.palette.finEdgeDark;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
}

function drawShark(ctx: CanvasRenderingContext2D, shark: PondShark, isLight: boolean) {
  const { nx, ny } = getSharkNormals(shark);
  const baseAlpha = isLight ? 0.62 : 0.66;

  // Pass 1: Diffused 2-layer bottom cast shadow (zero shadowBlur)
  const shX = 20 * shark.depth;
  const shY = 28 * shark.depth;
  const outerShadow = isLight ? 'rgba(6, 42, 56, 0.08)' : 'rgba(2, 10, 16, 0.16)';
  const innerShadow = isLight ? 'rgba(6, 42, 56, 0.12)' : 'rgba(2, 10, 16, 0.26)';

  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.8;
  traceSharkBody(ctx, shark, nx, ny, shX + 2, shY + 2.5, 1.14);
  ctx.fillStyle = outerShadow;
  ctx.fill();
  traceSharkBody(ctx, shark, nx, ny, shX, shY, 0.96);
  ctx.fillStyle = innerShadow;
  ctx.fill();
  drawScythePectorals(ctx, shark, nx, ny, isLight, shX, shY, innerShadow);
  drawHeterocercalTail(ctx, shark, nx, ny, isLight, shX, shY, innerShadow);
  ctx.restore();

  // Pass 2: Scythe pectorals, pelvic fins (+ male claspers), asymmetric crescent tail
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawScythePectorals(ctx, shark, nx, ny, isLight);
  drawSharkPelvicAndClaspers(ctx, shark, nx, ny, isLight);
  drawHeterocercalTail(ctx, shark, nx, ny, isLight);

  // Pass 3: Countershaded hydrodynamic shark body
  traceSharkBody(ctx, shark, nx, ny);
  ctx.fillStyle = isLight ? shark.palette.dorsalLight : shark.palette.dorsalDark;
  ctx.fill();

  ctx.clip();
  // Subtle lighter flank rim countershading
  traceSharkBody(ctx, shark, nx, ny, 0, 0, 1.0);
  ctx.strokeStyle = isLight ? shark.palette.flankLight : shark.palette.flankDark;
  ctx.lineWidth = Math.max(4, shark.size * 0.068);
  ctx.stroke();

  // Soft dorsal sheen spine highlight
  ctx.beginPath();
  ctx.moveTo(shark.renderX[1], shark.renderY[1]);
  for (let i = 2; i <= 10; i++) {
    ctx.lineTo(shark.renderX[i], shark.renderY[i]);
  }
  ctx.strokeStyle = isLight ? 'rgba(216, 238, 246, 0.28)' : 'rgba(182, 222, 236, 0.24)';
  ctx.lineWidth = Math.max(3, shark.size * 0.048);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 5 faint curved gill slits behind head (seg 2.0 -> 3.0)
  ctx.strokeStyle = isLight ? shark.palette.gillLight : shark.palette.gillDark;
  ctx.lineWidth = Math.max(0.85, shark.size * 0.009);
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);
  for (let g = 0; g < 5; g++) {
    const f = 1.65 + g * 0.28;
    const i0 = Math.floor(f);
    const frac = f - i0;
    const gx = shark.renderX[i0] * (1 - frac) + shark.renderX[i0 + 1] * frac;
    const gy = shark.renderY[i0] * (1 - frac) + shark.renderY[i0 + 1] * frac;
    const gw = shark.widthProfile[i0] * 0.90;
    for (const side of [-1, 1] as const) {
      const sX = gx + nx[i0] * (gw * 0.56 * side);
      const sY = gy + ny[i0] * (gw * 0.56 * side);
      const eX = gx + nx[i0] * (gw * 0.98 * side) + backX * 2.2;
      const eY = gy + ny[i0] * (gw * 0.98 * side) + backY * 2.2;
      ctx.beginPath();
      ctx.moveTo(sX, sY);
      ctx.lineTo(eX, eY);
      ctx.stroke();
    }
  }

  // Deep-water veil tint so sharks sit realistically below koi & minnows
  ctx.fillStyle = isLight ? 'rgba(176, 220, 232, 0.24)' : 'rgba(10, 44, 62, 0.28)';
  ctx.fillRect(
    shark.x - shark.size * 1.4,
    shark.y - shark.size * 1.4,
    shark.size * 2.8,
    shark.size * 2.8
  );
  ctx.restore();

  // Pass 4: Swept-back triangular dorsal fin + tiny lateral eyes
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  const dFlex = Math.sin(shark.swimPhase - 2.2) * (shark.size * 0.015) + shark.turnRate * 3.0;
  ctx.beginPath();
  ctx.moveTo(shark.renderX[4], shark.renderY[4]);
  ctx.quadraticCurveTo(
    shark.renderX[5] + nx[5] * (dFlex * 0.8),
    shark.renderY[5] + ny[5] * (dFlex * 0.8),
    shark.renderX[6] + backX * (shark.size * 0.055) + nx[6] * (dFlex * 1.3),
    shark.renderY[6] + backY * (shark.size * 0.055) + ny[6] * (dFlex * 1.3)
  );
  ctx.quadraticCurveTo(
    shark.renderX[6] + nx[6] * (dFlex * 0.3),
    shark.renderY[6] + ny[6] * (dFlex * 0.3),
    shark.renderX[6],
    shark.renderY[6]
  );
  ctx.closePath();
  ctx.fillStyle = isLight ? shark.palette.finLight : shark.palette.finDark;
  ctx.fill();
  ctx.strokeStyle = isLight ? shark.palette.finEdgeLight : shark.palette.finEdgeDark;
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Lateral dark eyes
  ctx.fillStyle = shark.palette.eye;
  const eyeX = shark.renderX[1] * 0.45 + shark.renderX[2] * 0.55;
  const eyeY = shark.renderY[1] * 0.45 + shark.renderY[2] * 0.55;
  const eyeDist = shark.widthProfile[1] * 0.90;
  const eyeR = Math.max(1.2, shark.size * 0.012);
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(eyeX + nx[1] * (eyeDist * side), eyeY + ny[1] * (eyeDist * side), eyeR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSharkLayer(
  ctx: CanvasRenderingContext2D,
  sharks: PondShark[],
  isLight: boolean
) {
  // Draw slightly deeper male shark first, then female leader slightly above
  for (let i = sharks.length - 1; i >= 0; i--) {
    drawShark(ctx, sharks[i], isLight);
  }
}
