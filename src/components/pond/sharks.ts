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
  lanePhase: number;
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

const SEGMENTS = 14;

const SHARK_WIDTH_WEIGHTS = [
  0.20, // sleek pointed snout
  0.54, // rostrum widening
  0.84, // gill region
  1.00, // muscular shoulders
  0.96, // anterior dorsal trunk
  0.87, // mid trunk
  0.74, // posterior dorsal
  0.60, // pelvic region
  0.46, // rear taper
  0.34, // lower body
  0.24, // tail stock
  0.17, // pre-caudal pit
  0.13, // caudal peduncle
  0.10, // tail fin root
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
  const size = isFemale ? (isMobile ? 104 : 146) : isMobile ? 90 : 126;
  const halfWidth = size * (isFemale ? 0.118 : 0.102);
  const segLen = size / (SEGMENTS - 1);

  const shark: PondShark = {
    sex,
    x,
    y,
    angle,
    turnRate: 0,
    speed: 36,
    size,
    depth: isFemale ? 0.68 : 0.75,
    swimPhase: isFemale ? 0.4 : 2.9,
    tailAmp: size * 0.072,
    wanderX: x + Math.cos(angle) * 260,
    wanderY: y + Math.sin(angle) * 140,
    wanderTimer: 4.0 + Math.random() * 3.0,
    lanePhase: isFemale ? 0.0 : Math.PI,
    calmBoostTimer: 0,
    segBaseX: new Array(SEGMENTS).fill(0),
    segBaseY: new Array(SEGMENTS).fill(0),
    renderX: new Array(SEGMENTS).fill(0),
    renderY: new Array(SEGMENTS).fill(0),
    segLen,
    widthProfile: SHARK_WIDTH_WEIGHTS.map((w) => halfWidth * w),
    palette: isFemale
      ? {
          dorsalDark: '#29495c',
          dorsalLight: '#34576b',
          flankDark: '#527386',
          flankLight: '#66889b',
          finRootDark: 'rgba(38, 68, 86, 0.92)',
          finRootLight: 'rgba(48, 82, 102, 0.90)',
          finTipDark: 'rgba(18, 38, 52, 0.24)',
          finTipLight: 'rgba(28, 56, 74, 0.22)',
          gillDark: 'rgba(8, 22, 32, 0.34)',
          gillLight: 'rgba(12, 30, 42, 0.32)',
          eye: 'rgba(8, 20, 28, 0.72)',
        }
      : {
          dorsalDark: '#355364',
          dorsalLight: '#426476',
          flankDark: '#628192',
          flankLight: '#7695a6',
          finRootDark: 'rgba(48, 76, 92, 0.90)',
          finRootLight: 'rgba(58, 90, 108, 0.88)',
          finTipDark: 'rgba(22, 42, 54, 0.24)',
          finTipLight: 'rgba(34, 62, 78, 0.22)',
          gillDark: 'rgba(8, 22, 32, 0.32)',
          gillLight: 'rgba(12, 30, 42, 0.30)',
          eye: 'rgba(8, 20, 28, 0.72)',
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
  // Start both sharks in wide separate lanes (never tailgating)
  const female = makeShark('female', viewW * 0.30, viewH * 0.56, -0.15, isMobile);
  const male = makeShark('male', viewW * 0.74, viewH * 0.42, Math.PI + 0.22, isMobile);
  return [female, male];
}

export function nudgeSharksOnClick(sharks: PondShark[], cx: number, cy: number) {
  for (const shark of sharks) {
    const dx = shark.x - cx;
    const dy = shark.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 130 && dist > 1) {
      const away = Math.atan2(dy, dx);
      shark.angle += wrapAngle(away - shark.angle) * 0.24;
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
        viewW * (shark.sex === 'female' ? 0.30 : 0.72),
        viewH * (shark.sex === 'female' ? 0.48 : 0.62),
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
    const segStiff = i < 6 ? 0.56 : 0.34;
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
  const sepMin = isMobile ? 140 : 220;
  const pad = isMobile ? 56 : 86;

  // Partial water parallax drift so both sharks respond immediately to scroll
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

  // Independent wide cruise lanes (swap gently over time) so sharks never tailgate
  for (let i = 0; i < sharks.length; i++) {
    const shark = sharks[i];
    const other = sharks[i === 0 ? 1 : 0];
    shark.lanePhase += dt * 0.045;
    const preferRight = Math.sin(shark.lanePhase) >= 0;

    shark.wanderTimer -= dt;
    const nearTarget = Math.hypot(shark.wanderX - shark.x, shark.wanderY - shark.y) < 120;
    if (shark.wanderTimer <= 0 || nearTarget) {
      const minX = preferRight ? 0.44 : 0.14;
      const maxX = preferRight ? 0.86 : 0.56;
      shark.wanderX = viewW * (minX + Math.random() * (maxX - minX));
      shark.wanderY = viewH * (0.18 + Math.random() * 0.64);
      shark.wanderTimer = 5.5 + Math.random() * 4.5;
    }

    let targetX = shark.wanderX;
    let targetY = shark.wanderY;

    if (isScrollingDown) {
      targetY = viewH * (shark.sex === 'female' ? 0.64 : 0.72);
      targetX = shark.wanderX;
    } else if (isScrollingUp) {
      targetY = viewH * (shark.sex === 'female' ? 0.28 : 0.36);
      targetX = shark.wanderX;
    }

    let steerX = Math.cos(Math.atan2(targetY - shark.y, targetX - shark.x));
    let steerY = Math.sin(Math.atan2(targetY - shark.y, targetX - shark.x));

    // Strong smooth separation so male & female stay in distinct independent water
    const sdx = shark.x - other.x;
    const sdy = shark.y - other.y;
    const sDist = Math.hypot(sdx, sdy);
    if (sDist < sepMin && sDist > 1) {
      const push = ((sepMin - sDist) / sepMin) * 2.4;
      steerX += (sdx / sDist) * push;
      steerY += (sdy / sDist) * push;
    }

    if (shark.x < pad) steerX += ((pad - shark.x) / pad) * 2.3;
    if (shark.x > viewW - pad) steerX -= ((shark.x - (viewW - pad)) / pad) * 2.3;
    if (shark.y < pad) steerY += ((pad - shark.y) / pad) * 2.3;
    if (shark.y > viewH - pad) steerY -= ((shark.y - (viewH - pad)) / pad) * 2.3;

    const turnCap = ((shark.sex === 'female' ? 0.72 : 0.78) + scrollActivity * 0.95) * dt;
    const diff = wrapAngle(Math.atan2(steerY, steerX) - shark.angle);
    const applied = Math.max(-turnCap, Math.min(turnCap, diff));
    shark.angle += applied;
    shark.turnRate += ((dt > 0.001 ? applied / dt : 0) - shark.turnRate) * (1 - Math.exp(-5.0 * dt));

    const baseSpeed =
      (shark.sex === 'female' ? 30 : 34) + (Math.sin(shark.swimPhase * 0.14) * 0.5 + 0.5) * 14;
    const scrollSpeed = 85 + scrollActivity * 50;
    let targetSpeed =
      scrollActivity > 0.04
        ? Math.max(baseSpeed, scrollSpeed * (0.65 + scrollActivity * 0.35))
        : baseSpeed;
    if (shark.calmBoostTimer > 0) targetSpeed = Math.max(targetSpeed, 68);
    targetSpeed *= Math.max(0.65, speedScale);

    shark.speed += (targetSpeed - shark.speed) * (1 - Math.exp(-2.8 * dt));
    shark.x += Math.cos(shark.angle) * shark.speed * dt;
    shark.y += Math.sin(shark.angle) * shark.speed * dt;
    updateSharkSpine(shark, dt, scrollActivity, speedScale);
  }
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
  const snoutX = shark.renderX[0] + headX * (shark.size * 0.088) + offsetX;
  const snoutY = shark.renderY[0] + headY * (shark.size * 0.088) + offsetY;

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
  const finLen = shark.size * (isFemale ? 0.27 : 0.25);
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);

  for (const side of [-1, 1] as const) {
    const rootX = shark.renderX[3] + nx[3] * (shark.widthProfile[3] * 0.74 * side) + offsetX;
    const rootY = shark.renderY[3] + ny[3] * (shark.widthProfile[3] * 0.74 * side) + offsetY;
    const tipX = rootX + backX * (finLen * 0.64) + nx[3] * (finLen * 0.86 * side);
    const tipY = rootY + backY * (finLen * 0.64) + ny[3] * (finLen * 0.86 * side);
    const leadingCtrlX = rootX + backX * (finLen * 0.10) + nx[3] * (finLen * 0.62 * side);
    const leadingCtrlY = rootY + backY * (finLen * 0.10) + ny[3] * (finLen * 0.62 * side);
    const trailingCtrlX = rootX + backX * (finLen * 0.66) + nx[3] * (finLen * 0.30 * side);
    const trailingCtrlY = rootY + backY * (finLen * 0.66) + ny[3] * (finLen * 0.30 * side);
    const rearX = shark.renderX[5] + nx[5] * (shark.widthProfile[5] * 0.70 * side) + offsetX;
    const rearY = shark.renderY[5] + ny[5] * (shark.widthProfile[5] * 0.70 * side) + offsetY;

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(leadingCtrlX, leadingCtrlY, tipX, tipY);
    ctx.quadraticCurveTo(trailingCtrlX, trailingCtrlY, rearX, rearY);
    ctx.closePath();

    if (shadowColor) {
      ctx.fillStyle = shadowColor;
      ctx.fill();
    } else {
      // Seamless root-to-tip gradient with ZERO cartoon outline stroke
      const grad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
      grad.addColorStop(0, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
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
    const rootX = shark.renderX[7] + nx[7] * (shark.widthProfile[7] * 0.74 * side);
    const rootY = shark.renderY[7] + ny[7] * (shark.widthProfile[7] * 0.74 * side);
    const tipX = rootX + backX * (finLen * 0.68) + nx[7] * (finLen * 0.72 * side);
    const tipY = rootY + backY * (finLen * 0.68) + ny[7] * (finLen * 0.72 * side);
    const rearX = shark.renderX[8] + nx[8] * (shark.widthProfile[8] * 0.68 * side);
    const rearY = shark.renderY[8] + ny[8] * (shark.widthProfile[8] * 0.68 * side);

    const grad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
    grad.addColorStop(0, isLight ? shark.palette.finRootLight : shark.palette.finRootDark);
    grad.addColorStop(1, isLight ? shark.palette.finTipLight : shark.palette.finTipDark);

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(
      rootX + backX * (finLen * 0.25) + nx[7] * (finLen * 0.62 * side),
      rootY + backY * (finLen * 0.25) + ny[7] * (finLen * 0.62 * side),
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
      const cStartX = shark.renderX[8] + nx[8] * (shark.widthProfile[8] * 0.54 * side);
      const cStartY = shark.renderY[8] + ny[8] * (shark.widthProfile[8] * 0.54 * side);
      ctx.beginPath();
      ctx.moveTo(cStartX, cStartY);
      ctx.lineTo(
        cStartX + backX * clasperLen + nx[8] * (clasperLen * 0.12 * side),
        cStartY + backY * clasperLen + ny[8] * (clasperLen * 0.12 * side)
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
  const whip = Math.sin(shark.swimPhase - 4.7) * (shark.tailAmp * 0.72);

  // Sleeker realistic heterocercal crescent tail proportions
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
    grad.addColorStop(1, isLight ? shark.palette.finTipLight : shark.palette.finTipDark);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

function drawShark(ctx: CanvasRenderingContext2D, shark: PondShark, isLight: boolean) {
  const { nx, ny } = getSharkNormals(shark);
  const baseAlpha = isLight ? 0.64 : 0.68;

  // Pass 1: Diffused 2-layer bottom cast shadow (zero shadowBlur)
  const shX = 20 * shark.depth;
  const shY = 28 * shark.depth;
  const outerShadow = isLight ? 'rgba(6, 42, 56, 0.08)' : 'rgba(2, 10, 16, 0.16)';
  const innerShadow = isLight ? 'rgba(6, 42, 56, 0.13)' : 'rgba(2, 10, 16, 0.28)';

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

  // Pass 2: Seamless gradient pectoral fins, pelvic fins (+ male claspers), crescent tail
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawScythePectorals(ctx, shark, nx, ny, isLight);
  drawSharkPelvicAndClaspers(ctx, shark, nx, ny, isLight);
  drawHeterocercalTail(ctx, shark, nx, ny, isLight);

  // Pass 3: Seamless transverse countershaded shark body (no harsh outline!)
  traceSharkBody(ctx, shark, nx, ny);
  const midX = shark.renderX[4];
  const midY = shark.renderY[4];
  const span = shark.widthProfile[3] * 1.1;
  const bodyGrad = ctx.createLinearGradient(
    midX + nx[4] * span,
    midY + ny[4] * span,
    midX - nx[4] * span,
    midY - ny[4] * span
  );
  bodyGrad.addColorStop(0, isLight ? shark.palette.flankLight : shark.palette.flankDark);
  bodyGrad.addColorStop(0.5, isLight ? shark.palette.dorsalLight : shark.palette.dorsalDark);
  bodyGrad.addColorStop(1, isLight ? shark.palette.flankLight : shark.palette.flankDark);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.clip();
  // Soft translucent dorsal highlight along the upper spine
  ctx.beginPath();
  ctx.moveTo(shark.renderX[0], shark.renderY[0]);
  for (let i = 1; i <= 11; i++) {
    ctx.lineTo(shark.renderX[i], shark.renderY[i]);
  }
  ctx.strokeStyle = isLight ? 'rgba(216, 236, 244, 0.22)' : 'rgba(164, 206, 222, 0.18)';
  ctx.lineWidth = Math.max(3.5, shark.size * 0.056);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Ultra-subtle recessed gill shadow arcs tucked inside the flank
  ctx.strokeStyle = isLight ? shark.palette.gillLight : shark.palette.gillDark;
  ctx.lineWidth = Math.max(0.7, shark.size * 0.0075);
  const backX = -Math.cos(shark.angle);
  const backY = -Math.sin(shark.angle);
  for (let g = 0; g < 5; g++) {
    const f = 1.65 + g * 0.27;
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

  // Deep-water veil tint so sharks sit naturally below koi & minnows
  ctx.fillStyle = isLight ? 'rgba(176, 220, 232, 0.24)' : 'rgba(10, 44, 62, 0.26)';
  ctx.fillRect(
    shark.x - shark.size * 1.4,
    shark.y - shark.size * 1.4,
    shark.size * 2.8,
    shark.size * 2.8
  );
  ctx.restore();

  // Pass 4: Subtle dorsal shadow + streamlined 1st & 2nd dorsal fins (zero outline!)
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  const dFlex = Math.sin(shark.swimPhase - 2.2) * (shark.size * 0.014) + shark.turnRate * 2.4;

  // Soft shadow cast onto body beside 1st dorsal fin
  ctx.beginPath();
  ctx.moveTo(shark.renderX[4] + 2, shark.renderY[4] + 2);
  ctx.quadraticCurveTo(
    shark.renderX[5] + nx[5] * (dFlex * 0.8) + 2,
    shark.renderY[5] + ny[5] * (dFlex * 0.8) + 2,
    shark.renderX[6] + backX * (shark.size * 0.056) + nx[6] * (dFlex * 1.2) + 2,
    shark.renderY[6] + backY * (shark.size * 0.056) + ny[6] * (dFlex * 1.2) + 2
  );
  ctx.lineTo(shark.renderX[6] + 2, shark.renderY[6] + 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(4, 16, 24, 0.22)';
  ctx.fill();

  // 1st dorsal fin
  ctx.beginPath();
  ctx.moveTo(shark.renderX[4], shark.renderY[4]);
  ctx.quadraticCurveTo(
    shark.renderX[5] + nx[5] * (dFlex * 0.8),
    shark.renderY[5] + ny[5] * (dFlex * 0.8),
    shark.renderX[6] + backX * (shark.size * 0.052) + nx[6] * (dFlex * 1.2),
    shark.renderY[6] + backY * (shark.size * 0.052) + ny[6] * (dFlex * 1.2)
  );
  ctx.quadraticCurveTo(
    shark.renderX[6] + nx[6] * (dFlex * 0.25),
    shark.renderY[6] + ny[6] * (dFlex * 0.25),
    shark.renderX[6],
    shark.renderY[6]
  );
  ctx.closePath();
  ctx.fillStyle = isLight ? shark.palette.finRootLight : shark.palette.finRootDark;
  ctx.fill();

  // Authentic smaller 2nd dorsal fin near tail stock (seg 10)
  const d2Flex = Math.sin(shark.swimPhase - 3.6) * (shark.size * 0.012);
  ctx.beginPath();
  ctx.moveTo(shark.renderX[9], shark.renderY[9]);
  ctx.lineTo(
    shark.renderX[10] + backX * (shark.size * 0.025) + nx[10] * d2Flex,
    shark.renderY[10] + backY * (shark.size * 0.025) + ny[10] * d2Flex
  );
  ctx.lineTo(shark.renderX[10], shark.renderY[10]);
  ctx.closePath();
  ctx.fill();

  // Small recessed lateral eyes
  ctx.fillStyle = shark.palette.eye;
  const eyeX = shark.renderX[1] * 0.45 + shark.renderX[2] * 0.55;
  const eyeY = shark.renderY[1] * 0.45 + shark.renderY[2] * 0.55;
  const eyeDist = shark.widthProfile[1] * 0.88;
  const eyeR = Math.max(1.0, shark.size * 0.010);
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
  for (let i = sharks.length - 1; i >= 0; i--) {
    drawShark(ctx, sharks[i], isLight);
  }
}
