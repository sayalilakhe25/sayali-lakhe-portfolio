export interface Starfish {
  xFrac: number; // horizontal fraction of viewport width
  worldY: number; // resting depth along scrollable document
  radius: number;
  rotation: number;
  armLengths: number[];
  armBends: number[];
  seed: number;
  palette: {
    baseDark: string;
    baseLight: string;
    domeDark: string;
    domeLight: string;
    dotDark: string;
    dotLight: string;
    shadowDark: string;
    shadowLight: string;
  };
}

const STARFISH_PALETTES = [
  // Terracotta ochre
  {
    baseDark: '#a05a42',
    baseLight: '#c46c4e',
    domeDark: '#c47b5c',
    domeLight: '#dc8d6a',
    dotDark: 'rgba(236, 206, 178, 0.52)',
    dotLight: 'rgba(255, 232, 206, 0.62)',
    shadowDark: 'rgba(2, 10, 16, 0.30)',
    shadowLight: 'rgba(8, 44, 58, 0.16)',
  },
  // Dusty coral-rose
  {
    baseDark: '#965458',
    baseLight: '#bd6d70',
    domeDark: '#ba7276',
    domeLight: '#d88a8c',
    dotDark: 'rgba(242, 212, 210, 0.50)',
    dotLight: 'rgba(255, 232, 230, 0.60)',
    shadowDark: 'rgba(2, 10, 16, 0.28)',
    shadowLight: 'rgba(8, 44, 58, 0.15)',
  },
  // Burnt sand-amber
  {
    baseDark: '#9b7444',
    baseLight: '#c29252',
    domeDark: '#c49860',
    domeLight: '#dcaf6e',
    dotDark: 'rgba(246, 228, 192, 0.52)',
    dotLight: 'rgba(255, 240, 206, 0.62)',
    shadowDark: 'rgba(2, 10, 16, 0.28)',
    shadowLight: 'rgba(8, 44, 58, 0.15)',
  },
  // Muted slate-plum
  {
    baseDark: '#6f5a70',
    baseLight: '#917692',
    domeDark: '#8f7690',
    domeLight: '#b094b2',
    dotDark: 'rgba(228, 216, 232, 0.48)',
    dotLight: 'rgba(244, 234, 248, 0.56)',
    shadowDark: 'rgba(2, 10, 16, 0.28)',
    shadowLight: 'rgba(8, 44, 58, 0.15)',
  },
];

export function createStarfishField(
  _viewW: number,
  viewH: number,
  docH: number,
  isMobile: boolean
): Starfish[] {
  const safeDocH = Math.max(docH, viewH * 3.5);
  const count = isMobile ? 5 : 6;
  const desktopAnchors = [
    { xFrac: 0.14, yFrac: 0.045, r: 36 }, // Hero open lower-left margin
    { xFrac: 0.89, yFrac: 0.15, r: 42 },  // Hero/About right edge
    { xFrac: 0.07, yFrac: 0.30, r: 30 },  // Experience left edge
    { xFrac: 0.92, yFrac: 0.47, r: 44 },  // Projects right edge
    { xFrac: 0.09, yFrac: 0.65, r: 32 },  // Skills/Certs left edge
    { xFrac: 0.84, yFrac: 0.82, r: 28 },  // Education/Contact lower area
  ];
  const mobileAnchors = [
    { xFrac: 0.82, yFrac: 0.04, r: 28 },
    { xFrac: 0.12, yFrac: 0.22, r: 24 },
    { xFrac: 0.86, yFrac: 0.42, r: 32 },
    { xFrac: 0.14, yFrac: 0.62, r: 26 },
    { xFrac: 0.80, yFrac: 0.80, r: 30 },
  ];
  const anchors = isMobile ? mobileAnchors : desktopAnchors;

  const stars: Starfish[] = [];
  for (let i = 0; i < count; i++) {
    const a = anchors[i % anchors.length];
    const seed = i * 2.37 + 0.9;
    const armLengths: number[] = [];
    const armBends: number[] = [];
    for (let k = 0; k < 5; k++) {
      armLengths.push(0.90 + 0.18 * (0.5 + 0.5 * Math.sin(seed * 2.1 + k * 1.9)));
      armBends.push(0.11 * Math.sin(seed * 1.7 + k * 2.6));
    }

    stars.push({
      xFrac: a.xFrac,
      worldY: i === 0 ? viewH * (isMobile ? 0.82 : 0.78) : safeDocH * a.yFrac * 0.72,
      radius: a.r,
      rotation: seed * 1.25,
      armLengths,
      armBends,
      seed,
      palette: STARFISH_PALETTES[i % STARFISH_PALETTES.length],
    });
  }
  return stars;
}

function traceStarfishPath(
  ctx: CanvasRenderingContext2D,
  star: Starfish,
  cx: number,
  cy: number,
  timeSec: number,
  radiusScale = 1
) {
  const arms = 5;
  const rBase = star.radius * radiusScale;
  const innerR = rBase * 0.36;

  const tipAngles: number[] = [];
  const tipX: number[] = [];
  const tipY: number[] = [];
  const valX: number[] = [];
  const valY: number[] = [];

  for (let i = 0; i < arms; i++) {
    const baseAngle = star.rotation + (i * Math.PI * 2) / arms;
    const breath = Math.sin(timeSec * 0.45 + star.seed + i * 1.3) * 1.5;
    const tipAngle = baseAngle + star.armBends[i];
    const armLen = rBase * star.armLengths[i] + breath * radiusScale;

    tipAngles.push(tipAngle);
    tipX.push(cx + Math.cos(tipAngle) * armLen);
    tipY.push(cy + Math.sin(tipAngle) * armLen);

    const vAngle = baseAngle + Math.PI / arms;
    valX.push(cx + Math.cos(vAngle) * innerR);
    valY.push(cy + Math.sin(vAngle) * innerR);
  }

  ctx.beginPath();
  ctx.moveTo(valX[arms - 1], valY[arms - 1]);
  for (let i = 0; i < arms; i++) {
    const a = tipAngles[i];
    const armSideSpread = rBase * 0.14;
    const c1X = tipX[i] - Math.cos(a) * (rBase * 0.22) - Math.sin(a) * armSideSpread;
    const c1Y = tipY[i] - Math.sin(a) * (rBase * 0.22) + Math.cos(a) * armSideSpread;
    const c2X = tipX[i] - Math.cos(a) * (rBase * 0.22) + Math.sin(a) * armSideSpread;
    const c2Y = tipY[i] - Math.sin(a) * (rBase * 0.22) - Math.cos(a) * armSideSpread;

    ctx.quadraticCurveTo(c1X, c1Y, tipX[i], tipY[i]);
    ctx.quadraticCurveTo(c2X, c2Y, valX[i], valY[i]);
  }
  ctx.closePath();

  return { tipX, tipY };
}

export function drawStarfishLayer(
  ctx: CanvasRenderingContext2D,
  stars: Starfish[],
  scrollY: number,
  viewW: number,
  viewH: number,
  timeSec: number,
  isLight: boolean
) {
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    const cx = viewW * star.xFrac;
    const cy = star.worldY - scrollY * 0.72;

    if (cy < -90 || cy > viewH + 90) continue;

    // Pass 1: Tight seabed contact shadow (zero shadowBlur)
    ctx.save();
    ctx.globalAlpha = isLight ? 0.85 : 0.90;
    traceStarfishPath(ctx, star, cx + 5, cy + 7, timeSec, 1.03);
    ctx.fillStyle = isLight ? star.palette.shadowLight : star.palette.shadowDark;
    ctx.fill();
    ctx.restore();

    // Pass 2: Smooth organic 5-arm body with 3D central dome radial gradient
    ctx.save();
    ctx.globalAlpha = isLight ? 0.72 : 0.68;
    const { tipX, tipY } = traceStarfishPath(ctx, star, cx, cy, timeSec, 1.0);
    const bodyGrad = ctx.createRadialGradient(
      cx - star.radius * 0.12,
      cy - star.radius * 0.14,
      star.radius * 0.08,
      cx,
      cy,
      star.radius * 1.05
    );
    bodyGrad.addColorStop(0, isLight ? star.palette.domeLight : star.palette.domeDark);
    bodyGrad.addColorStop(0.55, isLight ? star.palette.baseLight : star.palette.baseDark);
    bodyGrad.addColorStop(1, isLight ? star.palette.baseLight : star.palette.baseDark);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Pass 3: Delicate ossicle/tubercle ridge dots down each arm centerline
    ctx.fillStyle = isLight ? star.palette.dotLight : star.palette.dotDark;
    const dotR = Math.max(1.0, star.radius * 0.044);
    for (let k = 0; k < 5; k++) {
      for (let d = 1; d <= 4; d++) {
        const frac = d * 0.19;
        const dx = cx + (tipX[k] - cx) * frac;
        const dy = cy + (tipY[k] - cy) * frac;
        const rHere = dotR * (1.15 - frac * 0.55);
        ctx.beginPath();
        ctx.arc(dx, dy, rHere, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle central disc ring & underwater depth veil
    ctx.beginPath();
    ctx.arc(cx, cy, star.radius * 0.11, 0, Math.PI * 2);
    ctx.fill();

    traceStarfishPath(ctx, star, cx, cy, timeSec, 1.0);
    ctx.fillStyle = isLight
      ? 'rgba(148, 206, 218, 0.22)'
      : 'rgba(12, 46, 62, 0.30)';
    ctx.fill();
    ctx.restore();
  }
}
