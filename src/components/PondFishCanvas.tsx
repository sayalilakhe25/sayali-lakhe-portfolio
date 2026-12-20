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
  spotA: string;
  spotB?: string;
  finDark: string;
  finLight: string;
  eye: string;
}

interface KoiFish {
  x: number;
  y: number;
  angle: number;
  speed: number;
  baseSpeed: number;
  size: number; // total body length in px (38–62)
  depth: number; // 0.38 (shallow) -> 0.82 (deep)
  swimPhase: number;
  glideTimer: number;
  wanderX: number;
  wanderY: number;
  wanderTimer: number;
  dartTimer: number;
  orbitPhase: number;
  orbitRadius: number;
  moodPhase: number;
  followsCursor: boolean;
  palette: KoiPalette;
  segX: number[];
  segY: number[];
  segLen: number;
  widthProfile: number[];
}

const SEGMENTS = 8;
const MAX_TURN_RATE = 1.25; // rad/s natural graceful curve
const MARGIN = 90;

const KOI_PALETTES: KoiPalette[] = [
  // Fish 0 (curious fish — muted champagne-gold & soft coral, blends naturally)
  {
    bodyDark: '#cbb194',
    bodyLight: '#d8b795',
    spotA: '#be6e52',
    spotB: '#e8d7c0',
    finDark: 'rgba(214, 198, 178, 0.36)',
    finLight: 'rgba(244, 232, 214, 0.48)',
    eye: '#10212b',
  },
  // Fish 1: ivory-white & muted vermilion Kohaku
  {
    bodyDark: '#d0d8db',
    bodyLight: '#edf1f2',
    spotA: '#b85038',
    spotB: '#c86043',
    finDark: 'rgba(205, 220, 224, 0.32)',
    finLight: 'rgba(245, 248, 250, 0.46)',
    eye: '#11222c',
  },
  // Fish 2: pearl-silver & charcoal-slate Showa
  {
    bodyDark: '#b2c0c7',
    bodyLight: '#cfd9de',
    spotA: '#2a3d49',
    spotB: '#9e533e',
    finDark: 'rgba(180, 198, 206, 0.30)',
    finLight: 'rgba(220, 230, 235, 0.44)',
    eye: '#0e1d26',
  },
  // Fish 3: muted amber-copper koi
  {
    bodyDark: '#bc7d54',
    bodyLight: '#cb885b',
    spotA: '#8b4730',
    spotB: '#dfc19c',
    finDark: 'rgba(206, 152, 114, 0.32)',
    finLight: 'rgba(232, 186, 148, 0.44)',
    eye: '#11212a',
  },
  // Fish 4: slender soft silver-teal pond fish
  {
    bodyDark: '#8eb5bd',
    bodyLight: '#7ea8b2',
    spotA: '#547b86',
    finDark: 'rgba(155, 200, 208, 0.30)',
    finLight: 'rgba(182, 218, 224, 0.42)',
    eye: '#0d202b',
  },
];

function wrapAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function createFish(
  index: number,
  w: number,
  h: number,
  followsCursor: boolean
): KoiFish {
  const configs = [
    { size: 50, depth: 0.46, baseSpeed: 36, fx: 0.28, fy: 0.36 },
    { size: 58, depth: 0.42, baseSpeed: 32, fx: 0.72, fy: 0.28 },
    { size: 52, depth: 0.58, baseSpeed: 34, fx: 0.62, fy: 0.74 },
    { size: 44, depth: 0.68, baseSpeed: 38, fx: 0.20, fy: 0.72 },
    { size: 40, depth: 0.78, baseSpeed: 40, fx: 0.84, fy: 0.58 },
  ];
  const cfg = configs[index % configs.length];
  const x = w * cfg.fx + (Math.random() - 0.5) * 80;
  const y = h * cfg.fy + (Math.random() - 0.5) * 80;
  const angle = Math.random() * Math.PI * 2;
  const segLen = cfg.size / (SEGMENTS - 1);

  const segX: number[] = [];
  const segY: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    segX.push(x - Math.cos(angle) * segLen * i);
    segY.push(y - Math.sin(angle) * segLen * i);
  }

  // Organic koi width taper from blunt snout -> full shoulders -> narrow peduncle
  const halfBase = cfg.size * (index === 4 ? 0.145 : 0.185);
  const widthProfile = [
    halfBase * 0.58, // snout/head
    halfBase * 0.98, // cheeks
    halfBase * 1.0, // broad shoulders
    halfBase * 0.88, // mid-torso
    halfBase * 0.68, // lower torso
    halfBase * 0.46, // rear taper
    halfBase * 0.28, // tail base
    halfBase * 0.14, // caudal peduncle
  ];

  return {
    x,
    y,
    angle,
    speed: cfg.baseSpeed,
    baseSpeed: cfg.baseSpeed,
    size: cfg.size,
    depth: cfg.depth,
    swimPhase: Math.random() * Math.PI * 2,
    glideTimer: 1.5 + Math.random() * 3.5,
    wanderX: Math.random() * w,
    wanderY: Math.random() * h,
    wanderTimer: 2 + Math.random() * 4,
    dartTimer: 0,
    orbitPhase: Math.random() * Math.PI * 2,
    orbitRadius: 115 + Math.random() * 50,
    moodPhase: Math.random() * Math.PI * 2,
    followsCursor,
    palette: KOI_PALETTES[index % KOI_PALETTES.length],
    segX,
    segY,
    segLen,
    widthProfile,
  };
}

function updateFishSpine(fish: KoiFish, dt: number, speedScale: number) {
  const waveAmp = 0.06 + Math.min(1, fish.speed / 55) * 0.13;
  fish.swimPhase += dt * (4.2 + fish.speed * 0.085) * Math.max(0.45, speedScale);

  fish.segX[0] = fish.x;
  fish.segY[0] = fish.y;

  for (let i = 1; i < SEGMENTS; i++) {
    const prevX = fish.segX[i - 1];
    const prevY = fish.segY[i - 1];
    const dx = fish.segX[i] - prevX;
    const dy = fish.segY[i] - prevY;
    let segAngle = Math.atan2(dy, dx);

    // Smooth traveling lateral undulation increasing from head to tail
    const frac = i / (SEGMENTS - 1);
    const swayMask = 0.06 + frac * frac * 0.94;
    const sway = Math.sin(fish.swimPhase - i * 0.72) * waveAmp * swayMask;
    segAngle += sway * dt * 8.0;

    fish.segX[i] = prevX + Math.cos(segAngle) * fish.segLen;
    fish.segY[i] = prevY + Math.sin(segAngle) * fish.segLen;
  }
}

function getNormals(fish: KoiFish): { nx: number[]; ny: number[] } {
  const nx: number[] = [];
  const ny: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const ax = i === 0 ? fish.segX[0] : fish.segX[i - 1];
    const ay = i === 0 ? fish.segY[0] : fish.segY[i - 1];
    const bx = i === SEGMENTS - 1 ? fish.segX[i] : fish.segX[i + 1];
    const by = i === SEGMENTS - 1 ? fish.segY[i] : fish.segY[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    // Perpendicular left normal pointing away from tail->head
    nx.push(dy / len);
    ny.push(-dx / len);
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
  const lx: number[] = [];
  const ly: number[] = [];
  const rx: number[] = [];
  const ry: number[] = [];

  for (let i = 0; i < SEGMENTS; i++) {
    const w = fish.widthProfile[i] * widthScale;
    lx.push(fish.segX[i] + nx[i] * w + offsetX);
    ly.push(fish.segY[i] + ny[i] * w + offsetY);
    rx.push(fish.segX[i] - nx[i] * w + offsetX);
    ry.push(fish.segY[i] - ny[i] * w + offsetY);
  }

  const headDirX = Math.cos(fish.angle);
  const headDirY = Math.sin(fish.angle);
  const snoutX = fish.segX[0] + headDirX * (fish.size * 0.085) + offsetX;
  const snoutY = fish.segY[0] + headDirY * (fish.size * 0.085) + offsetY;

  ctx.beginPath();
  ctx.moveTo(snoutX, snoutY);
  ctx.quadraticCurveTo(lx[0], ly[0], lx[1], ly[1]);
  for (let i = 1; i < SEGMENTS - 1; i++) {
    const mx = (lx[i] + lx[i + 1]) * 0.5;
    const my = (ly[i] + ly[i + 1]) * 0.5;
    ctx.quadraticCurveTo(lx[i], ly[i], mx, my);
  }
  ctx.lineTo(lx[SEGMENTS - 1], ly[SEGMENTS - 1]);
  ctx.lineTo(rx[SEGMENTS - 1], ry[SEGMENTS - 1]);
  for (let i = SEGMENTS - 2; i >= 1; i--) {
    const mx = (rx[i] + rx[i + 1]) * 0.5;
    const my = (ry[i] + ry[i + 1]) * 0.5;
    ctx.quadraticCurveTo(rx[i], ry[i], mx, my);
  }
  ctx.quadraticCurveTo(rx[0], ry[0], snoutX, snoutY);
  ctx.closePath();
}

function drawTailFin(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
  nx: number[],
  ny: number[],
  offsetX: number,
  offsetY: number,
  fillStyle: string
) {
  const baseIdx = SEGMENTS - 1;
  const prevIdx = SEGMENTS - 2;
  const tailDirX = fish.segX[baseIdx] - fish.segX[prevIdx];
  const tailDirY = fish.segY[baseIdx] - fish.segY[prevIdx];
  const tailLen = Math.hypot(tailDirX, tailDirY) || 1;
  const tx = tailDirX / tailLen;
  const ty = tailDirY / tailLen;

  const bx = fish.segX[baseIdx] + offsetX;
  const by = fish.segY[baseIdx] + offsetY;
  const tailSway = Math.sin(fish.swimPhase - 4.4) * (fish.size * 0.08);
  const finLen = fish.size * 0.28;
  const finSpread = fish.size * 0.17;

  const tipCenterX = bx + tx * (finLen * 0.65) + nx[baseIdx] * (tailSway * 0.6);
  const tipCenterY = by + ty * (finLen * 0.65) + ny[baseIdx] * (tailSway * 0.6);

  const lobe1X = bx + tx * finLen + nx[baseIdx] * (finSpread + tailSway);
  const lobe1Y = by + ty * finLen + ny[baseIdx] * (finSpread + tailSway);
  const lobe2X = bx + tx * finLen - nx[baseIdx] * (finSpread - tailSway);
  const lobe2Y = by + ty * finLen - ny[baseIdx] * (finSpread - tailSway);

  ctx.beginPath();
  ctx.moveTo(bx + nx[baseIdx] * 1.4, by + ny[baseIdx] * 1.4);
  ctx.quadraticCurveTo(
    bx + tx * (finLen * 0.45) + nx[baseIdx] * (finSpread * 0.9 + tailSway * 0.35),
    by + ty * (finLen * 0.45) + ny[baseIdx] * (finSpread * 0.9 + tailSway * 0.35),
    lobe1X,
    lobe1Y
  );
  ctx.quadraticCurveTo(tipCenterX, tipCenterY, lobe2X, lobe2Y);
  ctx.quadraticCurveTo(
    bx + tx * (finLen * 0.45) - nx[baseIdx] * (finSpread * 0.9 - tailSway * 0.35),
    by + ty * (finLen * 0.45) - ny[baseIdx] * (finSpread * 0.9 - tailSway * 0.35),
    bx - nx[baseIdx] * 1.4,
    by - ny[baseIdx] * 1.4
  );
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

function drawPectoralFins(
  ctx: CanvasRenderingContext2D,
  fish: KoiFish,
  nx: number[],
  ny: number[],
  fillStyle: string
) {
  const flap = Math.sin(fish.swimPhase * 0.68) * 0.22;
  const shoulderX = fish.segX[2];
  const shoulderY = fish.segY[2];
  const backX = -Math.cos(fish.angle);
  const backY = -Math.sin(fish.angle);
  const w = fish.widthProfile[2] * 0.85;
  const finLen = fish.size * 0.23;

  for (const side of [-1, 1] as const) {
    const rootX = shoulderX + nx[2] * (w * side);
    const rootY = shoulderY + ny[2] * (w * side);
    const sweep = side * (1.0 + flap * 0.5);
    const tipX = rootX + backX * (finLen * 0.85) + nx[2] * (finLen * 0.65 * sweep);
    const tipY = rootY + backY * (finLen * 0.85) + ny[2] * (finLen * 0.65 * sweep);
    const ctrlX = rootX + backX * (finLen * 0.1) + nx[2] * (finLen * 0.82 * sweep);
    const ctrlY = rootY + backY * (finLen * 0.1) + ny[2] * (finLen * 0.82 * sweep);
    const baseRearX = fish.segX[3] + nx[3] * (fish.widthProfile[3] * 0.8 * side);
    const baseRearY = fish.segY[3] + ny[3] * (fish.widthProfile[3] * 0.8 * side);

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.quadraticCurveTo(
      (tipX + baseRearX) * 0.5,
      (tipY + baseRearY) * 0.5,
      baseRearX,
      baseRearY
    );
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
}

function drawFish(ctx: CanvasRenderingContext2D, fish: KoiFish, isLight: boolean) {
  const { nx, ny } = getNormals(fish);
  const depthFactor = 1.0 - (fish.depth - 0.38) * 0.42;
  const baseAlpha = isLight
    ? 0.60 + depthFactor * 0.18
    : 0.56 + depthFactor * 0.18;

  // Pass 1: Pond-floor cast shadow (layered translucent polygons, zero shadowBlur)
  const shOffX = 13 * fish.depth;
  const shOffY = 18 * fish.depth;
  const shadowColor = isLight
    ? 'rgba(7, 48, 62, 0.13)'
    : 'rgba(2, 12, 18, 0.28)';

  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.72;
  traceBodyPath(ctx, fish, nx, ny, shOffX, shOffY, 0.96);
  ctx.fillStyle = shadowColor;
  ctx.fill();
  drawTailFin(ctx, fish, nx, ny, shOffX, shOffY, shadowColor);
  ctx.restore();

  // Pass 2: Translucent undulating pectoral fins & caudal tail fin
  const finColor = isLight ? fish.palette.finLight : fish.palette.finDark;
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  drawPectoralFins(ctx, fish, nx, ny, finColor);
  drawTailFin(ctx, fish, nx, ny, 0, 0, finColor);

  // Pass 3: Tapered organic koi body + dorsal markings + tiny lateral eyes
  traceBodyPath(ctx, fish, nx, ny);
  ctx.fillStyle = isLight ? fish.palette.bodyLight : fish.palette.bodyDark;
  ctx.fill();

  // Subtle dorsal markings clipped cleanly inside the koi silhouette
  ctx.clip();
  ctx.fillStyle = fish.palette.spotA;
  ctx.globalAlpha = baseAlpha * 0.85;
  ctx.beginPath();
  ctx.ellipse(
    fish.segX[1],
    fish.segY[1],
    fish.widthProfile[1] * 0.85,
    fish.widthProfile[1] * 0.65,
    fish.angle,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(
    fish.segX[3],
    fish.segY[3],
    fish.widthProfile[3] * 1.15,
    fish.widthProfile[3] * 0.72,
    fish.angle + 0.18,
    0,
    Math.PI * 2
  );
  ctx.fill();

  if (fish.palette.spotB) {
    ctx.fillStyle = fish.palette.spotB;
    ctx.globalAlpha = baseAlpha * 0.72;
    ctx.beginPath();
    ctx.ellipse(
      fish.segX[5],
      fish.segY[5],
      fish.widthProfile[4] * 0.9,
      fish.widthProfile[4] * 0.56,
      fish.angle - 0.14,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Subtle underwater depth veil so deeper fish sit naturally beneath the surface
  ctx.globalAlpha = 1;
  ctx.fillStyle = isLight
    ? `rgba(182, 224, 232, ${(fish.depth - 0.25) * 0.28})`
    : `rgba(14, 48, 64, ${(fish.depth - 0.22) * 0.34})`;
  ctx.fillRect(
    fish.x - fish.size * 1.6,
    fish.y - fish.size * 1.6,
    fish.size * 3.2,
    fish.size * 3.2
  );
  ctx.restore();

  // Tiny lateral eyes
  ctx.save();
  ctx.globalAlpha = baseAlpha * 0.78;
  ctx.fillStyle = fish.palette.eye;
  const eyeDist = fish.widthProfile[0] * 0.76;
  const eyeR = Math.max(1.0, fish.size * 0.022);
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(
      fish.segX[0] + nx[0] * (eyeDist * side),
      fish.segY[0] + ny[0] * (eyeDist * side),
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
    };

    applySize(true);

    const fishes: KoiFish[] = [];
    for (let i = 0; i < fishCount; i++) {
      fishes.push(createFish(i, viewW, viewH, i === 0));
    }

    // Mouse tracking for subtle, unnoticeable cursor curiosity on Fish 0 only
    let hasPointer = false;
    let pointerX = viewW * 0.5;
    let pointerY = viewH * 0.5;
    let lastPtrX = pointerX;
    let lastPtrY = pointerY;
    let lastPtrMs = performance.now();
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
        if (dist < 130 && dist > 1) {
          // Gentle natural startle away from ripple splash
          const awayAngle = Math.atan2(dy, dx);
          fish.angle += wrapAngle(awayAngle - fish.angle) * 0.48;
          fish.dartTimer = 1.0 + Math.random() * 0.5;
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
      // Draw deepest fish first so shallow fish naturally swim above them
      const sorted = [...fishes].sort((a, b) => b.depth - a.depth);
      for (const fish of sorted) {
        drawFish(ctx, fish, isLight);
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
        const speedScale = calmRef.current ? 0.45 : 1.0;

        // Smooth pointer speed decay and ~2-second lagged interest point
        pointerSpeed *= Math.exp(-3.5 * dt);
        const interestAlpha = 1 - Math.exp(-0.55 * dt);
        interestX += (pointerX - interestX) * interestAlpha;
        interestY += (pointerY - interestY) * interestAlpha;

        for (let i = 0; i < fishes.length; i++) {
          const fish = fishes[i];
          fish.wanderTimer -= dt;
          if (
            fish.wanderTimer <= 0 ||
            Math.hypot(fish.wanderX - fish.x, fish.wanderY - fish.y) < 60
          ) {
            fish.wanderX = viewW * (0.08 + Math.random() * 0.84);
            fish.wanderY = viewH * (0.08 + Math.random() * 0.84);
            fish.wanderTimer = 4.5 + Math.random() * 5.5;
          }

          let targetX = fish.wanderX;
          let targetY = fish.wanderY;

          // Subtle, unnoticeable cursor curiosity on Fish 0 only
          if (fish.followsCursor && hasPointer && !isMobile) {
            fish.orbitPhase += dt * 0.22;
            fish.moodPhase += dt * (Math.PI * 2) / 18;
            // Slow mood wave between 0.18 and 0.58 so it drifts away and returns naturally
            const curiosity = 0.38 + Math.sin(fish.moodPhase) * 0.20;

            const orbitX = interestX + Math.cos(fish.orbitPhase) * fish.orbitRadius;
            const orbitY = interestY + Math.sin(fish.orbitPhase) * (fish.orbitRadius * 0.8);

            targetX = fish.wanderX * (1 - curiosity) + orbitX * curiosity;
            targetY = fish.wanderY * (1 - curiosity) + orbitY * curiosity;

            // Natural shyness: bank smoothly away if too close or cursor moves quickly
            const distToCursor = Math.hypot(fish.x - pointerX, fish.y - pointerY);
            if (distToCursor < 115 || pointerSpeed > 850) {
              const away = Math.atan2(fish.y - pointerY, fish.x - pointerX);
              const tangent = away + (i % 2 === 0 ? 1.15 : -1.15);
              targetX = fish.x + Math.cos(tangent) * 180;
              targetY = fish.y + Math.sin(tangent) * 180;
            }
          }

          // Gentle separation between fish so they never stack
          let steerX = Math.cos(Math.atan2(targetY - fish.y, targetX - fish.x));
          let steerY = Math.sin(Math.atan2(targetY - fish.y, targetX - fish.x));

          for (let j = 0; j < fishes.length; j++) {
            if (i === j) continue;
            const other = fishes[j];
            const dx = fish.x - other.x;
            const dy = fish.y - other.y;
            const d = Math.hypot(dx, dy);
            if (d < 92 && d > 1) {
              const push = ((92 - d) / 92) * 1.15;
              steerX += (dx / d) * push;
              steerY += (dy / d) * push;
            }
          }

          // Soft turn back inside pond bounds with generous off-edge margin
          if (fish.x < 40) steerX += 0.9;
          if (fish.x > viewW - 40) steerX -= 0.9;
          if (fish.y < 40) steerY += 0.9;
          if (fish.y > viewH - 40) steerY -= 0.9;

          const desiredAngle = Math.atan2(steerY, steerX);
          const angleDiff = wrapAngle(desiredAngle - fish.angle);
          const maxStep = MAX_TURN_RATE * dt * (fish.dartTimer > 0 ? 1.6 : 1.0);
          fish.angle += Math.max(-maxStep, Math.min(maxStep, angleDiff));

          // Natural burst-and-glide speed modulation (26–54 px/s)
          fish.glideTimer -= dt;
          if (fish.glideTimer <= 0) {
            fish.glideTimer = 2.0 + Math.random() * 3.8;
          }
          const glideWave = 0.84 + Math.sin(fish.swimPhase * 0.25) * 0.22;
          let targetSpeed = Math.max(26, Math.min(54, fish.baseSpeed * glideWave));
          if (fish.dartTimer > 0) {
            fish.dartTimer = Math.max(0, fish.dartTimer - dt);
            targetSpeed = 54;
          }
          targetSpeed *= speedScale;
          fish.speed += (targetSpeed - fish.speed) * (1 - Math.exp(-3.0 * dt));

          fish.x += Math.cos(fish.angle) * fish.speed * dt;
          fish.y += Math.sin(fish.angle) * fish.speed * dt;

          // Keep fish within soft viewport envelope
          if (fish.x < -MARGIN) fish.x = viewW + MARGIN * 0.5;
          if (fish.x > viewW + MARGIN) fish.x = -MARGIN * 0.5;
          if (fish.y < -MARGIN) fish.y = viewH + MARGIN * 0.5;
          if (fish.y > viewH + MARGIN) fish.y = -MARGIN * 0.5;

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
