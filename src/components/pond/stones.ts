interface SingleRock {
  offsetX: number;
  offsetY: number;
  radius: number;
  rotation: number;
  points: number[]; // deterministic angular + weathered boulder contour
  paletteIdx: number;
  seed: number;
}

export interface OceanStoneCluster {
  xFrac: number;
  worldY: number;
  rocks: SingleRock[];
  cacheDark?: HTMLCanvasElement;
  cacheLight?: HTMLCanvasElement;
  cacheHalf?: number;
}

const STONE_PALETTES = [
  // Deep coastal basalt
  {
    hiDark: '#4f6876',
    midDark: '#263a47',
    lowDark: '#0e1b24',
    hiLight: '#8ea5b0',
    midLight: '#5a7380',
    lowLight: '#2b404c',
    crackDark: 'rgba(5, 12, 18, 0.72)',
    crackLight: 'rgba(18, 36, 46, 0.56)',
    mossDark: 'rgba(38, 84, 72, 0.52)',
    mossLight: 'rgba(62, 118, 96, 0.44)',
  },
  // Weathered sea-granite
  {
    hiDark: '#5b6a72',
    midDark: '#2e3d46',
    lowDark: '#121e26',
    hiLight: '#a0acb0',
    midLight: '#687982',
    lowLight: '#364852',
    crackDark: 'rgba(6, 14, 20, 0.70)',
    crackLight: 'rgba(24, 38, 46, 0.52)',
    mossDark: 'rgba(46, 90, 78, 0.46)',
    mossLight: 'rgba(72, 124, 102, 0.40)',
  },
  // Warm reef sandstone-slate
  {
    hiDark: '#63645f',
    midDark: '#333a3d',
    lowDark: '#151d22',
    hiLight: '#aca99e',
    midLight: '#737670',
    lowLight: '#3c4549',
    crackDark: 'rgba(8, 14, 18, 0.68)',
    crackLight: 'rgba(28, 36, 38, 0.50)',
    mossDark: 'rgba(50, 88, 66, 0.48)',
    mossLight: 'rgba(82, 120, 86, 0.42)',
  },
];

function seededRand(seed: number): () => number {
  let s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return () => {
    s = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}

function makeRock(
  offsetX: number,
  offsetY: number,
  radius: number,
  seed: number,
  paletteIdx: number
): SingleRock {
  const count = 16;
  const rand = seededRand(seed * 1.37);
  const points: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    // Combine broad rock lobes with subtle angular mineral facets
    const lobe = 0.86 + 0.14 * Math.sin(a * 2 + seed) + 0.08 * Math.cos(a * 3 - seed * 1.4);
    const facet = (rand() - 0.5) * 0.14;
    points.push(Math.max(0.68, Math.min(1.14, lobe + facet)));
  }
  return {
    offsetX,
    offsetY,
    radius,
    rotation: seed * 1.4,
    points,
    paletteIdx,
    seed,
  };
}

export function createOceanStones(
  _viewW: number,
  viewH: number,
  docH: number,
  isMobile: boolean
): OceanStoneCluster[] {
  const safeDocH = Math.max(docH, viewH * 3.5);
  const desktopAnchors = [
    { xFrac: 0.08, worldY: viewH * 0.85, r: 48, p: 0 }, // Hero lower-left reef boulder
    { xFrac: 0.84, worldY: viewH * 0.74, r: 58, p: 1 }, // Hero lower-right open ocean reef cluster
    { xFrac: 0.06, worldY: safeDocH * 0.24, r: 42, p: 2 },
    { xFrac: 0.93, worldY: safeDocH * 0.38, r: 56, p: 0 },
    { xFrac: 0.07, worldY: safeDocH * 0.56, r: 44, p: 1 },
    { xFrac: 0.91, worldY: safeDocH * 0.72, r: 40, p: 2 },
  ];
  const mobileAnchors = [
    { xFrac: 0.14, worldY: viewH * 0.86, r: 34, p: 0 },
    { xFrac: 0.88, worldY: safeDocH * 0.26, r: 38, p: 1 },
    { xFrac: 0.12, worldY: safeDocH * 0.50, r: 32, p: 2 },
    { xFrac: 0.86, worldY: safeDocH * 0.72, r: 36, p: 0 },
  ];
  const anchors = isMobile ? mobileAnchors : desktopAnchors;

  return anchors.map((a, idx) => {
    const seed = idx * 3.17 + 1.1;
    const rocks: SingleRock[] = [makeRock(0, 0, a.r, seed, a.p)];

    // Nestled companion rocks and small seabed pebbles
    rocks.push(
      makeRock(
        a.r * (idx % 2 === 0 ? 0.78 : -0.78),
        a.r * 0.44,
        a.r * 0.44,
        seed + 2.4,
        (a.p + 1) % STONE_PALETTES.length
      )
    );
    if (!isMobile || idx % 2 === 0) {
      rocks.push(
        makeRock(
          a.r * (idx % 2 === 0 ? -0.60 : 0.64),
          -a.r * 0.46,
          a.r * 0.32,
          seed + 4.9,
          (a.p + 2) % STONE_PALETTES.length
        )
      );
      if (!isMobile) {
        rocks.push(
          makeRock(
            a.r * (idx % 2 === 0 ? 0.32 : -0.34),
            a.r * 0.74,
            a.r * 0.22,
            seed + 7.3,
            a.p
          )
        );
      }
    }

    return {
      xFrac: a.xFrac,
      worldY: a.worldY,
      rocks,
    };
  });
}

function getRockVertices(
  rock: SingleRock,
  cx: number,
  cy: number,
  scale = 1
): Array<{ x: number; y: number }> {
  const n = rock.points.length;
  const pts: Array<{ x: number; y: number }> = new Array(n);
  for (let i = 0; i < n; i++) {
    const angle = rock.rotation + (i * Math.PI * 2) / n;
    const r = rock.radius * rock.points[i] * scale;
    pts[i] = {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r * 0.84,
    };
  }
  return pts;
}

function traceFacetedRock(
  ctx: CanvasRenderingContext2D,
  rock: SingleRock,
  cx: number,
  cy: number,
  scale = 1
) {
  const pts = getRockVertices(rock, cx, cy, scale);
  const n = pts.length;
  ctx.beginPath();
  // Blend short straight cleavage segments with tight chamfered corners so it reads as stone, not jelly
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const pInX = curr.x * 0.78 + prev.x * 0.22;
    const pInY = curr.y * 0.78 + prev.y * 0.22;
    const pOutX = curr.x * 0.78 + next.x * 0.22;
    const pOutY = curr.y * 0.78 + next.y * 0.22;
    if (i === 0) {
      ctx.moveTo(pInX, pInY);
    } else {
      ctx.lineTo(pInX, pInY);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, pOutX, pOutY);
  }
  ctx.closePath();
}

function renderClusterSprite(
  cluster: OceanStoneCluster,
  isLight: boolean
): { canvas: HTMLCanvasElement; half: number } {
  let maxReach = 40;
  for (const r of cluster.rocks) {
    maxReach = Math.max(maxReach, Math.hypot(r.offsetX, r.offsetY) + r.radius * 1.45);
  }
  const half = Math.ceil(maxReach + 24);
  const size = half * 2;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return { canvas: off, half };

  for (let idx = cluster.rocks.length - 1; idx >= 0; idx--) {
    const rock = cluster.rocks[idx];
    const pal = STONE_PALETTES[rock.paletteIdx];
    const rand = seededRand(rock.seed * 7.13 + idx * 19.3);
    const rx = half + rock.offsetX;
    const ry = half + rock.offsetY;

    // 1. Soft seabed depression & diffused underwater shadow (anchored to ocean floor)
    ctx.save();
    traceFacetedRock(ctx, rock, rx + 8, ry + 13, 1.12);
    ctx.fillStyle = isLight ? 'rgba(6, 40, 56, 0.11)' : 'rgba(1, 6, 12, 0.36)';
    ctx.fill();

    traceFacetedRock(ctx, rock, rx + 4, ry + 7, 1.04);
    ctx.fillStyle = isLight ? 'rgba(6, 36, 52, 0.19)' : 'rgba(1, 7, 14, 0.56)';
    ctx.fill();
    ctx.restore();

    // 2. Base 3D directional rock gradient (lit from upper-center overhead light)
    ctx.save();
    traceFacetedRock(ctx, rock, rx, ry, 1.0);
    const baseGrad = ctx.createRadialGradient(
      rx - rock.radius * 0.22,
      ry - rock.radius * 0.34,
      rock.radius * 0.08,
      rx + rock.radius * 0.1,
      ry + rock.radius * 0.14,
      rock.radius * 1.12
    );
    baseGrad.addColorStop(0, isLight ? pal.hiLight : pal.hiDark);
    baseGrad.addColorStop(0.55, isLight ? pal.midLight : pal.midDark);
    baseGrad.addColorStop(1, isLight ? pal.lowLight : pal.lowDark);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    ctx.clip();

    // 3. Sculpted polygonal rock cleavage facets (sunlit upper planes + shadowed lower ledges)
    const ridgeX = rx + (rand() - 0.5) * rock.radius * 0.26;
    const ridgeY = ry - rock.radius * (0.14 + rand() * 0.16);
    const verts = getRockVertices(rock, rx, ry, 1.06);
    const facetCount = 5;
    for (let f = 0; f < facetCount; f++) {
      const v0 = verts[Math.floor((f * verts.length) / facetCount) % verts.length];
      const v1 = verts[Math.floor(((f + 1) * verts.length) / facetCount) % verts.length];
      const midY = (v0.y + v1.y) * 0.5;
      const isUpperPlane = midY < ry;

      ctx.beginPath();
      ctx.moveTo(ridgeX, ridgeY);
      ctx.lineTo(v0.x, v0.y);
      ctx.lineTo(v1.x, v1.y);
      ctx.closePath();

      if (isUpperPlane) {
        ctx.fillStyle = isLight
          ? `rgba(225, 244, 248, ${(0.12 + rand() * 0.12).toFixed(3)})`
          : `rgba(142, 194, 214, ${(0.08 + rand() * 0.09).toFixed(3)})`;
      } else {
        ctx.fillStyle = isLight
          ? `rgba(14, 42, 56, ${(0.14 + rand() * 0.12).toFixed(3)})`
          : `rgba(2, 10, 18, ${(0.24 + rand() * 0.18).toFixed(3)})`;
      }
      ctx.fill();
    }

    // 4. Natural rock fractures & micro-fissures with subtle highlight lip
    const crackCount = rock.radius > 30 ? 3 : 2;
    for (let c = 0; c < crackCount; c++) {
      const a0 = rand() * Math.PI * 2;
      let cx = rx + Math.cos(a0) * rock.radius * (0.12 + rand() * 0.25);
      let cy = ry + Math.sin(a0) * rock.radius * (0.12 + rand() * 0.25);
      let dir = a0 + Math.PI * (0.65 + rand() * 0.7);
      const steps = 4;

      const pts: Array<{ x: number; y: number }> = [{ x: cx, y: cy }];
      for (let s = 0; s < steps; s++) {
        const segL = rock.radius * (0.16 + rand() * 0.14);
        dir += (rand() - 0.5) * 0.85;
        cx += Math.cos(dir) * segL;
        cy += Math.sin(dir) * segL * 0.85;
        pts.push({ x: cx, y: cy });
      }

      // Highlight bevel next to fissure
      ctx.beginPath();
      ctx.moveTo(pts[0].x - 0.8, pts[0].y - 0.8);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s].x - 0.8, pts[s].y - 0.8);
      ctx.strokeStyle = isLight ? 'rgba(226, 244, 248, 0.22)' : 'rgba(146, 198, 214, 0.15)';
      ctx.lineWidth = Math.max(0.8, rock.radius * 0.022);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Dark mineral crack line
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s].x, pts[s].y);
      ctx.strokeStyle = isLight ? pal.crackLight : pal.crackDark;
      ctx.lineWidth = Math.max(0.9, rock.radius * 0.026);
      ctx.stroke();
    }

    // 5. Organic sea-moss & algae patina tucked into lower crevices
    const mossPatches = rock.radius > 30 ? 5 : 3;
    ctx.fillStyle = isLight ? pal.mossLight : pal.mossDark;
    for (let m = 0; m < mossPatches; m++) {
      const ma = 0.2 + rand() * Math.PI * 1.1;
      const md = rock.radius * (0.28 + rand() * 0.45);
      const mx = rx + Math.cos(ma) * md;
      const my = ry + Math.sin(ma) * md * 0.82;
      const mr = rock.radius * (0.08 + rand() * 0.14);
      ctx.beginPath();
      ctx.ellipse(mx, my, mr, mr * (0.55 + rand() * 0.4), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Tactile mineral grain & natural rock pitting (cached once -> 0 per-frame cost!)
    const grainCount = Math.min(110, Math.max(26, Math.round(rock.radius * 1.9)));
    for (let g = 0; g < grainCount; g++) {
      const ga = rand() * Math.PI * 2;
      const gr = Math.sqrt(rand()) * rock.radius * 0.96;
      const gx = rx + Math.cos(ga) * gr;
      const gy = ry + Math.sin(ga) * gr * 0.84;
      const speckR = 0.7 + rand() * (rock.radius > 36 ? 1.9 : 1.2);
      const bright = rand() > 0.48;
      if (bright) {
        ctx.fillStyle = isLight
          ? `rgba(232, 246, 250, ${(0.12 + rand() * 0.18).toFixed(3)})`
          : `rgba(166, 208, 222, ${(0.08 + rand() * 0.14).toFixed(3)})`;
      } else {
        ctx.fillStyle = isLight
          ? `rgba(16, 38, 50, ${(0.14 + rand() * 0.16).toFixed(3)})`
          : `rgba(2, 10, 16, ${(0.22 + rand() * 0.24).toFixed(3)})`;
      }
      ctx.beginPath();
      ctx.arc(gx, gy, speckR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Crisp rim bevel & subtle submerged depth glaze
    traceFacetedRock(ctx, rock, rx, ry, 1.0);
    ctx.strokeStyle = isLight ? 'rgba(18, 54, 68, 0.24)' : 'rgba(2, 10, 18, 0.48)';
    ctx.lineWidth = Math.max(1.5, rock.radius * 0.045);
    ctx.stroke();

    ctx.fillStyle = isLight ? 'rgba(116, 194, 218, 0.14)' : 'rgba(6, 28, 44, 0.16)';
    ctx.fillRect(rx - rock.radius * 1.2, ry - rock.radius * 1.2, rock.radius * 2.4, rock.radius * 2.4);
    ctx.restore();
  }

  return { canvas: off, half };
}

export function drawStoneLayer(
  ctx: CanvasRenderingContext2D,
  clusters: OceanStoneCluster[],
  scrollY: number,
  viewW: number,
  viewH: number,
  timeSec: number,
  isLight: boolean
) {
  for (let i = 0; i < clusters.length; i++) {
    const cluster = clusters[i];
    const baseX = viewW * cluster.xFrac;
    const baseY = cluster.worldY - scrollY * 0.72;

    if (baseY < -140 || baseY > viewH + 140) continue;

    let sprite = isLight ? cluster.cacheLight : cluster.cacheDark;
    if (!sprite || !cluster.cacheHalf) {
      const rendered = renderClusterSprite(cluster, isLight);
      sprite = rendered.canvas;
      cluster.cacheHalf = rendered.half;
      if (isLight) {
        cluster.cacheLight = sprite;
      } else {
        cluster.cacheDark = sprite;
      }
    }

    const half = cluster.cacheHalf;
    ctx.save();
    ctx.globalAlpha = isLight ? 0.88 : 0.90;
    ctx.drawImage(sprite, baseX - half, baseY - half);

    // Slow drifting underwater caustic light gleams rippling gently over the main boulder ridge
    const lead = cluster.rocks[0];
    const shimmer = 0.07 + 0.05 * Math.sin(timeSec * 0.55 + lead.seed * 1.7);
    ctx.fillStyle = isLight
      ? `rgba(226, 250, 255, ${(shimmer * 1.65).toFixed(3)})`
      : `rgba(118, 224, 240, ${(shimmer * 1.2).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(
      baseX - lead.radius * 0.16 + Math.sin(timeSec * 0.28 + lead.seed) * 4,
      baseY - lead.radius * 0.24 + Math.cos(timeSec * 0.22 + lead.seed) * 3,
      lead.radius * 0.34,
      lead.radius * 0.12,
      -0.48,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }
}
