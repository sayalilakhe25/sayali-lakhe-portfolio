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
  sidePhase: number;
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
    finRootDark: string;
    finRootLight: string;
    finTipDark: string;
    finTipLight: string;
    gillDark: string;
    gillLight: string;
    eye: string;
  };
}

const SEGMENTS = 16;

// Authentic requiem/reef shark silhouette (rounded-pointed rostrum -> muscular pectoral girdle -> keeled peduncle)
const SHARK_WIDTH_WEIGHTS = [
  0.24, // rounded-pointed snout tip
  0.52, // rostrum
  0.76, // eye/spiracle zone
  0.94, // gill slits
  1.00, // muscular pectoral girdle
  0.96, // anterior dorsal trunk
  0.88, // mid trunk
  0.78, // posterior dorsal
  0.66, // pelvic region
  0.54, // rear trunk
  0.42, // lower body
  0.32, // pre-tail taper
  0.24, // tail stock
  0.17, // pre-caudal pit
  0.13, // caudal peduncle
  0.10, // fin root
];

// Shared bonded-couple lead-swapping state
let coupleTimer = 15.0;
let leaderIndex = 0; // 0 = female leads initially, swaps smoothly with male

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
  const size = isFemale ? (isMobile ? 108 : 156) : isMobile ? 94 : 134;
  const halfWidth = size * (isFemale ? 0.120 : 0.104);
  const segLen = size / (SEGMENTS - 1);

  const shark: PondShark = {
    sex,
    x,
    y,
    angle,
    turnRate: 0,
    speed: 36,
    size,
    depth: isFemale ? 0.66 : 0.72,
    swimPhase: isFemale ? 0.4 : 2.3,
    tailAmp: size * 0.072,
    wanderX: x + Math.cos(angle) * 260,
    wanderY: y + Math.sin(angle) * 140,
    wanderTimer: 4.5 + Math.random() * 3.0,
    sidePhase: isFemale ? 0.0 : Math.PI * 0.5,
    calmBoostTimer: 0,
    segBaseX: new Array(SEGMENTS).fill(0),
    segBaseY: new Array(SEGMENTS).fill(0),
    renderX: new Array(SEGMENTS).fill(0),
    renderY: new Array(SEGMENTS).fill(0),
    segLen,
    widthProfile: SHARK_WIDTH_WEIGHTS.map((w) => halfWidth * w),
    palette: isFemale
      ? {
          dorsalDark: '#487690',
          dorsalLight: '#2d5268',
          flankDark: '#8ab4ca',
          flankLight: '#60869b',
          finRootDark: 'rgba(84, 134, 160, 0.96)',
          finRootLight: 'rgba(46, 80, 102, 0.90)',
          // Crisp moonlit reef-shark fin tips in dark mode, natural shaded tips in light mode
          finTipDark: 'rgba(130, 178, 200, 0.56)',
          finTipLight: 'rgba(16, 34, 48, 0.34)',
          gillDark: 'rgba(10, 28, 42, 0.52)',
          gillLight: 'rgba(10, 26, 38, 0.32)',
          eye: 'rgba(8, 20, 28, 0.86)',
        }
      : {
          dorsalDark: '#56859e',
          dorsalLight: '#385e72',
          flankDark: '#9bc2d6',
          flankLight: '#7092a4',
          finRootDark: 'rgba(98, 148, 174, 0.95)',
          finRootLight: 'rgba(54, 88, 108, 0.88)',
          finTipDark: 'rgba(146, 192, 212, 0.58)',
          finTipLight: 'rgba(20, 40, 52, 0.34)',
          gillDark: 'rgba(10, 28, 42, 0.48)',
          gillLight: 'rgba(10, 26, 38, 0.30)',
          eye: 'rgba(8, 20, 28, 0.86)',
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
  coupleTimer = 14.0 + Math.random() * 6.0;
  leaderIndex = 0;

  // Bonded couple starting in graceful staggered side-by-side echelon formation
  const fx = viewW * (isMobile ? 0.50 : 0.48);
  const fy = viewH * 0.56;
  const startAngle = -0.14;
  const trail = isMobile ? 54 : 74;
  const flank = isMobile ? 42 : 58;

  const female = makeShark('female', fx, fy, startAngle, isMobile);
  const male = makeShark(
    'male',
    fx - Math.cos(startAngle) * trail - Math.sin(startAngle) * flank,
    fy - Math.sin(startAngle) * trail + Math.cos(startAngle) * flank,
    startAngle + 0.04,
    isMobile
  );
  return [female, male];
}

export function nudgeSharksOnClick(sharks: PondShark[], cx: number, cy: number) {
  for (const shark of sharks) {
    const dx = shark.x - cx;
    const dy = shark.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 130 && dist > 1) {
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
        viewW * (shark.sex === 'female' ? 0.46 : 0.36),
        viewH * (shark.sex === 'female' ? 0.50 : 0.62),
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
    // Muscular stiff anterior torso + fluid sweeping rear half
    const segStiff = i < 7 ? 0.58 : 0.34;
    backAngle += wrapAngle(idealBack - backAngle) * stiffness * segStiff;

    shark.segBaseX[i] = px + Math.cos(backAngle) * shark.segLen;
    shark.segBaseY[i] = py + Math.sin(backAngle) * shark.segLen;
    prevHeading = backAngle + Math.PI;
  }

  const phaseSpeed =
    (2.8 + scrollActivity * 3.8 + (shark.calmBoostTimer > 0 ? 1.4 : 0)) *
    Math.max(0.55, speedScale);
  shark.swimPhase += dt * phaseSpeed;

  const targetTailAmp =
    shark.size * (0.068 + scrollActivity * 0.052 + (shark.calmBoostTimer > 0 ? 0.022 : 0));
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
    const swayWeight = Math.pow(frac, 2.25);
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
  const absVel = Math.abs(scrollVel);
  const scrollActivity = Math.min(1, absVel / 750);
  const isScrollingDown = scrollVel > 25;
  const isScrollingUp = scrollVel < -25;
  const pad = isMobile ? 54 : 84;

  // Bonded couple periodically trades the lead (every 14–20s)
  coupleTimer -= dt;
  if (coupleTimer <= 0) {
    leaderIndex = leaderIndex === 0 ? 1 : 0;
    coupleTimer = 14.0 + Math.random() * 6.0;
    const nextLeader = sharks[leaderIndex];
    nextLeader.wanderX = viewW * (0.16 + Math.random() * 0.68);
    nextLeader.wanderY = viewH * (0.20 + Math.random() * 0.60);
    nextLeader.wanderTimer = 5.5 + Math.random() * 3.5;
  }

  const leader = sharks[leaderIndex];
  const partner = sharks[leaderIndex === 0 ? 1 : 0];

  // Partial water parallax drift so both sharks immediately follow vertical scroll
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

  // Leader carves majestic oceanic arcs & follows scroll direction
  leader.wanderTimer -= dt;
  if (
    leader.wanderTimer <= 0 ||
    Math.hypot(leader.wanderX - leader.x, leader.wanderY - leader.y) < 120
  ) {
    leader.wanderX = viewW * (0.14 + Math.random() * 0.72);
    leader.wanderY = viewH * (0.20 + Math.random() * 0.60);
    leader.wanderTimer = 5.0 + Math.random() * 4.5;
  }

  let lTargetX = leader.wanderX;
  let lTargetY = leader.wanderY;
  if (isScrollingDown) {
    lTargetY = viewH * 0.64;
  } else if (isScrollingUp) {
    lTargetY = viewH * 0.30;
  }

  let lSteerX = Math.cos(Math.atan2(lTargetY - leader.y, lTargetX - leader.x));
  let lSteerY = Math.sin(Math.atan2(lTargetY - leader.y, lTargetX - leader.x));

  if (leader.x < pad) lSteerX += ((pad - leader.x) / pad) * 2.3;
  if (leader.x > viewW - pad) lSteerX -= ((leader.x - (viewW - pad)) / pad) * 2.3;
  if (leader.y < pad) lSteerY += ((pad - leader.y) / pad) * 2.3;
  if (leader.y > viewH - pad) lSteerY -= ((leader.y - (viewH - pad)) / pad) * 2.3;

  const lTurnCap = (0.72 + scrollActivity * 0.95) * dt;
  const lDiff = wrapAngle(Math.atan2(lSteerY, lSteerX) - leader.angle);
  const lApplied = Math.max(-lTurnCap, Math.min(lTurnCap, lDiff));
  leader.angle += lApplied;
  leader.turnRate += ((dt > 0.001 ? lApplied / dt : 0) - leader.turnRate) * (1 - Math.exp(-5.0 * dt));

  const lBaseSpeed = 32 + (Math.sin(leader.swimPhase * 0.14) * 0.5 + 0.5) * 14;
  const scrollSpeed = 85 + scrollActivity * 50;
  let lTargetSpeed =
    scrollActivity > 0.04
      ? Math.max(lBaseSpeed, scrollSpeed * (0.65 + scrollActivity * 0.35))
      : lBaseSpeed;
  if (leader.calmBoostTimer > 0) lTargetSpeed = Math.max(lTargetSpeed, 68);
  lTargetSpeed *= Math.max(0.65, speedScale);

  leader.speed += (lTargetSpeed - leader.speed) * (1 - Math.exp(-2.8 * dt));
  leader.x += Math.cos(leader.angle) * leader.speed * dt;
  leader.y += Math.sin(leader.angle) * leader.speed * dt;
  updateSharkSpine(leader, dt, scrollActivity, speedScale);

  // Partner follows gracefully like a bonded couple in staggered side-by-side echelon
  partner.sidePhase += dt * 0.14;
  const sideSign = Math.sin(partner.sidePhase) >= 0 ? 1 : -1;
  const trailDist = isMobile ? 54 : 74;
  const flankDist = (isMobile ? 42 : 58) * (0.78 + 0.22 * Math.abs(Math.sin(partner.sidePhase)));

  let pTargetX =
    leader.x -
    Math.cos(leader.angle) * trailDist -
    Math.sin(leader.angle) * flankDist * sideSign;
  let pTargetY =
    leader.y -
    Math.sin(leader.angle) * trailDist +
    Math.cos(leader.angle) * flankDist * sideSign;

  if (isScrollingDown) {
    pTargetY = Math.max(viewH * 0.54, Math.min(viewH * 0.78, pTargetY));
  } else if (isScrollingUp) {
    pTargetY = Math.max(viewH * 0.22, Math.min(viewH * 0.46, pTargetY));
  }

  let pSteerX = Math.cos(Math.atan2(pTargetY - partner.y, pTargetX - partner.x));
  let pSteerY = Math.sin(Math.atan2(pTargetY - partner.y, pTargetX - partner.x));

  // Mirror leader heading subtly once close to the echelon slot for synchronized grace
  const distToSlot = Math.hypot(pTargetX - partner.x, pTargetY - partner.y);
  if (distToSlot < 110) {
    const syncWeight = (1 - distToSlot / 110) * 0.7;
    pSteerX += Math.cos(leader.angle) * syncWeight;
    pSteerY += Math.sin(leader.angle) * syncWeight;
  }

  // Smooth collision cushion so bodies never overlap
  const sepMin = isMobile ? 52 : 64;
  const sdx = partner.x - leader.x;
  const sdy = partner.y - leader.y;
  const sDist = Math.hypot(sdx, sdy);
  if (sDist < sepMin && sDist > 1) {
    const push = ((sepMin - sDist) / sepMin) * 2.1;
    pSteerX += (sdx / sDist) * push;
    pSteerY += (sdy / sDist) * push;
  }

  if (partner.x < pad) pSteerX += ((pad - partner.x) / pad) * 2.2;
  if (partner.x > viewW - pad) pSteerX -= ((partner.x - (viewW - pad)) / pad) * 2.2;
  if (partner.y < pad) pSteerY += ((pad - partner.y) / pad) * 2.2;
  if (partner.y > viewH - pad) pSteerY -= ((partner.y - (viewH - pad)) / pad) * 2.2;

  const pTurnCap = (0.86 + scrollActivity * 1.0) * dt;
  const pDiff = wrapAngle(Math.atan2(pSteerY, pSteerX) - partner.angle);
  const pApplied = Math.max(-pTurnCap, Math.min(pTurnCap, pDiff));
  partner.angle += pApplied;
  partner.turnRate += ((dt > 0.001 ? pApplied / dt : 0) - partner.turnRate) * (1 - Math.exp(-5.0 * dt));

  const catchup = Math.min(34, distToSlot * 0.22);
  let pTargetSpeed =
    scrollActivity > 0.04
      ? Math.max(lTargetSpeed * 0.92, scrollSpeed * (0.65 + scrollActivity * 0.35) + catchup * 0.25)
      : Math.min(58, lBaseSpeed * 0.92 + catchup);
  if (partner.calmBoostTimer > 0) pTargetSpeed = Math.max(pTargetSpeed, 72);
  pTargetSpeed *= Math.max(0.65, speedScale);

  partner.speed += (pTargetSpeed - partner.speed) * (1 - Math.exp(-3.2 * dt));
  partner.x += Math.cos(partner.angle) * partner.speed * dt;
  partner.y += Math.sin(partner.angle) * partner.speed * dt;
  updateSharkSpine(partner, dt, scrollActivity, speedScale);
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
  const snoutX = shark.renderX[0] + headX * (shark.size * 0.072) + offsetX;
  const snoutY = shark.renderY[0] + headY * (shark.size * 0.072) + offsetY;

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
  const finLen = shark.size * (isFemale ? 0.275 : 0.255);
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);

  for (const side of [-1, 1] as const) {
    const rootX = shark.renderX[4] + nx[4] * (shark.widthProfile[4] * 0.72 * side) + offsetX;
    const rootY = shark.renderY[4] + ny[4] * (shark.widthProfile[4] * 0.72 * side) + offsetY;
    const tipX = rootX + backX * (finLen * 0.64) + nx[4] * (finLen * 0.86 * side);
    const tipY = rootY + backY * (finLen * 0.64) + ny[4] * (finLen * 0.86 * side);
    const leadingCtrlX = rootX + backX * (finLen * 0.10) + nx[4] * (finLen * 0.62 * side);
    const leadingCtrlY = rootY + backY * (finLen * 0.10) + ny[4] * (finLen * 0.62 * side);
    const trailingCtrlX = rootX + backX * (finLen * 0.66) + nx[4] * (finLen * 0.30 * side);
    const trailingCtrlY = rootY + backY * (finLen * 0.66) + ny[4] * (finLen * 0.30 * side);
    const rearX = shark.renderX[6] + nx[6] * (shark.widthProfile[6] * 0.68 * side) + offsetX;
    const rearY = shark.renderY[6] + ny[6] * (shark.widthProfile[6] * 0.68 * side) + offsetY;

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(leadingCtrlX, leadingCtrlY, tipX, tipY);
    ctx.quadraticCurveTo(trailingCtrlX, trailingCtrlY, rearX, rearY);
    ctx.closePath();

    if (shadowColor) {
      ctx.fillStyle = shadowColor;
      ctx.fill();
    } else {
      const grad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
      grad.addColorStop(0, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
      grad.addColorStop(0.75, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
      grad.addColorStop(1, isLight ? shark.palette.finTipLight : shark.palette.finTipDark);
      ctx.fillStyle = grad;
      ctx.fill();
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
  const finLen = shark.size * 0.105;

  for (const side of [-1, 1] as const) {
    const rootX = shark.renderX[8] + nx[8] * (shark.widthProfile[8] * 0.72 * side);
    const rootY = shark.renderY[8] + ny[8] * (shark.widthProfile[8] * 0.72 * side);
    const tipX = rootX + backX * (finLen * 0.68) + nx[8] * (finLen * 0.72 * side);
    const tipY = rootY + backY * (finLen * 0.68) + ny[8] * (finLen * 0.72 * side);
    const rearX = shark.renderX[9] + nx[9] * (shark.widthProfile[9] * 0.66 * side);
    const rearY = shark.renderY[9] + ny[9] * (shark.widthProfile[9] * 0.66 * side);

    const grad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
    grad.addColorStop(0, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
    grad.addColorStop(1, isLight ? shark.palette.finTipLight : shark.palette.finTipDark);

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(
      rootX + backX * (finLen * 0.25) + nx[8] * (finLen * 0.62 * side),
      rootY + backY * (finLen * 0.25) + ny[8] * (finLen * 0.62 * side),
      tipX,
      tipY
    );
    ctx.lineTo(rearX, rearY);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle biologically accurate paired pelvic claspers on the male shark
    if (shark.sex === 'male') {
      const clasperLen = shark.size * 0.062;
      const cStartX = shark.renderX[9] + nx[9] * (shark.widthProfile[9] * 0.54 * side);
      const cStartY = shark.renderY[9] + ny[9] * (shark.widthProfile[9] * 0.54 * side);
      ctx.beginPath();
      ctx.moveTo(cStartX, cStartY);
      ctx.lineTo(
        cStartX + backX * clasperLen + nx[9] * (clasperLen * 0.12 * side),
        cStartY + backY * clasperLen + ny[9] * (clasperLen * 0.12 * side)
      );
      ctx.strokeStyle = isLight ? shark.palette.finRootLight : shark.palette.finRootDark;
      ctx.lineWidth = Math.max(1.5, shark.size * 0.015);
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
  const whip = Math.sin(shark.swimPhase - 4.7) * (shark.tailAmp * 0.70);

  const upperLen = shark.size * 0.28;
  const upperSpread = shark.size * 0.115;
  const lowerLen = shark.size * 0.175;
  const lowerSpread = shark.size * 0.075;

  const uTipX = bx + tx * upperLen + nx[baseIdx] * (upperSpread + whip);
  const uTipY = by + ty * upperLen + ny[baseIdx] * (upperSpread + whip);
  const lTipX = bx + tx * lowerLen - nx[baseIdx] * (lowerSpread - whip);
  const lTipY = by + ty * lowerLen - ny[baseIdx] * (lowerSpread - whip);
  const notchX = bx + tx * (shark.size * 0.095) + nx[baseIdx] * (whip * 0.5);
  const notchY = by + ty * (shark.size * 0.095) + ny[baseIdx] * (whip * 0.5);

  ctx.beginPath();
  ctx.moveTo(bx + nx[baseIdx] * 1.4, by + ny[baseIdx] * 1.4);
  ctx.quadraticCurveTo(
    bx + tx * (upperLen * 0.44) + nx[baseIdx] * (upperSpread * 0.8 + whip * 0.3),
    by + ty * (upperLen * 0.44) + ny[baseIdx] * (upperSpread * 0.8 + whip * 0.3),
    uTipX,
    uTipY
  );
  ctx.quadraticCurveTo(notchX, notchY, lTipX, lTipY);
  ctx.quadraticCurveTo(
    bx + tx * (lowerLen * 0.42) - nx[baseIdx] * (lowerSpread * 0.8 - whip * 0.3),
    by + ty * (lowerLen * 0.42) - ny[baseIdx] * (lowerSpread * 0.8 - whip * 0.3),
    bx - nx[baseIdx] * 1.4,
    by - ny[baseIdx] * 1.4
  );
  ctx.closePath();

  if (shadowColor) {
    ctx.fillStyle = shadowColor;
    ctx.fill();
  } else {
    const grad = ctx.createLinearGradient(bx, by, bx + tx * upperLen, by + ty * upperLen);
    grad.addColorStop(0, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
    grad.addColorStop(0.75, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
    grad.addColorStop(1, isLight ? shark.palette.finTipLight : shark.palette.finTipDark);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

function drawShark(ctx: CanvasRenderingContext2D, shark: PondShark, timeSec: number, isLight: boolean) {
  const { nx, ny } = getSharkNormals(shark);
  const baseAlpha = isLight ? 0.66 : 0.90;

  // Pass 1: Diffused 2-layer bottom cast shadow (zero shadowBlur)
  const shX = 20 * shark.depth;
  const shY = 28 * shark.depth;
  const outerShadow = isLight ? 'rgba(6, 42, 58, 0.08)' : 'rgba(2, 10, 18, 0.16)';
  const innerShadow = isLight ? 'rgba(6, 42, 58, 0.14)' : 'rgba(2, 10, 18, 0.28)';

  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.78;
  traceSharkBody(ctx, shark, nx, ny, shX + 2, shY + 2.5, 1.14);
  ctx.fillStyle = outerShadow;
  ctx.fill();
  traceSharkBody(ctx, shark, nx, ny, shX, shY, 0.96);
  ctx.fillStyle = innerShadow;
  ctx.fill();
  drawScythePectorals(ctx, shark, nx, ny, isLight, shX, shY, innerShadow);
  drawHeterocercalTail(ctx, shark, nx, ny, isLight, shX, shY, innerShadow);
  ctx.restore();

  // Pass 2: Seamless reef-shark-tipped pectorals, pelvic fins (+ male claspers), crescent tail
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawScythePectorals(ctx, shark, nx, ny, isLight);
  drawSharkPelvicAndClaspers(ctx, shark, nx, ny, isLight);
  drawHeterocercalTail(ctx, shark, nx, ny, isLight);

  // Pass 3: Seamless transverse countershaded body
  traceSharkBody(ctx, shark, nx, ny);
  const midX = shark.renderX[5];
  const midY = shark.renderY[5];
  const span = shark.widthProfile[4] * 1.12;
  const bodyGrad = ctx.createLinearGradient(
    midX + nx[5] * span,
    midY + ny[5] * span,
    midX - nx[5] * span,
    midY - ny[5] * span
  );
  bodyGrad.addColorStop(0, isLight ? shark.palette.flankLight : shark.palette.flankDark);
  bodyGrad.addColorStop(0.5, isLight ? shark.palette.dorsalLight : shark.palette.dorsalDark);
  bodyGrad.addColorStop(1, isLight ? shark.palette.flankLight : shark.palette.flankDark);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.clip();
  // Subtle moonlit rim highlight along body contour in dark mode for crisp underwater separation
  if (!isLight) {
    traceSharkBody(ctx, shark, nx, ny, 0, 0, 1.0);
    ctx.strokeStyle = 'rgba(182, 232, 250, 0.30)';
    ctx.lineWidth = Math.max(1.6, shark.size * 0.016);
    ctx.stroke();
  }

  // Soft wet dorsal caustic light sheen along spine
  const causticShift = Math.sin(timeSec * 1.15 + shark.swimPhase * 0.15) * 0.06;
  ctx.beginPath();
  ctx.moveTo(shark.renderX[0], shark.renderY[0]);
  for (let i = 1; i <= 12; i++) {
    ctx.lineTo(shark.renderX[i], shark.renderY[i]);
  }
  ctx.strokeStyle = isLight
    ? `rgba(218, 242, 250, ${(0.22 + causticShift).toFixed(3)})`
    : `rgba(196, 238, 255, ${(0.34 + causticShift).toFixed(3)})`;
  ctx.lineWidth = Math.max(3.5, shark.size * 0.056);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Ultra-subtle recessed gill slits behind eye zone (seg 2.1 -> 3.4)
  ctx.strokeStyle = isLight ? shark.palette.gillLight : shark.palette.gillDark;
  ctx.lineWidth = Math.max(0.7, shark.size * 0.0072);
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);
  for (let g = 0; g < 5; g++) {
    const f = 2.0 + g * 0.28;
    const i0 = Math.floor(f);
    const frac = f - i0;
    const gx = shark.renderX[i0] * (1 - frac) + shark.renderX[i0 + 1] * frac;
    const gy = shark.renderY[i0] * (1 - frac) + shark.renderY[i0 + 1] * frac;
    const gw = shark.widthProfile[i0] * 0.86;
    for (const side of [-1, 1] as const) {
      const sX = gx + nx[i0] * (gw * 0.62 * side);
      const sY = gy + ny[i0] * (gw * 0.62 * side);
      const eX = gx + nx[i0] * (gw * 0.94 * side) + backX * 1.8;
      const eY = gy + ny[i0] * (gw * 0.94 * side) + backY * 1.8;
      ctx.beginPath();
      ctx.moveTo(sX, sY);
      ctx.lineTo(eX, eY);
      ctx.stroke();
    }
  }

  // Deep-ocean veil tint (lighter in dark mode so sharks remain crisp & clearly visible)
  ctx.fillStyle = isLight ? 'rgba(164, 218, 236, 0.22)' : 'rgba(18, 68, 96, 0.08)';
  ctx.fillRect(shark.x - shark.size * 1.4, shark.y - shark.size * 1.4, shark.size * 2.8, shark.size * 2.8);
  ctx.restore();

  // Pass 4: Banking 1st dorsal fin + subtle shadow + smaller 2nd dorsal fin + small eyes
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  const dFlex = Math.sin(shark.swimPhase - 2.2) * (shark.size * 0.015) + shark.turnRate * 2.6;

  // Soft dorsal shadow on body
  ctx.beginPath();
  ctx.moveTo(shark.renderX[5] + 2, shark.renderY[5] + 2);
  ctx.quadraticCurveTo(
    shark.renderX[6] + nx[6] * (dFlex * 0.8) + 2,
    shark.renderY[6] + ny[6] * (dFlex * 0.8) + 2,
    shark.renderX[7] + backX * (shark.size * 0.056) + nx[7] * (dFlex * 1.2) + 2,
    shark.renderY[7] + backY * (shark.size * 0.056) + ny[7] * (dFlex * 1.2) + 2
  );
  ctx.lineTo(shark.renderX[7] + 2, shark.renderY[7] + 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(4, 16, 26, 0.24)';
  ctx.fill();

  const dTipX = shark.renderX[7] + backX * (shark.size * 0.054) + nx[7] * (dFlex * 1.2);
  const dTipY = shark.renderY[7] + backY * (shark.size * 0.054) + ny[7] * (dFlex * 1.2);
  const dGrad = ctx.createLinearGradient(shark.renderX[5], shark.renderY[5], dTipX, dTipY);
  dGrad.addColorStop(0, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
  dGrad.addColorStop(1, isLight ? shark.palette.finTipLight : shark.palette.finTipDark);

  ctx.beginPath();
  ctx.moveTo(shark.renderX[5], shark.renderY[5]);
  ctx.quadraticCurveTo(
    shark.renderX[6] + nx[6] * (dFlex * 0.8),
    shark.renderY[6] + ny[6] * (dFlex * 0.8),
    dTipX,
    dTipY
  );
  ctx.quadraticCurveTo(
    shark.renderX[7] + nx[7] * (dFlex * 0.25),
    shark.renderY[7] + ny[7] * (dFlex * 0.25),
    shark.renderX[7],
    shark.renderY[7]
  );
  ctx.closePath();
  ctx.fillStyle = dGrad;
  ctx.fill();

  // Authentic smaller 2nd dorsal fin near seg 11–12
  const d2Flex = Math.sin(shark.swimPhase - 3.6) * (shark.size * 0.012);
  ctx.beginPath();
  ctx.moveTo(shark.renderX[11], shark.renderY[11]);
  ctx.lineTo(
    shark.renderX[12] + backX * (shark.size * 0.025) + nx[12] * d2Flex,
    shark.renderY[12] + backY * (shark.size * 0.025) + ny[12] * d2Flex
  );
  ctx.lineTo(shark.renderX[12], shark.renderY[12]);
  ctx.closePath();
  ctx.fill();

  // Small recessed lateral eyes
  ctx.fillStyle = shark.palette.eye;
  const eyeX = shark.renderX[1] * 0.35 + shark.renderX[2] * 0.65;
  const eyeY = shark.renderY[1] * 0.35 + shark.renderY[2] * 0.65;
  const eyeDist = shark.widthProfile[2] * 0.88;
  const eyeR = Math.max(1.0, shark.size * 0.010);
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(eyeX + nx[2] * (eyeDist * side), eyeY + ny[2] * (eyeDist * side), eyeR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSharkLayer(
  ctx: CanvasRenderingContext2D,
  sharks: PondShark[],
  timeSec: number,
  isLight: boolean
) {
  for (let i = sharks.length - 1; i >= 0; i--) {
    drawShark(ctx, sharks[i], timeSec, isLight);
  }
}
