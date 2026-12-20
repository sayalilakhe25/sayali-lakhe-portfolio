import { useEffect, useRef } from 'react';
import { PondTheme } from '../hooks/useTheme';
import { createOceanStones, drawStoneLayer, OceanStoneCluster } from './pond/stones';
import {
  createStarfishField,
  drawStarfishLayer,
  nudgeStarfish,
  Starfish,
  updateStarfishField,
} from './pond/starfish';
import {
  createSharkPair,
  drawSharkLayer,
  nudgeSharksOnClick,
  PondShark,
  repositionSharksIfOut,
  updateSharkPair,
} from './pond/sharks';

interface PondFishCanvasProps {
  theme: PondTheme;
  reducedMotion: boolean;
  calmWater: boolean;
}

type FishSpecies = 'butterfly-koi' | 'koi' | 'fantail' | 'veil-comet' | 'minnow';
type FleePhase = 'none' | 'c-snap' | 'sprint' | 'recover';

interface SpeciesMorphology {
  halfWidthRatio: number;
  tailLenRatio: number;
  tailSpreadRatio: number;
  pectoralLenRatio: number;
  finRayCount: number;
  hasPelvic: boolean;
  hasDorsalRibbon: boolean;
  escapeSpeed: number;
  widthWeights: number[]; // 10 normalized widths (snout -> fin root)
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
    sideBias: number;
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

interface OceanBubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  alpha: number;
}

interface PondFish {
  species: FishSpecies;
  morph: SpeciesMorphology;
  x: number;
  y: number;
  angle: number;
  turnRate: number;
  speed: number;
  burstSpeed: number;
  glideSpeed: number;
  size: number;
  depth: number; // 0.36 (shallow) -> 0.82 (deep)
  mode: 'burst' | 'glide';
  modeTimer: number;
  swimPhase: number;
  tailAmp: number;
  // Realistic 3-phase C-Start fear/escape state
  fleePhase: FleePhase;
  fleeTimer: number;
  fearCooldown: number;
  fleeAngle: number;
  fleeStrength: number;
  // Natural roaming & cursor curiosity
  wanderX: number;
  wanderY: number;
  wanderTimer: number;
  ringCooldown: number;
  orbitPhase: number;
  orbitRadius: number;
  moodPhase: number;
  followsCursor: boolean;
  palette: KoiPalette;
  // Stage A: smooth trail chain forming natural C-curves
  segBaseX: number[];
  segBaseY: number[];
  // Stage B: rendered spine with traveling S-wave deflection
  renderX: number[];
  renderY: number[];
  segLen: number;
  widthProfile: number[];
}

const SEGMENTS = 10;
const MAX_TURN_RATE = 1.05; // rad/s calm natural banking
const MAX_RINGS = 6;

const SPECIES_MORPHOLOGY: Record<FishSpecies, SpeciesMorphology> = {
  'butterfly-koi': {
    halfWidthRatio: 0.132,
    tailLenRatio: 0.46,
    tailSpreadRatio: 0.20,
    pectoralLenRatio: 0.31,
    finRayCount: 5,
    hasPelvic: true,
    hasDorsalRibbon: true,
    escapeSpeed: 165,
    widthWeights: [0.54, 0.92, 1.0, 0.95, 0.82, 0.64, 0.46, 0.31, 0.19, 0.12],
  },
  koi: {
    halfWidthRatio: 0.130,
    tailLenRatio: 0.34,
    tailSpreadRatio: 0.165,
    pectoralLenRatio: 0.23,
    finRayCount: 3,
    hasPelvic: true,
    hasDorsalRibbon: true,
    escapeSpeed: 185,
    widthWeights: [0.52, 0.90, 1.0, 0.96, 0.82, 0.64, 0.46, 0.31, 0.19, 0.12],
  },
  fantail: {
    halfWidthRatio: 0.168,
    tailLenRatio: 0.42,
    tailSpreadRatio: 0.23,
    pectoralLenRatio: 0.26,
    finRayCount: 5,
    hasPelvic: true,
    hasDorsalRibbon: true,
    escapeSpeed: 185,
    widthWeights: [0.58, 0.94, 1.0, 0.99, 0.90, 0.72, 0.50, 0.32, 0.20, 0.13],
  },
  'veil-comet': {
    halfWidthRatio: 0.108,
    tailLenRatio: 0.44,
    tailSpreadRatio: 0.185,
    pectoralLenRatio: 0.25,
    finRayCount: 3,
    hasPelvic: true,
    hasDorsalRibbon: true,
    escapeSpeed: 205,
    widthWeights: [0.46, 0.82, 1.0, 0.92, 0.76, 0.56, 0.40, 0.27, 0.16, 0.10],
  },
  minnow: {
    halfWidthRatio: 0.095,
    tailLenRatio: 0.28,
    tailSpreadRatio: 0.135,
    pectoralLenRatio: 0.17,
    finRayCount: 2,
    hasPelvic: false,
    hasDorsalRibbon: false,
    escapeSpeed: 220,
    widthWeights: [0.48, 0.84, 1.0, 0.94, 0.78, 0.60, 0.42, 0.28, 0.17, 0.11],
  },
};

const PALETTES = {
  butterflyKohaku: {
    bodyDark: '#edf5f7',
    bodyLight: '#eef3f4',
    dorsalSheenDark: 'rgba(255, 255, 255, 0.56)',
    dorsalSheenLight: 'rgba(255, 255, 255, 0.55)',
    markings: [
      { colorDark: 'rgba(232, 92, 58, 0.92)', colorLight: 'rgba(208, 82, 50, 0.88)', segStart: 0.5, segEnd: 3.0, sideBias: 0.14, widthScale: 0.96, seed: 2.7 },
      { colorDark: 'rgba(218, 84, 52, 0.88)', colorLight: 'rgba(196, 78, 48, 0.82)', segStart: 3.7, segEnd: 6.1, sideBias: -0.16, widthScale: 0.92, seed: 5.4 },
      { colorDark: 'rgba(208, 88, 58, 0.78)', colorLight: 'rgba(190, 82, 54, 0.72)', segStart: 6.8, segEnd: 8.1, sideBias: 0.10, widthScale: 0.76, seed: 7.2 },
    ],
    finBaseDark: 'rgba(240, 249, 252, 0.56)',
    finBaseLight: 'rgba(248, 252, 254, 0.50)',
    finRayDark: 'rgba(255, 255, 255, 0.42)',
    finRayLight: 'rgba(148, 174, 184, 0.30)',
    dorsalDark: 'rgba(246, 252, 255, 0.48)',
    dorsalLight: 'rgba(254, 255, 255, 0.44)',
    eye: '#0e1f29',
  } as KoiPalette,
  butterflyYamabuki: {
    bodyDark: '#edd07c',
    bodyLight: '#e0be60',
    dorsalSheenDark: 'rgba(255, 244, 194, 0.54)',
    dorsalSheenLight: 'rgba(255, 244, 198, 0.50)',
    markings: [
      { colorDark: 'rgba(224, 164, 64, 0.68)', colorLight: 'rgba(202, 148, 52, 0.56)', segStart: 1.2, segEnd: 4.5, sideBias: 0.08, widthScale: 0.84, seed: 1.6 },
      { colorDark: 'rgba(255, 238, 178, 0.58)', colorLight: 'rgba(255, 240, 188, 0.48)', segStart: 5.0, segEnd: 7.3, sideBias: -0.10, widthScale: 0.74, seed: 4.9 },
    ],
    finBaseDark: 'rgba(252, 234, 168, 0.54)',
    finBaseLight: 'rgba(252, 234, 168, 0.46)',
    finRayDark: 'rgba(255, 246, 206, 0.40)',
    finRayLight: 'rgba(176, 138, 62, 0.28)',
    dorsalDark: 'rgba(255, 240, 184, 0.46)',
    dorsalLight: 'rgba(255, 242, 192, 0.40)',
    eye: '#122028',
  } as KoiPalette,
  koiChampagne: {
    bodyDark: '#ebd2a8',
    bodyLight: '#d9bc94',
    dorsalSheenDark: 'rgba(255, 246, 226, 0.52)',
    dorsalSheenLight: 'rgba(255, 245, 224, 0.42)',
    markings: [
      { colorDark: 'rgba(226, 134, 72, 0.84)', colorLight: 'rgba(198, 122, 74, 0.65)', segStart: 1.0, segEnd: 3.4, sideBias: -0.18, widthScale: 0.92, seed: 1.3 },
      { colorDark: 'rgba(208, 118, 66, 0.70)', colorLight: 'rgba(188, 110, 68, 0.52)', segStart: 4.8, segEnd: 6.7, sideBias: 0.22, widthScale: 0.80, seed: 4.1 },
    ],
    finBaseDark: 'rgba(246, 232, 206, 0.54)',
    finBaseLight: 'rgba(245, 232, 210, 0.44)',
    finRayDark: 'rgba(255, 244, 222, 0.36)',
    finRayLight: 'rgba(184, 152, 112, 0.26)',
    dorsalDark: 'rgba(252, 238, 214, 0.44)',
    dorsalLight: 'rgba(250, 238, 218, 0.36)',
    eye: '#0e1e28',
  } as KoiPalette,
  koiShowa: {
    bodyDark: '#d6e3ea',
    bodyLight: '#d3dce0',
    dorsalSheenDark: 'rgba(248, 253, 255, 0.48)',
    dorsalSheenLight: 'rgba(248, 252, 255, 0.45)',
    markings: [
      { colorDark: 'rgba(38, 58, 74, 0.84)', colorLight: 'rgba(38, 52, 62, 0.80)', segStart: 1.3, segEnd: 3.6, sideBias: 0.20, widthScale: 0.90, seed: 3.2 },
      { colorDark: 'rgba(218, 102, 68, 0.84)', colorLight: 'rgba(186, 94, 62, 0.72)', segStart: 3.8, segEnd: 5.5, sideBias: -0.24, widthScale: 0.84, seed: 6.1 },
      { colorDark: 'rgba(34, 52, 66, 0.80)', colorLight: 'rgba(36, 50, 60, 0.74)', segStart: 5.8, segEnd: 7.7, sideBias: 0.08, widthScale: 0.86, seed: 8.5 },
    ],
    finBaseDark: 'rgba(224, 238, 246, 0.48)',
    finBaseLight: 'rgba(224, 234, 238, 0.42)',
    finRayDark: 'rgba(242, 250, 254, 0.34)',
    finRayLight: 'rgba(122, 146, 156, 0.28)',
    dorsalDark: 'rgba(232, 244, 250, 0.40)',
    dorsalLight: 'rgba(232, 240, 244, 0.34)',
    eye: '#0c1b24',
  } as KoiPalette,
  fantailSakura: {
    bodyDark: '#f7b27a',
    bodyLight: '#e99e66',
    dorsalSheenDark: 'rgba(255, 242, 224, 0.56)',
    dorsalSheenLight: 'rgba(255, 242, 226, 0.48)',
    markings: [
      { colorDark: 'rgba(255, 248, 242, 0.84)', colorLight: 'rgba(255, 248, 242, 0.76)', segStart: 2.2, segEnd: 4.9, sideBias: -0.18, widthScale: 0.88, seed: 3.9 },
      { colorDark: 'rgba(236, 108, 64, 0.76)', colorLight: 'rgba(218, 98, 56, 0.68)', segStart: 0.7, segEnd: 2.6, sideBias: 0.16, widthScale: 0.86, seed: 1.4 },
    ],
    finBaseDark: 'rgba(255, 234, 214, 0.58)',
    finBaseLight: 'rgba(255, 236, 218, 0.50)',
    finRayDark: 'rgba(255, 244, 230, 0.42)',
    finRayLight: 'rgba(196, 134, 96, 0.28)',
    dorsalDark: 'rgba(255, 238, 220, 0.46)',
    dorsalLight: 'rgba(255, 238, 220, 0.40)',
    eye: '#111e26',
  } as KoiPalette,
  veilCometSapphire: {
    bodyDark: '#4cd4e2',
    bodyLight: '#287a90',
    dorsalSheenDark: 'rgba(184, 252, 252, 0.64)',
    dorsalSheenLight: 'rgba(148, 242, 240, 0.48)',
    markings: [
      { colorDark: 'rgba(24, 106, 138, 0.72)', colorLight: 'rgba(16, 56, 80, 0.68)', segStart: 1.1, segEnd: 4.2, sideBias: 0.0, widthScale: 0.80, seed: 2.1 },
      { colorDark: 'rgba(136, 246, 244, 0.66)', colorLight: 'rgba(84, 212, 216, 0.46)', segStart: 4.4, segEnd: 7.4, sideBias: 0.12, widthScale: 0.74, seed: 5.8 },
    ],
    finBaseDark: 'rgba(142, 244, 248, 0.58)',
    finBaseLight: 'rgba(92, 198, 210, 0.44)',
    finRayDark: 'rgba(212, 254, 254, 0.44)',
    finRayLight: 'rgba(34, 114, 132, 0.30)',
    dorsalDark: 'rgba(164, 248, 248, 0.50)',
    dorsalLight: 'rgba(106, 214, 222, 0.38)',
    eye: '#081b24',
  } as KoiPalette,
  minnowMedakaA: {
    bodyDark: '#e8f6fa',
    bodyLight: '#7faab4',
    dorsalSheenDark: 'rgba(255, 255, 255, 0.60)',
    dorsalSheenLight: 'rgba(218, 240, 244, 0.38)',
    markings: [
      { colorDark: 'rgba(168, 226, 240, 0.56)', colorLight: 'rgba(92, 138, 150, 0.42)', segStart: 1.4, segEnd: 5.8, sideBias: 0.0, widthScale: 0.62, seed: 1.1 },
    ],
    finBaseDark: 'rgba(234, 248, 252, 0.52)',
    finBaseLight: 'rgba(154, 196, 206, 0.34)',
    finRayDark: 'rgba(250, 254, 255, 0.34)',
    finRayLight: 'rgba(84, 122, 134, 0.22)',
    dorsalDark: 'rgba(232, 248, 252, 0.36)',
    dorsalLight: 'rgba(148, 190, 202, 0.22)',
    eye: '#0a1a22',
  } as KoiPalette,
  minnowMedakaB: {
    bodyDark: '#f2e6ba',
    bodyLight: '#c4a678',
    dorsalSheenDark: 'rgba(255, 250, 222, 0.56)',
    dorsalSheenLight: 'rgba(246, 230, 194, 0.38)',
    markings: [
      { colorDark: 'rgba(222, 194, 128, 0.58)', colorLight: 'rgba(164, 132, 86, 0.44)', segStart: 1.8, segEnd: 5.4, sideBias: 0.05, widthScale: 0.60, seed: 3.7 },
    ],
    finBaseDark: 'rgba(250, 238, 196, 0.50)',
    finBaseLight: 'rgba(214, 190, 150, 0.34)',
    finRayDark: 'rgba(255, 248, 220, 0.32)',
    finRayLight: 'rgba(138, 112, 74, 0.22)',
    dorsalDark: 'rgba(248, 236, 196, 0.34)',
    dorsalLight: 'rgba(208, 184, 146, 0.22)',
    eye: '#0e1d26',
  } as KoiPalette,
};

interface FishBlueprint {
  species: FishSpecies;
  palette: KoiPalette;
  size: number;
  depth: number;
  burstSpeed: number;
  glideSpeed: number;
  fx: number;
  fy: number;
  followsCursor?: boolean;
}

const DESKTOP_BLUEPRINTS: FishBlueprint[] = [
  // 1 Big Longfin Butterfly Koi
  { species: 'butterfly-koi', palette: PALETTES.butterflyKohaku, size: 82, depth: 0.38, burstSpeed: 48, glideSpeed: 21, fx: 0.80, fy: 0.22 },
  // 1 Medium Classic Koi (the 1 subtly cursor-curious fish)
  { species: 'koi', palette: PALETTES.koiChampagne, size: 64, depth: 0.45, burstSpeed: 54, glideSpeed: 24, fx: 0.24, fy: 0.32, followsCursor: true },
  // 1 Medium Plump Fantail Goldfish
  { species: 'fantail', palette: PALETTES.fantailSakura, size: 48, depth: 0.44, burstSpeed: 46, glideSpeed: 20, fx: 0.18, fy: 0.72 },
  // 1 Medium-Small Jewel Veil-Comet
  { species: 'veil-comet', palette: PALETTES.veilCometSapphire, size: 44, depth: 0.48, burstSpeed: 60, glideSpeed: 27, fx: 0.82, fy: 0.76 },
  // 1 Small Nimble Medaka Minnow
  { species: 'minnow', palette: PALETTES.minnowMedakaA, size: 28, depth: 0.42, burstSpeed: 66, glideSpeed: 30, fx: 0.50, fy: 0.18 },
];

const MOBILE_BLUEPRINTS: FishBlueprint[] = [
  { species: 'butterfly-koi', palette: PALETTES.butterflyKohaku, size: 62, depth: 0.40, burstSpeed: 48, glideSpeed: 21, fx: 0.76, fy: 0.26 },
  { species: 'fantail', palette: PALETTES.fantailSakura, size: 40, depth: 0.48, burstSpeed: 46, glideSpeed: 20, fx: 0.22, fy: 0.66 },
  { species: 'minnow', palette: PALETTES.minnowMedakaA, size: 25, depth: 0.44, burstSpeed: 64, glideSpeed: 29, fx: 0.52, fy: 0.22 },
];

function wrapAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function resetSpineAt(fish: PondFish, x: number, y: number, angle: number) {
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

function createFishFromBlueprint(bp: FishBlueprint, index: number, w: number, h: number): PondFish {
  const morph = SPECIES_MORPHOLOGY[bp.species];
  const x = w * bp.fx + (Math.random() - 0.5) * 40;
  const y = h * bp.fy + (Math.random() - 0.5) * 40;
  const angle = Math.random() * Math.PI * 2;
  const segLen = bp.size / (SEGMENTS - 1);
  const halfBase = bp.size * morph.halfWidthRatio;
  const widthProfile = morph.widthWeights.map((weight) => halfBase * weight);
  const isBurstStart = index % 2 === 0;

  const fish: PondFish = {
    species: bp.species,
    morph,
    x,
    y,
    angle,
    turnRate: 0,
    speed: isBurstStart ? bp.burstSpeed * 0.72 : bp.glideSpeed,
    burstSpeed: bp.burstSpeed,
    glideSpeed: bp.glideSpeed,
    size: bp.size,
    depth: bp.depth,
    mode: isBurstStart ? 'burst' : 'glide',
    modeTimer: isBurstStart ? 0.9 + Math.random() * 0.7 : 1.8 + Math.random() * 2.0,
    swimPhase: Math.random() * Math.PI * 2,
    tailAmp: bp.size * (isBurstStart ? 0.085 : 0.032),
    fleePhase: 'none',
    fleeTimer: 0,
    fearCooldown: 0,
    fleeAngle: angle,
    fleeStrength: 1.0,
    wanderX: w * (0.14 + Math.random() * 0.72),
    wanderY: h * (0.14 + Math.random() * 0.72),
    wanderTimer: 4 + Math.random() * 5,
    ringCooldown: 0,
    orbitPhase: Math.random() * Math.PI * 2,
    orbitRadius: 125 + Math.random() * 70,
    moodPhase: Math.random() * Math.PI * 2,
    followsCursor: Boolean(bp.followsCursor),
    palette: bp.palette,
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

function updateFishSpine(fish: PondFish, dt: number, speedScale: number) {
  // Stage A: Smooth trail chain forming natural C-curves along the turn arc
  fish.segBaseX[0] = fish.x;
  fish.segBaseY[0] = fish.y;

  let prevHeading = fish.angle;
  const stiffness = Math.min(1, dt * (fish.fleePhase === 'c-snap' ? 2.4 : 4.5));

  for (let i = 1; i < SEGMENTS; i++) {
    const px = fish.segBaseX[i - 1];
    const py = fish.segBaseY[i - 1];
    const dx = fish.segBaseX[i] - px;
    const dy = fish.segBaseY[i] - py;
    let backAngle = Math.atan2(dy, dx);
    const idealBack = prevHeading + Math.PI;
    backAngle += wrapAngle(idealBack - backAngle) * stiffness * 0.35;

    fish.segBaseX[i] = px + Math.cos(backAngle) * fish.segLen;
    fish.segBaseY[i] = py + Math.sin(backAngle) * fish.segLen;
    prevHeading = backAngle + Math.PI;
  }

  // Stage B: Traveling subcarangiform S-wave scaled by swimming/escape phase
  let phaseSpeed = fish.mode === 'burst' ? 6.4 : 2.3;
  let targetTailAmp = fish.mode === 'burst' ? fish.size * 0.105 : fish.size * 0.028;

  if (fish.fleePhase === 'c-snap') {
    phaseSpeed = 12.0;
    targetTailAmp = fish.size * 0.17;
  } else if (fish.fleePhase === 'sprint') {
    phaseSpeed = 16.5;
    targetTailAmp = fish.size * 0.145;
  } else if (fish.fleePhase === 'recover') {
    phaseSpeed = 2.0;
    targetTailAmp = fish.size * 0.025;
  }

  fish.swimPhase += dt * phaseSpeed * Math.max(0.5, speedScale);
  const ampBlend = fish.fleePhase === 'c-snap' || fish.fleePhase === 'sprint' ? 12.0 : 4.4;
  fish.tailAmp += (targetTailAmp - fish.tailAmp) * (1 - Math.exp(-ampBlend * dt));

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

function getNormals(fish: PondFish): { nx: number[]; ny: number[] } {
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
  fish: PondFish,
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

function drawCaudalTailFin(
  ctx: CanvasRenderingContext2D,
  fish: PondFish,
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

  const finLen = fish.size * fish.morph.tailLenRatio;
  const finSpread = fish.size * fish.morph.tailSpreadRatio;
  const whip = Math.sin(fish.swimPhase - 5.1) * (fish.tailAmp * 1.15);

  const l1X = bx + tx * finLen + nx[baseIdx] * (finSpread + whip);
  const l1Y = by + ty * finLen + ny[baseIdx] * (finSpread + whip);
  const l2X = bx + tx * finLen - nx[baseIdx] * (finSpread - whip);
  const l2Y = by + ty * finLen - ny[baseIdx] * (finSpread - whip);
  const notchRatio = fish.species === 'fantail' ? 0.68 : fish.species === 'minnow' ? 0.48 : 0.58;
  const notchX = bx + tx * (finLen * notchRatio) + nx[baseIdx] * (whip * 0.65);
  const notchY = by + ty * (finLen * notchRatio) + ny[baseIdx] * (whip * 0.65);

  ctx.beginPath();
  ctx.moveTo(bx + nx[baseIdx] * 1.2, by + ny[baseIdx] * 1.2);
  ctx.quadraticCurveTo(
    bx + tx * (finLen * 0.42) + nx[baseIdx] * (finSpread * 0.88 + whip * 0.35),
    by + ty * (finLen * 0.42) + ny[baseIdx] * (finSpread * 0.88 + whip * 0.35),
    l1X,
    l1Y
  );
  ctx.quadraticCurveTo(notchX, notchY, l2X, l2Y);
  ctx.quadraticCurveTo(
    bx + tx * (finLen * 0.42) - nx[baseIdx] * (finSpread * 0.88 - whip * 0.35),
    by + ty * (finLen * 0.42) - ny[baseIdx] * (finSpread * 0.88 - whip * 0.35),
    bx - nx[baseIdx] * 1.2,
    by - ny[baseIdx] * 1.2
  );
  ctx.closePath();

  if (shadowColor) {
    ctx.fillStyle = shadowColor;
    ctx.fill();
    return;
  }

  const grad = ctx.createLinearGradient(bx, by, bx + tx * finLen, by + ty * finLen);
  grad.addColorStop(0, isLight ? fish.palette.finBaseLight : fish.palette.finBaseDark);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fill();

  const rayCount = fish.morph.finRayCount;
  ctx.strokeStyle = isLight ? fish.palette.finRayLight : fish.palette.finRayDark;
  ctx.lineWidth = 0.65;
  for (let r = 0; r < rayCount; r++) {
    const frac = rayCount === 1 ? 0 : (r / (rayCount - 1)) * 2 - 1;
    const spreadFrac = frac * 0.68;
    const lenFrac = Math.abs(frac) < 0.2 ? notchRatio : 0.88 - Math.abs(frac) * 0.04;
    const endX = bx + tx * (finLen * lenFrac) + nx[baseIdx] * (finSpread * spreadFrac + whip * 0.72);
    const endY = by + ty * (finLen * lenFrac) + ny[baseIdx] * (finSpread * spreadFrac + whip * 0.72);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(
      bx + tx * (finLen * 0.38) + nx[baseIdx] * (finSpread * spreadFrac * 0.45 + whip * 0.3),
      by + ty * (finLen * 0.38) + ny[baseIdx] * (finSpread * spreadFrac * 0.45 + whip * 0.3),
      endX,
      endY
    );
    ctx.stroke();
  }
}

function drawPairedFins(
  ctx: CanvasRenderingContext2D,
  fish: PondFish,
  nx: number[],
  ny: number[],
  isLight: boolean
) {
  const finColor = isLight ? fish.palette.finBaseLight : fish.palette.finBaseDark;
  const isTucked = fish.fleePhase === 'c-snap' || fish.fleePhase === 'sprint';
  const isGliding = (fish.mode === 'glide' || fish.fleePhase === 'recover') && !isTucked;
  const flap = Math.sin(fish.swimPhase * 0.65) * (isTucked ? 0.04 : isGliding ? 0.08 : 0.18);
  const backX = -Math.cos(fish.angle);
  const backY = -Math.sin(fish.angle);

  // Pectoral fins: sleek tucked back during escape sprint, fanned during calm turns/glides
  const baseLen = fish.size * fish.morph.pectoralLenRatio;
  const finLen = isTucked ? baseLen * 0.82 : isGliding ? baseLen * 0.94 : baseLen;
  const lateralMult = isTucked ? 0.28 : 0.62;
  const sweepBack = isTucked ? 1.18 : isGliding ? 1.02 : 0.82;

  for (const side of [-1, 1] as const) {
    const isInnerBrake = !isTucked && side * fish.turnRate > 0.18;
    const rudderScale = isInnerBrake ? 1.18 : 0.94;
    const rootX = fish.renderX[2] + nx[2] * (fish.widthProfile[2] * 0.82 * side);
    const rootY = fish.renderY[2] + ny[2] * (fish.widthProfile[2] * 0.82 * side);
    const spread = side * (0.9 + flap * 0.5) * rudderScale;

    const tipX = rootX + backX * (finLen * sweepBack) + nx[2] * (finLen * lateralMult * spread);
    const tipY = rootY + backY * (finLen * sweepBack) + ny[2] * (finLen * lateralMult * spread);
    const ctrlX = rootX + backX * (finLen * 0.14) + nx[2] * (finLen * (lateralMult + 0.18) * spread);
    const ctrlY = rootY + backY * (finLen * 0.14) + ny[2] * (finLen * (lateralMult + 0.18) * spread);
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

  // Subtle pelvic (ventral) fins for koi, butterfly koi, fantail, and veil-comet
  if (fish.morph.hasPelvic) {
    const pelvicLen = fish.size * (fish.species === 'fantail' ? 0.14 : 0.115);
    const pelvicSpread = isTucked ? 0.22 : 0.45;
    for (const side of [-1, 1] as const) {
      const rootX = fish.renderX[5] + nx[5] * (fish.widthProfile[5] * 0.76 * side);
      const rootY = fish.renderY[5] + ny[5] * (fish.widthProfile[5] * 0.76 * side);
      const tipX = rootX + backX * (pelvicLen * 0.92) + nx[5] * (pelvicLen * pelvicSpread * side);
      const tipY = rootY + backY * (pelvicLen * 0.92) + ny[5] * (pelvicLen * pelvicSpread * side);
      const rearX = fish.renderX[6] + nx[6] * (fish.widthProfile[6] * 0.7 * side);
      const rearY = fish.renderY[6] + ny[6] * (fish.widthProfile[6] * 0.7 * side);

      ctx.beginPath();
      ctx.moveTo(rootX, rootY);
      ctx.quadraticCurveTo(
        rootX + backX * (pelvicLen * 0.25) + nx[5] * (pelvicLen * (pelvicSpread + 0.12) * side),
        rootY + backY * (pelvicLen * 0.25) + ny[5] * (pelvicLen * (pelvicSpread + 0.12) * side),
        tipX,
        tipY
      );
      ctx.lineTo(rearX, rearY);
      ctx.closePath();
      ctx.fillStyle = finColor;
      ctx.fill();
    }
  }
}

function drawDorsalRibbon(
  ctx: CanvasRenderingContext2D,
  fish: PondFish,
  nx: number[],
  ny: number[],
  isLight: boolean
) {
  if (!fish.morph.hasDorsalRibbon) return;
  const flex = Math.sin(fish.swimPhase - 2.1) * (fish.size * 0.022) + fish.turnRate * 1.1;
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
  fish: PondFish,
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
    const wobbleL = 0.78 + 0.34 * Math.sin(i * 2.1 + marking.seed) + 0.14 * Math.cos(i * 3.7 - marking.seed);
    const wobbleR = 0.78 + 0.34 * Math.cos(i * 1.9 + marking.seed * 1.4) + 0.14 * Math.sin(i * 3.1 + marking.seed);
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

function drawFish(ctx: CanvasRenderingContext2D, fish: PondFish, isLight: boolean) {
  const { nx, ny } = getNormals(fish);
  const depthFactor = 1.0 - (fish.depth - 0.36) * 0.44;
  const baseAlpha =
    fish.species === 'minnow'
      ? isLight
        ? 0.56 + depthFactor * 0.22
        : 0.78 + depthFactor * 0.16
      : isLight
        ? 0.62 + depthFactor * 0.20
        : 0.82 + depthFactor * 0.14;

  // Pass 1: Cast shadow (2-layer feathered for big/medium fish, fast single for minnows)
  const shOffX = (fish.species === 'minnow' ? 10 : 16) * fish.depth;
  const shOffY = (fish.species === 'minnow' ? 14 : 22) * fish.depth;
  const outerShadow = isLight ? 'rgba(6, 42, 56, 0.08)' : 'rgba(2, 10, 16, 0.16)';
  const innerShadow = isLight ? 'rgba(6, 42, 56, 0.13)' : 'rgba(2, 10, 16, 0.26)';

  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.85;
  if (fish.species !== 'minnow') {
    traceBodyPath(ctx, fish, nx, ny, shOffX + 1.5, shOffY + 2, 1.12);
    ctx.fillStyle = outerShadow;
    ctx.fill();
  }
  traceBodyPath(ctx, fish, nx, ny, shOffX, shOffY, 0.94);
  ctx.fillStyle = innerShadow;
  ctx.fill();
  drawCaudalTailFin(ctx, fish, nx, ny, shOffX, shOffY, isLight, innerShadow);
  ctx.restore();

  // Pass 2: Flowing translucent pectoral, pelvic, and caudal tail fins
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawPairedFins(ctx, fish, nx, ny, isLight);
  drawCaudalTailFin(ctx, fish, nx, ny, 0, 0, isLight);

  // Pass 3: Sleek body + spine-locked organic markings + 3D cylindrical shading
  traceBodyPath(ctx, fish, nx, ny);
  ctx.fillStyle = isLight ? fish.palette.bodyLight : fish.palette.bodyDark;
  ctx.fill();

  ctx.clip();
  for (const marking of fish.palette.markings) {
    drawOrganicMarking(ctx, fish, nx, ny, marking, isLight);
  }

  traceBodyPath(ctx, fish, nx, ny, 0, 0, 1.0);
  ctx.strokeStyle = isLight ? 'rgba(18, 48, 60, 0.16)' : 'rgba(204, 244, 255, 0.24)';
  ctx.lineWidth = Math.max(1.2, fish.size * (isLight ? 0.055 : 0.032));
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(fish.renderX[0], fish.renderY[0]);
  for (let i = 1; i <= 7; i++) {
    ctx.lineTo(fish.renderX[i], fish.renderY[i]);
  }
  ctx.strokeStyle = isLight ? fish.palette.dorsalSheenLight : fish.palette.dorsalSheenDark;
  ctx.lineWidth = Math.max(1.6, fish.size * 0.072);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = isLight
    ? `rgba(180, 222, 232, ${(fish.depth - 0.24) * 0.28})`
    : `rgba(18, 62, 84, ${(fish.depth - 0.22) * 0.10})`;
  ctx.fillRect(
    fish.x - fish.size * 1.6,
    fish.y - fish.size * 1.6,
    fish.size * 3.2,
    fish.size * 3.2
  );
  ctx.restore();

  // Pass 4: Dorsal fin ribbon + tiny lateral eyes
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawDorsalRibbon(ctx, fish, nx, ny, isLight);

  ctx.globalAlpha = baseAlpha * 0.78;
  ctx.fillStyle = fish.palette.eye;
  const eyeX = fish.renderX[0] * 0.2 + fish.renderX[1] * 0.8;
  const eyeY = fish.renderY[0] * 0.2 + fish.renderY[1] * 0.8;
  const eyeDist = fish.widthProfile[1] * 0.82;
  const eyeR = Math.max(0.85, fish.size * 0.02);
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(eyeX + nx[1] * (eyeDist * side), eyeY + ny[1] * (eyeDist * side), eyeR, 0, Math.PI * 2);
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

    const blueprints = isMobile ? MOBILE_BLUEPRINTS : DESKTOP_BLUEPRINTS;
    const minFrameMs = isMobile ? 33 : 15.5;
    const dprCap = isMobile ? 1 : 1.25;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let lastWinW = viewW;
    let lastWinH = viewH;
    let resizeTimer = 0;

    const fishes: PondFish[] = [];
    const surfaceRings: SurfaceRing[] = [];
    const bubbles: OceanBubble[] = [];
    let stones: OceanStoneCluster[] = [];
    let starfishes: Starfish[] = [];
    let sharks: PondShark[] = [];
    let docHeight = Math.max(
      document.documentElement.scrollHeight,
      window.innerHeight * 3.5
    );

    const spawnSurfaceRing = (x: number, y: number, maxR: number, alpha: number) => {
      if (surfaceRings.length >= MAX_RINGS) {
        surfaceRings.shift();
      }
      surfaceRings.push({ x, y, r: 4, maxR, alpha });
    };

    const triggerFear = (
      fish: PondFish,
      threatX: number,
      threatY: number,
      strength = 1.0,
      allowContagion = true
    ) => {
      if (reducedRef.current) return;
      const awayAngle = Math.atan2(fish.y - threatY, fish.x - threatX);
      fish.fleePhase = 'c-snap';
      fish.fleeTimer = 0.09 + Math.random() * 0.04;
      fish.fearCooldown = 3.5 + Math.random() * 2.0;
      fish.fleeAngle = awayAngle + (Math.random() - 0.5) * 0.55;
      fish.fleeStrength = strength;

      // Tail-snap surface swirl ring right where the fish recoils
      const tailX = fish.renderX[SEGMENTS - 2];
      const tailY = fish.renderY[SEGMENTS - 2];
      if (fish.ringCooldown <= 0) {
        spawnSurfaceRing(
          tailX,
          tailY,
          fish.species === 'minnow' ? 28 : 38 + fish.size * 0.2,
          fish.depth < 0.52 ? 0.16 : 0.10
        );
        fish.ringCooldown = 0.7;
      }

      // Natural fear contagion: nearby fish startle away from the commotion
      if (allowContagion) {
        for (const other of fishes) {
          if (other === fish || other.fleePhase !== 'none') continue;
          const dist = Math.hypot(other.x - fish.x, other.y - fish.y);
          if (dist < 95) {
            triggerFear(other, fish.x, fish.y, 0.65, false);
          }
        }
      }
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

      for (const fish of fishes) {
        if (fish.x < -160 || fish.x > viewW + 160 || fish.y < -160 || fish.y > viewH + 160) {
          resetSpineAt(
            fish,
            viewW * (0.2 + Math.random() * 0.6),
            viewH * (0.2 + Math.random() * 0.6),
            fish.angle
          );
        }
      }

      docHeight = Math.max(document.documentElement.scrollHeight, viewH * 3.5);
      stones = createOceanStones(viewW, viewH, docHeight, isMobile);
      starfishes = createStarfishField(viewW, viewH, docHeight, isMobile);
      repositionSharksIfOut(sharks, viewW, viewH);
    };

    applySize(true);

    for (let i = 0; i < blueprints.length; i++) {
      fishes.push(createFishFromBlueprint(blueprints[i], i, viewW, viewH));
    }
    sharks = createSharkPair(viewW, viewH, isMobile);

    const bubbleCount = isMobile ? 6 : 14;
    for (let i = 0; i < bubbleCount; i++) {
      bubbles.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: 1.0 + Math.random() * 1.1,
        speed: 8 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.12,
      });
    }

    // Passive scroll tracking for seabed starfish parallax and scroll-following shark pair
    let lastScrollY = window.scrollY;
    let currentScrollY = lastScrollY;
    let pendingScrollDelta = 0;
    let scrollVel = 0;
    let lastScrollMs = performance.now();

    const onScroll = () => {
      const now = performance.now();
      const nextY = window.scrollY;
      const dy = nextY - lastScrollY;
      const dtScroll = Math.max(0.016, (now - lastScrollMs) * 0.001);
      lastScrollY = nextY;
      lastScrollMs = now;
      currentScrollY = nextY;
      pendingScrollDelta += dy;
      const instantVel = Math.max(-2400, Math.min(2400, dy / dtScroll));
      scrollVel = scrollVel * 0.35 + instantVel * 0.65;
    };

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
      const now = performance.now();
      const dtSec = Math.max(0.016, (now - lastPtrMs) * 0.001);
      const dist = Math.hypot(e.clientX - lastPtrX, e.clientY - lastPtrY);
      pointerSpeed = Math.min(2000, dist / dtSec);
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      lastPtrMs = now;

      // Direct touch/hover fear check works for BOTH mouse and mobile touch drags
      if (!reducedRef.current) {
        for (const fish of fishes) {
          if (fish.fleePhase !== 'none' && fish.fearCooldown > 0.4) continue;
          const touchRadius = fish.size * 0.54 + 18;
          for (let s = 0; s <= 4; s++) {
            const d = Math.hypot(e.clientX - fish.renderX[s], e.clientY - fish.renderY[s]);
            if (d < touchRadius) {
              triggerFear(fish, e.clientX, e.clientY, 1.0, true);
              break;
            }
          }
        }
        // Gentle water-current nudge on nearby seabed starfish
        nudgeStarfish(starfishes, e.clientX, e.clientY, currentScrollY, 0.38);
      }

      if (e.pointerType !== 'touch') {
        lastMoveMs = now;
        pointerX = e.clientX;
        pointerY = e.clientY;
        hasPointer = true;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedRef.current) return;
      const cx = e.clientX;
      const cy = e.clientY;
      for (const fish of fishes) {
        const dist = Math.hypot(fish.x - cx, fish.y - cy);
        if (dist < fish.size + 95) {
          triggerFear(fish, cx, cy, 1.0, true);
        }
      }
      // Sharks react with a calm, dignified banking curve rather than panicking
      nudgeSharksOnClick(sharks, cx, cy);
      // Stronger gentle water-current push on starfish when clicked/tapped
      nudgeStarfish(starfishes, cx, cy, currentScrollY, 1.0);
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => applySize(false), 150);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const drawAll = (timeSec: number) => {
      ctx.clearRect(0, 0, viewW, viewH);
      const isLight = themeRef.current === 'light';

      // 1. Immovable weathered ocean floor stones & reef boulders
      drawStoneLayer(ctx, stones, currentScrollY, viewW, viewH, timeSec, isLight);

      // 2. Creeping movable seabed starfish
      drawStarfishLayer(ctx, starfishes, currentScrollY, viewW, viewH, timeSec, isLight);

      // 3. Deep bonded male & female reef shark couple
      drawSharkLayer(ctx, sharks, timeSec, isLight);

      // 4. Mid/shallow pond fish (sorted deepest first)
      const sorted = [...fishes].sort((a, b) => b.depth - a.depth);
      for (const fish of sorted) {
        drawFish(ctx, fish, isLight);
      }

      // 5. Delicate rising ocean micro-bubbles / marine specks
      if (bubbles.length > 0) {
        ctx.save();
        for (const b of bubbles) {
          const bx = b.x + Math.sin(timeSec * 0.8 + b.phase) * 8;
          ctx.beginPath();
          ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = isLight
            ? `rgba(255, 255, 255, ${(b.alpha * 1.65).toFixed(3)})`
            : `rgba(186, 238, 248, ${b.alpha.toFixed(3)})`;
          ctx.fill();
        }
        ctx.restore();
      }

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
      drawAll(0);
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
            drawAll(0);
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
        const speedScale = calmRef.current ? 0.50 : 1.0;
        const timeSec = now * 0.001;

        // Consume scroll delta & smoothly decay scroll velocity
        const stepScrollDelta = pendingScrollDelta;
        pendingScrollDelta = 0;
        scrollVel *= Math.exp(-3.8 * dt);

        updateStarfishField(starfishes, dt, viewW, viewH, docHeight, speedScale);

        updateSharkPair(
          sharks,
          dt,
          viewW,
          viewH,
          stepScrollDelta,
          scrollVel,
          speedScale,
          isMobile
        );

        pointerSpeed *= Math.exp(-3.4 * dt);
        const interestAlpha = 1 - Math.exp(-0.42 * dt);
        interestX += (pointerX - interestX) * interestAlpha;
        interestY += (pointerY - interestY) * interestAlpha;
        const pointerActive = hasPointer && now - lastMoveMs < 7000;

        for (let r = surfaceRings.length - 1; r >= 0; r--) {
          surfaceRings[r].r += dt * 42;
          if (surfaceRings[r].r >= surfaceRings[r].maxR) {
            surfaceRings.splice(r, 1);
          }
        }

        // Gentle upward drift for rising ocean micro-bubbles
        for (const b of bubbles) {
          b.y -= b.speed * speedScale * dt;
          if (b.y < -10) {
            b.y = viewH + 10;
            b.x = Math.random() * viewW;
          }
        }

        for (let i = 0; i < fishes.length; i++) {
          const fish = fishes[i];
          fish.ringCooldown = Math.max(0, fish.ringCooldown - dt);
          fish.fearCooldown = Math.max(0, fish.fearCooldown - dt);

          // Advance 3-phase C-Start fear/escape state machine
          if (fish.fleePhase !== 'none') {
            fish.fleeTimer -= dt;
            if (fish.fleeTimer <= 0) {
              if (fish.fleePhase === 'c-snap') {
                fish.fleePhase = 'sprint';
                fish.fleeTimer = 0.45 + Math.random() * 0.35;
              } else if (fish.fleePhase === 'sprint') {
                fish.fleePhase = 'recover';
                fish.fleeTimer = 1.4 + Math.random() * 1.1;
                fish.mode = 'glide';
                fish.modeTimer = 2.0 + Math.random() * 1.6;
              } else {
                fish.fleePhase = 'none';
              }
            }
          } else {
            // Calm burst-and-glide cadence
            fish.modeTimer -= dt;
            if (fish.modeTimer <= 0) {
              if (fish.mode === 'burst') {
                fish.mode = 'glide';
                fish.modeTimer = 1.8 + Math.random() * 2.0;
              } else {
                fish.mode = 'burst';
                fish.modeTimer = 0.9 + Math.random() * 0.7;
                if (fish.depth < 0.46 && fish.ringCooldown <= 0 && !calmRef.current && fish.species !== 'minnow') {
                  spawnSurfaceRing(fish.x, fish.y, 34, 0.09);
                  fish.ringCooldown = 5.0 + Math.random() * 3.0;
                }
              }
            }
          }

          fish.wanderTimer -= dt;
          if (fish.wanderTimer <= 0 || Math.hypot(fish.wanderX - fish.x, fish.wanderY - fish.y) < 75) {
            let bestX = viewW * (0.10 + Math.random() * 0.80);
            let bestY = viewH * (0.12 + Math.random() * 0.76);
            for (let attempt = 0; attempt < 4; attempt++) {
              const candX = viewW * (0.10 + Math.random() * 0.80);
              const candY = viewH * (0.12 + Math.random() * 0.76);
              let minOtherDist = Infinity;
              for (let j = 0; j < fishes.length; j++) {
                if (i === j) continue;
                minOtherDist = Math.min(minOtherDist, Math.hypot(candX - fishes[j].wanderX, candY - fishes[j].wanderY));
              }
              if (minOtherDist > 210) {
                bestX = candX;
                bestY = candY;
                break;
              }
            }
            fish.wanderX = bestX;
            fish.wanderY = bestY;
            fish.wanderTimer = 5.5 + Math.random() * 5.5;
          }

          let steerX = 0;
          let steerY = 0;
          let turnCap = MAX_TURN_RATE * dt;
          let targetSpeed = fish.mode === 'burst' ? fish.burstSpeed : fish.glideSpeed;
          let accelRate = fish.mode === 'burst' ? 3.2 : 1.45;

          if (fish.fleePhase === 'c-snap') {
            steerX = Math.cos(fish.fleeAngle);
            steerY = Math.sin(fish.fleeAngle);
            turnCap = 9.5 * dt; // Instant biological C-start snap turn away
            targetSpeed = fish.morph.escapeSpeed * 0.52 * fish.fleeStrength;
            accelRate = 10.0;
          } else if (fish.fleePhase === 'sprint') {
            steerX = Math.cos(fish.fleeAngle);
            steerY = Math.sin(fish.fleeAngle);
            turnCap = 3.2 * dt;
            targetSpeed = fish.morph.escapeSpeed * fish.fleeStrength;
            accelRate = 8.5;
          } else {
            let targetX = fish.wanderX;
            let targetY = fish.wanderY;

            // Subtle, unnoticeable cursor curiosity on Fish 0 only when not wary
            if (fish.followsCursor && pointerActive && !isMobile && fish.fearCooldown <= 0.1) {
              fish.orbitPhase += dt * 0.21;
              fish.moodPhase += (dt * Math.PI * 2) / 22;
              const curiosity = 0.31 + Math.sin(fish.moodPhase) * 0.19;

              const orbitX = interestX + Math.sin(fish.orbitPhase) * fish.orbitRadius;
              const orbitY = interestY + Math.sin(fish.orbitPhase * 2.0) * (fish.orbitRadius * 0.56);
              targetX = fish.wanderX * (1 - curiosity) + orbitX * curiosity;
              targetY = fish.wanderY * (1 - curiosity) + orbitY * curiosity;

              if (pointerSpeed > 800) {
                const away = Math.atan2(fish.y - pointerY, fish.x - pointerX);
                targetX = fish.x + Math.cos(away + 1.1) * 190;
                targetY = fish.y + Math.sin(away + 1.1) * 190;
              }
            }

            const desiredHeading = Math.atan2(targetY - fish.y, targetX - fish.x);
            steerX = Math.cos(desiredHeading);
            steerY = Math.sin(desiredHeading);

            // Wide personal-space separation so fish never clump into a group
            for (let j = 0; j < fishes.length; j++) {
              if (i === j) continue;
              const other = fishes[j];
              const dx = fish.x - other.x;
              const dy = fish.y - other.y;
              const d = Math.hypot(dx, dy);
              const sepDist = Math.max(175, (fish.size + other.size) * 1.65);
              if (d < sepDist && d > 1) {
                const push = ((sepDist - d) / sepDist) * 1.6;
                steerX += (dx / d) * push;
                steerY += (dy / d) * push;
              }
            }

            // Natural shark avoidance for ALL fish so none follow or crowd the sharks
            for (const shark of sharks) {
              const sdx = fish.x - shark.x;
              const sdy = fish.y - shark.y;
              const sd = Math.hypot(sdx, sdy);
              if (sd < 190 && sd > 1) {
                const avoid = ((190 - sd) / 190) * 2.1;
                steerX += (sdx / sd) * avoid;
                steerY += (sdy / sd) * avoid;
              }
            }

            if (fish.fleePhase === 'recover') {
              targetSpeed = fish.glideSpeed * 0.92;
              accelRate = 1.6; // Smooth hydrodynamic deceleration post-escape
            }
          }

          // Smooth proactive turning before viewport edges (always active so fleeing fish bounce naturally)
          const edgePad = fish.fleePhase === 'none' ? 60 : 48;
          const edgeForce = fish.fleePhase === 'none' ? 1.9 : 3.2;
          if (fish.x < edgePad) steerX += ((edgePad - fish.x) / edgePad) * edgeForce;
          if (fish.x > viewW - edgePad) steerX -= ((fish.x - (viewW - edgePad)) / edgePad) * edgeForce;
          if (fish.y < edgePad) steerY += ((edgePad - fish.y) / edgePad) * edgeForce;
          if (fish.y > viewH - edgePad) steerY -= ((fish.y - (viewH - edgePad)) / edgePad) * edgeForce;

          const desiredAngle = Math.atan2(steerY, steerX);
          const angleDiff = wrapAngle(desiredAngle - fish.angle);
          const appliedTurn = Math.max(-turnCap, Math.min(turnCap, angleDiff));
          fish.angle += appliedTurn;
          const instantTurnRate = dt > 0.001 ? appliedTurn / dt : 0;
          fish.turnRate += (instantTurnRate - fish.turnRate) * (1 - Math.exp(-6.0 * dt));

          const turnSlowdown =
            fish.fleePhase === 'c-snap' || fish.fleePhase === 'sprint'
              ? 1.0
              : 1 - Math.min(0.28, Math.abs(fish.turnRate) * 0.16);
          targetSpeed *= turnSlowdown * (fish.fleePhase === 'none' ? speedScale : Math.max(0.7, speedScale));
          fish.speed += (targetSpeed - fish.speed) * (1 - Math.exp(-accelRate * dt));

          fish.x += Math.cos(fish.angle) * fish.speed * dt;
          fish.y += Math.sin(fish.angle) * fish.speed * dt;

          // Hard safety clamp against exiting far past edges during high-speed sprints
          fish.x = Math.max(-24, Math.min(viewW + 24, fish.x));
          fish.y = Math.max(-24, Math.min(viewH + 24, fish.y));

          updateFishSpine(fish, dt, speedScale);
        }

        drawAll(timeSec);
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
      window.removeEventListener('scroll', onScroll);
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
