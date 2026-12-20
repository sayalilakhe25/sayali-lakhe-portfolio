export interface Starfish {
  x: number; // live horizontal position in px
  worldY: number; // live resting depth along scrollable document
  angle: number; // creeping heading angle
  crawlSpeed: number; // slow organic tube-feet speed (4–7.5 px/s)
  rotSpeed: number; // slow subtle rotation drift
  vx: number; // damped water-current push velocity
  vy: number;
  wanderTimer: number;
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
  viewW: number,
  viewH: number,
  docH: number,
  isMobile: boolean
): Starfish[] {
  const safeDocH = Math.max(docH, viewH * 3.5);
  const desktopAnchors = [
    { xFrac: 0.15, yFrac: 0.04, r: 34 }, // Hero open lower-left margin
    { xFrac: 0.88, yFrac: 0.18, r: 38 }, // Hero/About right margin
    { xFrac: 0.09, yFrac: 0.44, r: 30 }, // Experience/Projects left margin
    { xFrac: 0.86, yFrac: 0.72, r: 36 }, // Skills/Contact lower right
  ];
  const mobileAnchors = [
    { xFrac: 0.82, yFrac: 0.04, r: 26 },
    { xFrac: 0.14, yFrac: 0.34, r: 24 },
    { xFrac: 0.80, yFrac: 0.68, r: 30 },
  ];
  const anchors = isMobile ? mobileAnchors : desktopAnchors;

  const stars: Starfish[] = [];
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const seed = i * 2.37 + 0.9;
    const armLengths: number[] = [];
    const armBends: number[] = [];
    for (let k = 0; k < 5; k++) {
      armLengths.push(0.90 + 0.18 * (0.5 + 0.5 * Math.sin(seed * 2.1 + k * 1.9)));
      armBends.push(0.11 * Math.sin(seed * 1.7 + k * 2.6));
    }

    stars.push({
      x: viewW * a.xFrac,
      worldY: i === 0 ? viewH * (isMobile ? 0.82 : 0.78) : safeDocH * a.yFrac * 0.72,
      angle: Math.random() * Math.PI * 2,
      crawlSpeed: 4.0 + Math.random() * 3.5,
      rotSpeed: (Math.random() - 0.5) * 0.045,
      vx: 0,
      vy: 0,
      wanderTimer: 4 + Math.random() * 6,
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

export function updateStarfishField(
  stars: Starfish[],
  dt: number,
  viewW: number,
  viewH: number,
  docH: number,
  speedScale: number
) {
  const minX = Math.max(40, viewW * 0.06);
  const maxX = Math.min(viewW - 40, viewW * 0.94);
  const minY = viewH * 0.25;
  const maxY = Math.max(viewH * 1.8, docH * 0.72);
  const drag = Math.exp(-2.8 * dt);

  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    s.wanderTimer -= dt;
    if (s.wanderTimer <= 0) {
      s.angle += (Math.random() - 0.5) * 1.2;
      s.rotSpeed = (Math.random() - 0.5) * 0.05;
      s.wanderTimer = 4.5 + Math.random() * 6.0;
    }

    // Gentle proactive turning back inside horizontal pond floor margins
    if (s.x < minX) s.angle = Math.atan2(Math.sin(s.angle), Math.abs(Math.cos(s.angle)) + 0.45);
    if (s.x > maxX) s.angle = Math.atan2(Math.sin(s.angle), -Math.abs(Math.cos(s.angle)) - 0.45);
    if (s.worldY < minY) s.angle = Math.atan2(Math.abs(Math.sin(s.angle)) + 0.45, Math.cos(s.angle));
    if (s.worldY > maxY) s.angle = Math.atan2(-Math.abs(Math.sin(s.angle)) - 0.45, Math.cos(s.angle));

    // Wide separation so starfish never bunch together (>= 220px)
    for (let j = 0; j < stars.length; j++) {
      if (i === j) continue;
      const other = stars[j];
      const dx = s.x - other.x;
      const dy = s.worldY - other.worldY;
      const dist = Math.hypot(dx, dy);
      if (dist < 220 && dist > 1) {
        const push = ((220 - dist) / 220) * 10 * dt;
        s.x += (dx / dist) * push;
        s.worldY += (dy / dist) * push;
      }
    }

    // Slow tube-feet creeping + damped water-current drift from user nudges
    s.x += (Math.cos(s.angle) * s.crawlSpeed * speedScale + s.vx) * dt;
    s.worldY += (Math.sin(s.angle) * s.crawlSpeed * speedScale + s.vy) * dt;
    s.x = Math.max(28, Math.min(viewW - 28, s.x));
    s.worldY = Math.max(minY * 0.85, Math.min(maxY, s.worldY));

    s.rotation += (s.rotSpeed * speedScale + (s.vx + s.vy) * 0.002) * dt;
    s.vx *= drag;
    s.vy *= drag;
  }
}

export function nudgeStarfish(
  stars: Starfish[],
  clientX: number,
  clientY: number,
  scrollY: number,
  strength: number
) {
  for (const s of stars) {
    const sy = s.worldY - scrollY * 0.72;
    const dx = s.x - clientX;
    const dy = sy - clientY;
    const dist = Math.hypot(dx, dy);
    const hitRadius = s.radius + 32;
    if (dist < hitRadius && dist > 0.5) {
      const falloff = 1 - dist / hitRadius;
      const push = (26 + falloff * 48) * strength;
      s.vx += (dx / dist) * push;
      s.vy += (dy / dist) * push;
      s.rotSpeed += ((dx > 0 ? 1 : -1) * 0.08 * strength) * falloff;
    }
  }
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
    // Slight leading-arm extension while creeping forward
    const alignLead = Math.cos(baseAngle - star.angle);
    const reach = alignLead * 2.1 * (0.5 + 0.5 * Math.sin(timeSec * 0.7 + star.seed));
    const breath = Math.sin(timeSec * 0.55 + star.seed + i * 1.3) * 1.8;
    const tipAngle = baseAngle + star.armBends[i] + Math.sin(timeSec * 0.35 + i) * 0.03;
    const armLen = rBase * star.armLengths[i] + (breath + reach) * radiusScale;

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
  _viewW: number,
  viewH: number,
  timeSec: number,
  isLight: boolean
) {
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    const cx = star.x;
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
