import { useEffect, useRef } from 'react';
import { PondTheme } from '../hooks/useTheme';

interface PondFishCanvasProps {
  theme: PondTheme;
  reducedMotion: boolean;
  calmWater: boolean;
}

interface KoiPalette {
  bodyDark: string;
  bodyLight: string;
  dorsalSheenDark: string;
  dorsalSheenLight: string;
  markings: Array<{
    colorDark: string;
    colorLight: string;
    segStart: number;
    segEnd: number;
    sideBias: number; // -1..1 organic lateral shift
    widthScale: number;
    seed: number;
  }>;
  finBaseDark: string;
  finBaseLight: string;
  finRayDark: string;
  finRayLight: string;
  dorsalDark: string;
  dorsalLight: string;
  eye: string;
}

interface SurfaceRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface KoiFish {
  x: number;
  y: number;
  angle: number;
  turnRate: number;
  speed: number;
  burstSpeed: number;
  glideSpeed: number;
  size: number;
  depth: number; // 0.36 (shallow) -> 0.80 (deep)
  mode: 'burst' | 'glide';
  modeTimer: number;
  swimPhase: number;
  tailAmp: number;
  wanderX: number;
  wanderY: number;
  wanderTimer: number;
  dartTimer: number;
  ringCooldown: number;
  orbitPhase: number;
  orbitRadius: number;
  moodPhase: number;
  followsCursor: boolean;
  palette: KoiPalette;
  // Stage A: smooth trail chain forming natural C-curves
  segBaseX: number[];
  segBaseY: number[];
  // Stage B: rendered spine with traveling S-wave propulsion
  renderX: number[];
  renderY: number[];
  segLen: number;
  widthProfile: number[];
}

const SEGMENTS = 10;
const MAX_TURN_RATE = 1.05; // rad/s calm natural banking
const STARTLE_TURN_RATE = 1.75;
const MAX_RINGS = 4;

const KOI_PALETTES: KoiPalette[] = [
  // Fish 0 (curious fish — muted champagne-gold Ogon with faint warm amber saddle)
  {
    bodyDark: '#c6b092',
    bodyLight: '#d9bc94',
    dorsalSheenDark: 'rgba(242, 228, 204, 0.34)',
    dorsalSheenLight: 'rgba(255, 245, 224, 0.42)',
    markings: [
      {
        colorDark: 'rgba(182, 114, 72, 0.72)',
        colorLight: 'rgba(198, 122, 74, 0.65)',
        segStart: 1.0,
        segEnd: 3.4,
        sideBias: -0.18,
        widthScale: 0.92,
        seed: 1.3,
      },
      {
        colorDark: 'rgba(164, 96, 62, 0.56)',
        colorLight: 'rgba(188, 110, 68, 0.52)',
        segStart: 4.8,
        segEnd: 6.7,
        sideBias: 0.22,
        widthScale: 0.80,
        seed: 4.1,
      },
    ],
    finBaseDark: 'rgba(220, 205, 184, 0.34)',
    finBaseLight: 'rgba(245, 232, 210, 0.44)',
    finRayDark: 'rgba(240, 226, 202, 0.22)',
    finRayLight: 'rgba(184, 152, 112, 0.26)',
    dorsalDark: 'rgba(232, 216, 192, 0.28)',
    dorsalLight: 'rgba(250, 238, 218, 0.36)',
    eye: '#0e1e28',
  },
  // Fish 1: Kohaku — ivory-white with irregular vermilion-coral blotches
  {
    bodyDark: '#ccd5d8',
    bodyLight: '#edf2f3',
    dorsalSheenDark: 'rgba(240, 248, 250, 0.34)',
    dorsalSheenLight: 'rgba(255, 255, 255, 0.52)',
    markings: [
      {
        colorDark: 'rgba(184, 78, 52, 0.84)',
        colorLight: 'rgba(204, 82, 52, 0.86)',
        segStart: 0.5,
        segEnd: 2.9,
        sideBias: 0.14,
        widthScale: 0.96,
        seed: 2.7,
      },
      {
        colorDark: 'rgba(176, 72, 48, 0.80)',
        colorLight: 'rgba(196, 78, 48, 0.82)',
        segStart: 3.6,
        segEnd: 6.2,
        sideBias: -0.16,
        widthScale: 0.94,
        seed: 5.4,
      },
      {
        colorDark: 'rgba(168, 74, 52, 0.68)',
        colorLight: 'rgba(190, 82, 54, 0.72)',
        segStart: 6.8,
        segEnd: 8.1,
        sideBias: 0.1,
        widthScale: 0.78,
        seed: 7.2,
      },
    ],
    finBaseDark: 'rgba(216, 228, 232, 0.34)',
    finBaseLight: 'rgba(246, 250, 252, 0.46)',
    finRayDark: 'rgba(232, 242, 244, 0.24)',
    finRayLight: 'rgba(154, 178, 186, 0.28)',
    dorsalDark: 'rgba(228, 238, 242, 0.28)',
    dorsalLight: 'rgba(252, 254, 255, 0.40)',
    eye: '#0f202a',
  },
  // Fish 2: Showa — pearl-silver with charcoal-ink marbling and warm accent
  {
    bodyDark: '#adbcc4',
    bodyLight: '#d3dce0',
    dorsalSheenDark: 'rgba(224, 236, 242, 0.30)',
    dorsalSheenLight: 'rgba(248, 252, 255, 0.45)',
    markings: [
      {
        colorDark: 'rgba(34, 50, 62, 0.82)',
        colorLight: 'rgba(38, 52, 62, 0.80)',
        segStart: 1.3,
        segEnd: 3.6,
        sideBias: 0.20,
        widthScale: 0.90,
        seed: 3.2,
      },
      {
        colorDark: 'rgba(164, 86, 62, 0.72)',
        colorLight: 'rgba(186, 94, 62, 0.72)',
        segStart: 3.8,
        segEnd: 5.5,
        sideBias: -0.24,
        widthScale: 0.84,
        seed: 6.1,
      },
      {
        colorDark: 'rgba(30, 44, 56, 0.78)',
        colorLight: 'rgba(36, 50, 60, 0.74)',
        segStart: 5.8,
        segEnd: 7.7,
        sideBias: 0.08,
        widthScale: 0.86,
        seed: 8.5,
      },
    ],
    finBaseDark: 'rgba(188, 204, 212, 0.30)',
    finBaseLight: 'rgba(224, 234, 238, 0.42)',
    finRayDark: 'rgba(218, 230, 236, 0.20)',
    finRayLight: 'rgba(122, 146, 156, 0.28)',
    dorsalDark: 'rgba(202, 216, 224, 0.24)',
    dorsalLight: 'rgba(232, 240, 244, 0.34)',
    eye: '#0c1b24',
  },
  // Fish 3: muted copper-bronze koi
  {
    bodyDark: '#b37a54',
    bodyLight: '#c48358',
    dorsalSheenDark: 'rgba(230, 186, 148, 0.28)',
    dorsalSheenLight: 'rgba(248, 212, 178, 0.38)',
    markings: [
      {
        colorDark: 'rgba(126, 68, 46, 0.70)',
        colorLight: 'rgba(136, 72, 46, 0.66)',
        segStart: 0.9,
        segEnd: 3.1,
        sideBias: -0.14,
        widthScale: 0.88,
        seed: 1.9,
      },
      {
        colorDark: 'rgba(214, 184, 148, 0.50)',
        colorLight: 'rgba(234, 206, 170, 0.52)',
        segStart: 4.3,
        segEnd: 6.4,
        sideBias: 0.2,
        widthScale: 0.82,
        seed: 4.8,
      },
    ],
    finBaseDark: 'rgba(202, 156, 122, 0.30)',
    finBaseLight: 'rgba(228, 184, 148, 0.40)',
    finRayDark: 'rgba(232, 198, 166, 0.20)',
    finRayLight: 'rgba(148, 102, 72, 0.26)',
    dorsalDark: 'rgba(214, 168, 134, 0.24)',
    dorsalLight: 'rgba(238, 198, 164, 0.34)',
    eye: '#10202a',
  },
  // Fish 4: slender dark-olive / silver-teal river carp
  {
    bodyDark: '#6f939b',
    bodyLight: '#688c94',
    dorsalSheenDark: 'rgba(182, 214, 220, 0.24)',
    dorsalSheenLight: 'rgba(206, 228, 232, 0.30)',
    markings: [
      {
        colorDark: 'rgba(48, 72, 80, 0.56)',
        colorLight: 'rgba(46, 68, 76, 0.52)',
        segStart: 1.4,
        segEnd: 4.8,
        sideBias: 0.0,
        widthScale: 0.72,
        seed: 2.3,
      },
      {
        colorDark: 'rgba(56, 82, 88, 0.42)',
        colorLight: 'rgba(54, 78, 86, 0.40)',
        segStart: 5.4,
        segEnd: 7.4,
        sideBias: 0.08,
        widthScale: 0.66,
        seed: 6.7,
      },
    ],
    finBaseDark: 'rgba(142, 182, 190, 0.28)',
    finBaseLight: 'rgba(162, 196, 204, 0.34)',
    finRayDark: 'rgba(188, 216, 222, 0.18)',
    finRayLight: 'rgba(92, 124, 132, 0.24)',
    dorsalDark: 'rgba(156, 194, 202, 0.22)',
    dorsalLight: 'rgba(176, 208, 216, 0.28)',
    eye: '#0b1c25',
  },
];

function wrapAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function resetSpineAt(fish: KoiFish, x: number, y: number, angle: number) {
  fish.x = x;
  fish.y = y;
  fish.angle = angle;
  for (let i = 0; i < SEGMENTS; i++) {
    const sx = x - Math.cos(angle) * fish.segLen * i;
    const sy = y - Math.sin(angle) * fish.segLen * i;
    fish.segBaseX[i] = sx;
    fish.segBaseY[i] = sy;
    fish.renderX[i] = sx;
    fish.renderY[i] = sy;
  }
}

function createFish(
  index: number,
  w: number,
  h: number,
  isMobile: boolean,
  followsCursor: boolean
): KoiFish {
  const desktopConfigs = [
    { size: 66, depth: 0.44, burstSpeed: 54, glideSpeed: 24, fx: 0.28, fy: 0.36 },
    { size: 76, depth: 0.40, burstSpeed: 48, glideSpeed: 21, fx: 0.72, fy: 0.28 },
    { size: 68, depth: 0.56, burstSpeed: 52, glideSpeed: 23, fx: 0.62, fy: 0.74 },
    { size: 58, depth: 0.66, burstSpeed: 56, glideSpeed: 25, fx: 0.20, fy: 0.72 },
    { size: 56, depth: 0.78, burstSpeed: 58, glideSpeed: 26, fx: 0.84, fy: 0.58 },
  ];
  const mobileConfigs = [
    { size: 52, depth: 0.44, burstSpeed: 50, glideSpeed: 22, fx: 0.26, fy: 0.34 },
    { size: 60, depth: 0.42, burstSpeed: 46, glideSpeed: 20, fx: 0.74, fy: 0.32 },
    { size: 48, depth: 0.62, burstSpeed: 54, glideSpeed: 24, fx: 0.56, fy: 0.72 },
  ];
  const list = isMobile ? mobileConfigs : desktopConfigs;
  const cfg = list[index % list.length];
  const x = w * cfg.fx + (Math.random() - 0.5) * 60;
  const y = h * cfg.fy + (Math.random() - 0.5) * 60;
  const angle = Math.random() * Math.PI * 2;
  const segLen = cfg.size / (SEGMENTS - 1);

  // Sleek hydrodynamic koi profile (blunt snout -> muscular shoulders -> slender peduncle)
  const halfBase = cfg.size * (index === 4 ? 0.118 : 0.132);
  const widthProfile = [
    halfBase * 0.52, // snout tip
    halfBase * 0.90, // head/cheeks
    halfBase * 1.00, // full muscular shoulders
    halfBase * 0.96, // upper torso
    halfBase * 0.82, // mid torso
    halfBase * 0.64, // lower torso
    halfBase * 0.46, // rear taper
    halfBase * 0.31, // slender tail base
    halfBase * 0.19, // caudal peduncle
    halfBase * 0.12, // fin root
  ];

  const isBurstStart = index % 2 === 0;
  const fish: KoiFish = {
    x,
    y,
    angle,
    turnRate: 0,
    speed: isBurstStart ? cfg.burstSpeed * 0.72 : cfg.glideSpeed,
    burstSpeed: cfg.burstSpeed,
    glideSpeed: cfg.glideSpeed,
    size: cfg.size,
    depth: cfg.depth,
    mode: isBurstStart ? 'burst' : 'glide',
    modeTimer: isBurstStart ? 0.9 + Math.random() * 0.7 : 1.8 + Math.random() * 2.0,
    swimPhase: Math.random() * Math.PI * 2,
    tailAmp: cfg.size * (isBurstStart ? 0.085 : 0.032),
    wanderX: w * (0.14 + Math.random() * 0.72),
    wanderY: h * (0.14 + Math.random() * 0.72),
    wanderTimer: 4 + Math.random() * 5,
    dartTimer: 0,
    ringCooldown: 0,
    orbitPhase: Math.random() * Math.PI * 2,
    orbitRadius: 125 + Math.random() * 70,
    moodPhase: Math.random() * Math.PI * 2,
    followsCursor,
    palette: KOI_PALETTES[index % KOI_PALETTES.length],
    segBaseX: new Array(SEGMENTS).fill(0),
    segBaseY: new Array(SEGMENTS).fill(0),
    renderX: new Array(SEGMENTS).fill(0),
    renderY: new Array(SEGMENTS).fill(0),
    segLen,
    widthProfile,
  };

  resetSpineAt(fish, x, y, angle);
  return fish;
}

function updateFishSpine(fish: KoiFish, dt: number, speedScale: number) {
  // Stage A: Smooth trail chain forming natural C-curves along the turn arc
  fish.segBaseX[0] = fish.x;
  fish.segBaseY[0] = fish.y;

  let prevHeading = fish.angle;
  const stiffness = Math.min(1, dt * 4.5);

  for (let i = 1; i < SEGMENTS; i++) {
    const px = fish.segBaseX[i - 1];
    const py = fish.segBaseY[i - 1];
    const dx = fish.segBaseX[i] - px;
    const dy = fish.segBaseY[i] - py;
    let backAngle = Math.atan2(dy, dx);
    const idealBack = prevHeading + Math.PI;
    // Gentle spine stiffness prevents sharp kinks while preserving graceful C-curves
    backAngle += wrapAngle(idealBack - backAngle) * stiffness * 0.35;

    fish.segBaseX[i] = px + Math.cos(backAngle) * fish.segLen;
    fish.segBaseY[i] = py + Math.sin(backAngle) * fish.segLen;
    prevHeading = backAngle + Math.PI;
  }

  // Stage B: Traveling subcarangiform S-wave applied orthogonally for rendering
  const phaseSpeed =
    (fish.mode === 'burst' ? 6.4 : 2.3) *
    (fish.dartTimer > 0 ? 1.55 : 1.0) *
    Math.max(0.5, speedScale);
  fish.swimPhase += dt * phaseSpeed;

  const targetTailAmp =
    fish.dartTimer > 0
      ? fish.size * 0.13
      : fish.mode === 'burst'
        ? fish.size * 0.105
        : fish.size * 0.028;
  fish.tailAmp += (targetTailAmp - fish.tailAmp) * (1 - Math.exp(-4.2 * dt));

  fish.renderX[0] = fish.segBaseX[0];
  fish.renderY[0] = fish.segBaseY[0];

  for (let i = 1; i < SEGMENTS; i++) {
    const ax = fish.segBaseX[i - 1];
    const ay = fish.segBaseY[i - 1];
    const bx = fish.segBaseX[i];
    const by = fish.segBaseY[i];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = dy / len;
    const ny = -dx / len;

    const frac = i / (SEGMENTS - 1);
    const swayWeight = Math.pow(frac, 1.85);
    const offset = Math.sin(fish.swimPhase - frac * 4.4) * swayWeight * fish.tailAmp;

    fish.renderX[i] = bx + nx * offset;
    fish.renderY[i] = by + ny * offset;
  }
}

function getNormals(fish: KoiFish): { nx: number[]; ny: number[] } {
  const nx: number[] = new Array(SEGMENTS);
  const ny: number[] = new Array(SEGMENTS);
  for (let i = 0; i < SEGMENTS; i++) {
    const ax = i === 0 ? fish.renderX[0] : fish.renderX[i - 1];
    const ay = i === 0 ? fish.renderY[0] : fish.renderY[i - 1];
    const bx = i === SEGMENTS - 1 ? fish.renderX[i] : fish.renderX[i + 1];
    const by = i === SEGMENTS - 1 ? fish.renderY[i] : fish.renderY[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    nx[i] = dy / len;
    ny[i] = -dx / len;
  }
  return { nx, ny };
}

function traceBodyPath(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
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
    const w = fish.widthProfile[i] * widthScale;
    lx[i] = fish.renderX[i] + nx[i] * w + offsetX;
    ly[i] = fish.renderY[i] + ny[i] * w + offsetY;
    rx[i] = fish.renderX[i] - nx[i] * w + offsetX;
    ry[i] = fish.renderY[i] - ny[i] * w + offsetY;
  }

  const headDirX = Math.cos(fish.angle);
  const headDirY = Math.sin(fish.angle);
  const snoutX = fish.renderX[0] + headDirX * (fish.size * 0.068) + offsetX;
  const snoutY = fish.renderY[0] + headDirY * (fish.size * 0.068) + offsetY;

  ctx.beginPath();
  ctx.moveTo(snoutX, snoutY);
  ctx.quadraticCurveTo(lx[0], ly[0], lx[1], ly[1]);
  for (let i = 1; i < SEGMENTS - 1; i++) {
    ctx.quadraticCurveTo(
      lx[i],
      ly[i],
      (lx[i] + lx[i + 1]) * 0.5,
      (ly[i] + ly[i + 1]) * 0.5
    );
  }
  ctx.lineTo(lx[SEGMENTS - 1], ly[SEGMENTS - 1]);
  ctx.lineTo(rx[SEGMENTS - 1], ry[SEGMENTS - 1]);
  for (let i = SEGMENTS - 2; i >= 1; i--) {
    ctx.quadraticCurveTo(
      rx[i],
      ry[i],
      (rx[i] + rx[i + 1]) * 0.5,
      (ry[i] + ry[i + 1]) * 0.5
    );
  }
  ctx.quadraticCurveTo(rx[0], ry[0], snoutX, snoutY);
  ctx.closePath();
}

function drawCaudalTailFin(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
  nx: number[],
  ny: number[],
  offsetX: number,
  offsetY: number,
  isLight: boolean,
  shadowColor?: string
) {
  const baseIdx = SEGMENTS - 1;
  const prevIdx = SEGMENTS - 2;
  const dx = fish.renderX[baseIdx] - fish.renderX[prevIdx];
  const dy = fish.renderY[baseIdx] - fish.renderY[prevIdx];
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;

  const bx = fish.renderX[baseIdx] + offsetX;
  const by = fish.renderY[baseIdx] + offsetY;

  // Whip-like trailing lag phase past the peduncle
  const finLen = fish.size * 0.34;
  const finSpread = fish.size * 0.165;
  const whip = Math.sin(fish.swimPhase - 5.1) * (fish.tailAmp * 1.15);

  const l1X = bx + tx * finLen + nx[baseIdx] * (finSpread + whip);
  const l1Y = by + ty * finLen + ny[baseIdx] * (finSpread + whip);
  const l2X = bx + tx * finLen - nx[baseIdx] * (finSpread - whip);
  const l2Y = by + ty * finLen - ny[baseIdx] * (finSpread - whip);
  const notchX = bx + tx * (finLen * 0.58) + nx[baseIdx] * (whip * 0.65);
  const notchY = by + ty * (finLen * 0.58) + ny[baseIdx] * (whip * 0.65);

  ctx.beginPath();
  ctx.moveTo(bx + nx[baseIdx] * 1.3, by + ny[baseIdx] * 1.3);
  ctx.quadraticCurveTo(
    bx + tx * (finLen * 0.42) + nx[baseIdx] * (finSpread * 0.85 + whip * 0.35),
    by + ty * (finLen * 0.42) + ny[baseIdx] * (finSpread * 0.85 + whip * 0.35),
    l1X,
    l1Y
  );
  ctx.quadraticCurveTo(notchX, notchY, l2X, l2Y);
  ctx.quadraticCurveTo(
    bx + tx * (finLen * 0.42) - nx[baseIdx] * (finSpread * 0.85 - whip * 0.35),
    by + ty * (finLen * 0.42) - ny[baseIdx] * (finSpread * 0.85 - whip * 0.35),
    bx - nx[baseIdx] * 1.3,
    by - ny[baseIdx] * 1.3
  );
  ctx.closePath();

  if (shadowColor) {
    ctx.fillStyle = shadowColor;
    ctx.fill();
    return;
  }

  // Root-to-tip translucent veil fade
  const grad = ctx.createLinearGradient(
    bx,
    by,
    bx + tx * finLen,
    by + ty * finLen
  );
  grad.addColorStop(0, isLight ? fish.palette.finBaseLight : fish.palette.finBaseDark);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fill();

  // 3 delicate hairline fin-ray strokes
  ctx.strokeStyle = isLight ? fish.palette.finRayLight : fish.palette.finRayDark;
  ctx.lineWidth = 0.7;
  for (const ray of [-0.55, 0, 0.55] as const) {
    const endX =
      bx +
      tx * (finLen * (ray === 0 ? 0.56 : 0.88)) +
      nx[baseIdx] * (finSpread * ray + whip * 0.72);
    const endY =
      by +
      ty * (finLen * (ray === 0 ? 0.56 : 0.88)) +
      ny[baseIdx] * (finSpread * ray + whip * 0.72);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(
      bx + tx * (finLen * 0.38) + nx[baseIdx] * (finSpread * ray * 0.45 + whip * 0.3),
      by + ty * (finLen * 0.38) + ny[baseIdx] * (finSpread * ray * 0.45 + whip * 0.3),
      endX,
      endY
    );
    ctx.stroke();
  }
}

function drawPairedFins(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
  nx: number[],
  ny: number[],
  isLight: boolean
) {
  const finColor = isLight ? fish.palette.finBaseLight : fish.palette.finBaseDark;
  const isGliding = fish.mode === 'glide' && fish.dartTimer <= 0;
  const flap = Math.sin(fish.swimPhase * 0.65) * (isGliding ? 0.08 : 0.18);
  const backX = -Math.cos(fish.angle);
  const backY = -Math.sin(fish.angle);

  // Pectoral fins at muscular shoulder (seg 2), inner fin flares slightly on turns
  const finLen = fish.size * (isGliding ? 0.21 : 0.24);
  for (const side of [-1, 1] as const) {
    const isInnerBrake = side * fish.turnRate > 0.18;
    const rudderScale = isInnerBrake ? 1.18 : 0.94;
    const rootX = fish.renderX[2] + nx[2] * (fish.widthProfile[2] * 0.82 * side);
    const rootY = fish.renderY[2] + ny[2] * (fish.widthProfile[2] * 0.82 * side);
    const spread = side * (0.9 + flap * 0.5) * rudderScale;
    const sweepBack = isGliding ? 1.02 : 0.82;

    const tipX = rootX + backX * (finLen * sweepBack) + nx[2] * (finLen * 0.62 * spread);
    const tipY = rootY + backY * (finLen * sweepBack) + ny[2] * (finLen * 0.62 * spread);
    const ctrlX = rootX + backX * (finLen * 0.12) + nx[2] * (finLen * 0.80 * spread);
    const ctrlY = rootY + backY * (finLen * 0.12) + ny[2] * (finLen * 0.80 * spread);
    const rearX = fish.renderX[3] + nx[3] * (fish.widthProfile[3] * 0.78 * side);
    const rearY = fish.renderY[3] + ny[3] * (fish.widthProfile[3] * 0.78 * side);

    const grad = ctx.createRadialGradient(rootX, rootY, 1, rootX, rootY, finLen * 1.1);
    grad.addColorStop(0, finColor);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.quadraticCurveTo((tipX + rearX) * 0.5, (tipY + rearY) * 0.5, rearX, rearY);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Subtle tucked pelvic (ventral) fins at seg 5
  const pelvicLen = fish.size * 0.115;
  for (const side of [-1, 1] as const) {
    const rootX = fish.renderX[5] + nx[5] * (fish.widthProfile[5] * 0.76 * side);
    const rootY = fish.renderY[5] + ny[5] * (fish.widthProfile[5] * 0.76 * side);
    const tipX = rootX + backX * (pelvicLen * 0.92) + nx[5] * (pelvicLen * 0.45 * side);
    const tipY = rootY + backY * (pelvicLen * 0.92) + ny[5] * (pelvicLen * 0.45 * side);
    const rearX = fish.renderX[6] + nx[6] * (fish.widthProfile[6] * 0.7 * side);
    const rearY = fish.renderY[6] + ny[6] * (fish.widthProfile[6] * 0.7 * side);

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(
      rootX + backX * (pelvicLen * 0.25) + nx[5] * (pelvicLen * 0.58 * side),
      rootY + backY * (pelvicLen * 0.25) + ny[5] * (pelvicLen * 0.58 * side),
      tipX,
      tipY
    );
    ctx.lineTo(rearX, rearY);
    ctx.closePath();
    ctx.fillStyle = finColor;
    ctx.fill();
  }
}

function drawDorsalRibbon(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
  nx: number[],
  ny: number[],
  isLight: boolean
) {
  const flex = Math.sin(fish.swimPhase - 2.1) * (fish.size * 0.022) + fish.turnRate * 1.4;
  ctx.beginPath();
  ctx.moveTo(fish.renderX[2], fish.renderY[2]);
  for (let i = 3; i <= 6; i++) {
    const frac = (i - 2) / 4;
    const ridgeOffset = flex * Math.sin(frac * Math.PI);
    ctx.lineTo(fish.renderX[i] + nx[i] * ridgeOffset, fish.renderY[i] + ny[i] * ridgeOffset);
  }
  ctx.strokeStyle = isLight ? fish.palette.dorsalLight : fish.palette.dorsalDark;
  ctx.lineWidth = Math.max(1.8, fish.size * 0.042);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawOrganicMarking(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
  nx: number[],
  ny: number[],
  marking: KoiPalette['markings'][number],
  isLight: boolean
) {
  const s0 = Math.max(0, Math.min(SEGMENTS - 2, Math.floor(marking.segStart)));
  const s1 = Math.max(s0 + 1, Math.min(SEGMENTS - 1, Math.ceil(marking.segEnd)));
  const leftPts: Array<{ x: number; y: number }> = [];
  const rightPts: Array<{ x: number; y: number }> = [];

  for (let i = s0; i <= s1; i++) {
    const t = (i - s0) / Math.max(1, s1 - s0);
    const envelope = Math.sin(t * Math.PI);
    const wobbleL =
      0.78 + 0.34 * Math.sin(i * 2.1 + marking.seed) + 0.14 * Math.cos(i * 3.7 - marking.seed);
    const wobbleR =
      0.78 + 0.34 * Math.cos(i * 1.9 + marking.seed * 1.4) + 0.14 * Math.sin(i * 3.1 + marking.seed);
    const baseW = fish.widthProfile[i] * marking.widthScale * (0.42 + envelope * 0.78);
    const centerShift = fish.widthProfile[i] * marking.sideBias;

    leftPts.push({
      x: fish.renderX[i] + nx[i] * (centerShift + baseW * wobbleL),
      y: fish.renderY[i] + ny[i] * (centerShift + baseW * wobbleL),
    });
    rightPts.push({
      x: fish.renderX[i] + nx[i] * (centerShift - baseW * wobbleR),
      y: fish.renderY[i] + ny[i] * (centerShift - baseW * wobbleR),
    });
  }

  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length - 1; i++) {
    ctx.quadraticCurveTo(
      leftPts[i].x,
      leftPts[i].y,
      (leftPts[i].x + leftPts[i + 1].x) * 0.5,
      (leftPts[i].y + leftPts[i + 1].y) * 0.5
    );
  }
  const lastL = leftPts[leftPts.length - 1];
  const lastR = rightPts[rightPts.length - 1];
  ctx.quadraticCurveTo(lastL.x, lastL.y, (lastL.x + lastR.x) * 0.5, (lastL.y + lastR.y) * 0.5);
  for (let i = rightPts.length - 1; i >= 1; i--) {
    ctx.quadraticCurveTo(
      rightPts[i].x,
      rightPts[i].y,
      (rightPts[i].x + rightPts[i - 1].x) * 0.5,
      (rightPts[i].y + rightPts[i - 1].y) * 0.5
    );
  }
  ctx.closePath();
  ctx.fillStyle = isLight ? marking.colorLight : marking.colorDark;
  ctx.fill();
}

function drawFish(ctx: CanvasRenderingContext2D, fish: KoiFish, isLight: boolean) {
  const { nx, ny } = getNormals(fish);
  const depthFactor = 1.0 - (fish.depth - 0.36) * 0.44;
  const baseAlpha = isLight
    ? 0.62 + depthFactor * 0.20
    : 0.58 + depthFactor * 0.22;

  // Pass 1: 2-layer feathered pond-floor cast shadow (zero shadowBlur!)
  const shOffX = 16 * fish.depth;
  const shOffY = 22 * fish.depth;
  const outerShadow = isLight ? 'rgba(6, 42, 56, 0.08)' : 'rgba(2, 10, 16, 0.16)';
  const innerShadow = isLight ? 'rgba(6, 42, 56, 0.13)' : 'rgba(2, 10, 16, 0.26)';

  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.85;
  traceBodyPath(ctx, fish, nx, ny, shOffX + 1.5, shOffY + 2, 1.12);
  ctx.fillStyle = outerShadow;
  ctx.fill();
  traceBodyPath(ctx, fish, nx, ny, shOffX, shOffY, 0.94);
  ctx.fillStyle = innerShadow;
  ctx.fill();
  drawCaudalTailFin(ctx, fish, nx, ny, shOffX, shOffY, isLight, innerShadow);
  ctx.restore();

  // Pass 2: Translucent flowing pectoral, pelvic, and caudal tail veil fins
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawPairedFins(ctx, fish, nx, ny, isLight);
  drawCaudalTailFin(ctx, fish, nx, ny, 0, 0, isLight);

  // Pass 3: Sleek body + spine-locked organic koi markings + 3D cylindrical shading
  traceBodyPath(ctx, fish, nx, ny);
  ctx.fillStyle = isLight ? fish.palette.bodyLight : fish.palette.bodyDark;
  ctx.fill();

  ctx.clip();
  for (const marking of fish.palette.markings) {
    drawOrganicMarking(ctx, fish, nx, ny, marking, isLight);
  }

  // Soft darker flank edge shading (ventral volume)
  traceBodyPath(ctx, fish, nx, ny, 0, 0, 1.0);
  ctx.strokeStyle = isLight ? 'rgba(18, 48, 60, 0.16)' : 'rgba(4, 14, 22, 0.30)';
  ctx.lineWidth = Math.max(2.2, fish.size * 0.055);
  ctx.stroke();

  // Subtle dorsal ridge highlight along upper spine
  ctx.beginPath();
  ctx.moveTo(fish.renderX[0], fish.renderY[0]);
  for (let i = 1; i <= 7; i++) {
    ctx.lineTo(fish.renderX[i], fish.renderY[i]);
  }
  ctx.strokeStyle = isLight ? fish.palette.dorsalSheenLight : fish.palette.dorsalSheenDark;
  ctx.lineWidth = Math.max(2.4, fish.size * 0.072);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Subtle underwater depth veil so deeper fish naturally recede beneath the water surface
  ctx.fillStyle = isLight
    ? `rgba(180, 222, 232, ${(fish.depth - 0.24) * 0.28})`
    : `rgba(14, 48, 64, ${(fish.depth - 0.22) * 0.32})`;
  ctx.fillRect(
    fish.x - fish.size * 1.6,
    fish.y - fish.size * 1.6,
    fish.size * 3.2,
    fish.size * 3.2
  );
  ctx.restore();

  // Pass 4: Translucent dorsal fin ribbon flexing along back + tiny lateral eyes
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawDorsalRibbon(ctx, fish, nx, ny, isLight);

  ctx.globalAlpha = baseAlpha * 0.78;
  ctx.fillStyle = fish.palette.eye;
  const eyeX = fish.renderX[0] * 0.2 + fish.renderX[1] * 0.8;
  const eyeY = fish.renderY[0] * 0.2 + fish.renderY[1] * 0.8;
  const eyeDist = fish.widthProfile[1] * 0.82;
  const eyeR = Math.max(1.0, fish.size * 0.019);
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(
      eyeX + nx[1] * (eyeDist * side),
      eyeY + ny[1] * (eyeDist * side),
      eyeR,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

export function PondFishCanvas({
  theme,
  reducedMotion,
  calmWater,
}: PondFishCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<PondTheme>(theme);
  const calmRef = useRef<boolean>(calmWater);
  const reducedRef = useRef<boolean>(reducedMotion);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    calmRef.current = calmWater;
  }, [calmWater]);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile =
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth < 768;

    const fishCount = isMobile ? 3 : 5;
    const minFrameMs = isMobile ? 33 : 15.5;
    const dprCap = isMobile ? 1 : 1.25;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let lastWinW = viewW;
    let lastWinH = viewH;
    let resizeTimer = 0;

    const fishes: KoiFish[] = [];
    const surfaceRings: SurfaceRing[] = [];

    const spawnSurfaceRing = (x: number, y: number, maxR: number, alpha: number) => {
      if (surfaceRings.length >= MAX_RINGS) {
        surfaceRings.shift();
      }
      surfaceRings.push({ x, y, r: 4, maxR, alpha });
    };

    const applySize = (force: boolean) => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (!force && isMobile && nextW === lastWinW && Math.abs(nextH - lastWinH) < 140) {
        return;
      }
      lastWinW = nextW;
      lastWinH = nextH;
      viewW = nextW;
      viewH = nextH;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.max(1, Math.round(nextW * dpr));
      canvas.height = Math.max(1, Math.round(nextH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Reposition cleanly only if a resize left a fish far offscreen
      for (const fish of fishes) {
        if (
          fish.x < -160 ||
          fish.x > viewW + 160 ||
          fish.y < -160 ||
          fish.y > viewH + 160
        ) {
          resetSpineAt(
            fish,
            viewW * (0.2 + Math.random() * 0.6),
            viewH * (0.2 + Math.random() * 0.6),
            fish.angle
          );
        }
      }
    };

    applySize(true);

    for (let i = 0; i < fishCount; i++) {
      fishes.push(createFish(i, viewW, viewH, isMobile, i === 0));
    }

    // Subtle, unnoticeable cursor curiosity on Fish 0 only
    let hasPointer = false;
    let pointerX = viewW * 0.5;
    let pointerY = viewH * 0.5;
    let lastPtrX = pointerX;
    let lastPtrY = pointerY;
    let lastPtrMs = performance.now();
    let lastMoveMs = 0;
    let pointerSpeed = 0;
    let interestX = viewW * 0.5;
    let interestY = viewH * 0.5;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      const dtSec = Math.max(0.016, (now - lastPtrMs) * 0.001);
      const dist = Math.hypot(e.clientX - lastPtrX, e.clientY - lastPtrY);
      pointerSpeed = Math.min(2000, dist / dtSec);
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      lastPtrMs = now;
      lastMoveMs = now;
      pointerX = e.clientX;
      pointerY = e.clientY;
      hasPointer = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedRef.current) return;
      const cx = e.clientX;
      const cy = e.clientY;
      for (const fish of fishes) {
        const dx = fish.x - cx;
        const dy = fish.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          const awayAngle = Math.atan2(dy, dx);
          fish.angle += wrapAngle(awayAngle - fish.angle) * 0.45;
          fish.mode = 'burst';
          fish.modeTimer = 1.0 + Math.random() * 0.5;
          fish.dartTimer = 0.9 + Math.random() * 0.45;
          if (fish.depth < 0.48 && fish.ringCooldown <= 0) {
            spawnSurfaceRing(fish.x, fish.y, 44, 0.13);
            fish.ringCooldown = 2.6;
          }
        }
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => applySize(false), 150);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize);

    const drawAll = () => {
      ctx.clearRect(0, 0, viewW, viewH);
      const isLight = themeRef.current === 'light';

      // Draw deepest fish first so shallow fish swim naturally above them
      const sorted = [...fishes].sort((a, b) => b.depth - a.depth);
      for (const fish of sorted) {
        drawFish(ctx, fish, isLight);
      }

      // Faint thin water-surface rings from shallow fish bursts/startles
      if (surfaceRings.length > 0) {
        ctx.save();
        ctx.lineWidth = 1.0;
        for (const ring of surfaceRings) {
          const progress = ring.r / ring.maxR;
          const a = ring.alpha * (1 - progress);
          if (a <= 0.005) continue;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = isLight
            ? `rgba(15, 118, 110, ${a.toFixed(3)})`
            : `rgba(120, 224, 218, ${a.toFixed(3)})`;
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    if (reducedRef.current) {
      drawAll();
    }

    let rafId = 0;
    let isDisposed = false;
    let lastDrawMs = performance.now();
    let staticDrawn = reducedRef.current;

    const tick = (now: number) => {
      if (isDisposed) return;

      if (!document.hidden) {
        if (reducedRef.current) {
          if (!staticDrawn) {
            drawAll();
            staticDrawn = true;
          }
          rafId = requestAnimationFrame(tick);
          return;
        }
        staticDrawn = false;

        const elapsedMs = now - lastDrawMs;
        if (elapsedMs < minFrameMs) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        lastDrawMs = now;
        const dt = Math.min(0.05, elapsedMs * 0.001);
        const speedScale = calmRef.current ? 0.48 : 1.0;

        // Heavily lagged (~2.4s) pointer interest point & smooth speed decay
        pointerSpeed *= Math.exp(-3.4 * dt);
        const interestAlpha = 1 - Math.exp(-0.42 * dt);
        interestX += (pointerX - interestX) * interestAlpha;
        interestY += (pointerY - interestY) * interestAlpha;
        const pointerActive = hasPointer && now - lastMoveMs < 7000;

        // Update faint surface rings
        for (let r = surfaceRings.length - 1; r >= 0; r--) {
          surfaceRings[r].r += dt * 36;
          if (surfaceRings[r].r >= surfaceRings[r].maxR) {
            surfaceRings.splice(r, 1);
          }
        }

        for (let i = 0; i < fishes.length; i++) {
          const fish = fishes[i];
          fish.ringCooldown = Math.max(0, fish.ringCooldown - dt);

          // Alternate naturally between brief rhythmic swim bursts & calm silent glides
          fish.modeTimer -= dt;
          if (fish.modeTimer <= 0) {
            if (fish.mode === 'burst') {
              fish.mode = 'glide';
              fish.modeTimer = 1.8 + Math.random() * 2.0;
            } else {
              fish.mode = 'burst';
              fish.modeTimer = 0.9 + Math.random() * 0.7;
              if (fish.depth < 0.48 && fish.ringCooldown <= 0 && !calmRef.current) {
                spawnSurfaceRing(fish.x, fish.y, 38, 0.11);
                fish.ringCooldown = 4.2 + Math.random() * 2.5;
              }
            }
          }

          fish.wanderTimer -= dt;
          if (
            fish.wanderTimer <= 0 ||
            Math.hypot(fish.wanderX - fish.x, fish.wanderY - fish.y) < 75
          ) {
            fish.wanderX = viewW * (0.12 + Math.random() * 0.76);
            fish.wanderY = viewH * (0.12 + Math.random() * 0.76);
            fish.wanderTimer = 5.0 + Math.random() * 5.5;
          }

          let targetX = fish.wanderX;
          let targetY = fish.wanderY;

          // Subtle, unnoticeable cursor curiosity on Fish 0 only (desktop)
          if (fish.followsCursor && pointerActive && !isMobile) {
            fish.orbitPhase += dt * 0.21;
            fish.moodPhase += (dt * Math.PI * 2) / 22;
            const curiosity = 0.31 + Math.sin(fish.moodPhase) * 0.19; // 0.12..0.50

            // Lazy figure-8 drift offset (125–195px away from the cursor)
            const orbitX = interestX + Math.sin(fish.orbitPhase) * fish.orbitRadius;
            const orbitY =
              interestY + Math.sin(fish.orbitPhase * 2.0) * (fish.orbitRadius * 0.56);

            targetX = fish.wanderX * (1 - curiosity) + orbitX * curiosity;
            targetY = fish.wanderY * (1 - curiosity) + orbitY * curiosity;

            // Natural koi shyness: bank calmly away if close or cursor moves rapidly
            const distToCursor = Math.hypot(fish.x - pointerX, fish.y - pointerY);
            if (distToCursor < 120 || pointerSpeed > 800) {
              const away = Math.atan2(fish.y - pointerY, fish.x - pointerX);
              const tangent = away + 1.12;
              targetX = fish.x + Math.cos(tangent) * 190;
              targetY = fish.y + Math.sin(tangent) * 190;
              if (fish.dartTimer <= 0 && distToCursor < 95) {
                fish.mode = 'burst';
                fish.modeTimer = 0.9;
                fish.dartTimer = 0.65;
              }
            }
          }

          const desiredHeading = Math.atan2(targetY - fish.y, targetX - fish.x);
          let steerX = Math.cos(desiredHeading);
          let steerY = Math.sin(desiredHeading);

          // Gentle separation so fish never overlap rigidly
          for (let j = 0; j < fishes.length; j++) {
            if (i === j) continue;
            const other = fishes[j];
            const dx = fish.x - other.x;
            const dy = fish.y - other.y;
            const d = Math.hypot(dx, dy);
            if (d < 105 && d > 1) {
              const push = ((105 - d) / 105) * 1.15;
              steerX += (dx / d) * push;
              steerY += (dy / d) * push;
            }
          }

          // Smooth proactive turning before viewport edges (no abrupt teleporting)
          const edgePad = 60;
          if (fish.x < edgePad) steerX += ((edgePad - fish.x) / edgePad) * 1.9;
          if (fish.x > viewW - edgePad) {
            steerX -= ((fish.x - (viewW - edgePad)) / edgePad) * 1.9;
          }
          if (fish.y < edgePad) steerY += ((edgePad - fish.y) / edgePad) * 1.9;
          if (fish.y > viewH - edgePad) {
            steerY -= ((fish.y - (viewH - edgePad)) / edgePad) * 1.9;
          }

          const desiredAngle = Math.atan2(steerY, steerX);
          const angleDiff = wrapAngle(desiredAngle - fish.angle);
          const turnCap =
            (fish.dartTimer > 0 ? STARTLE_TURN_RATE : MAX_TURN_RATE) * dt;
          const appliedTurn = Math.max(-turnCap, Math.min(turnCap, angleDiff));
          fish.angle += appliedTurn;
          const instantTurnRate = dt > 0.001 ? appliedTurn / dt : 0;
          fish.turnRate += (instantTurnRate - fish.turnRate) * (1 - Math.exp(-6.0 * dt));

          // Turn-speed coupling: ease forward speed slightly during sharper banks
          const turnSlowdown = 1 - Math.min(0.28, Math.abs(fish.turnRate) * 0.16);
          let targetSpeed =
            fish.dartTimer > 0
              ? 60
              : fish.mode === 'burst'
                ? fish.burstSpeed
                : fish.glideSpeed;
          targetSpeed *= turnSlowdown * speedScale;
          if (fish.dartTimer > 0) {
            fish.dartTimer = Math.max(0, fish.dartTimer - dt);
          }

          const accelRate = fish.mode === 'burst' || fish.dartTimer > 0 ? 3.2 : 1.45;
          fish.speed += (targetSpeed - fish.speed) * (1 - Math.exp(-accelRate * dt));

          fish.x += Math.cos(fish.angle) * fish.speed * dt;
          fish.y += Math.sin(fish.angle) * fish.speed * dt;

          updateFishSpine(fish, dt, speedScale);
        }

        drawAll();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] h-full w-full pointer-events-none select-none"
      style={{ transform: 'translateZ(0)' }}
    />
  );
}
