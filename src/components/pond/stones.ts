interface SingleRock {
  offsetX: number;
  offsetY: number;
  radius: number;
  rotation: number;
  points: number[]; // deterministic radial variation for organic boulder silhouette
  paletteIdx: number;
  seed: number;
}

export interface OceanStoneCluster {
  xFrac: number;
  worldY: number;
  rocks: SingleRock[];
}

const STONE_PALETTES = [
  // Deep ocean slate-basalt
  {
    topDark: '#365060',
    baseDark: '#162834',
    topLight: '#76929e',
    baseLight: '#3c5664',
    mossDark: 'rgba(46, 86, 78, 0.42)',
    mossLight: 'rgba(68, 118, 102, 0.36)',
    speckDark: 'rgba(130, 168, 182, 0.20)',
    speckLight: 'rgba(210, 232, 238, 0.26)',
  },
  // Weathered coastal granite-grey
  {
    topDark: '#42535d',
    baseDark: '#1a2730',
    topLight: '#899aa2',
    baseLight: '#495d68',
    mossDark: 'rgba(54, 92, 86, 0.38)',
    mossLight: 'rgba(78, 126, 108, 0.34)',
    speckDark: 'rgba(154, 178, 188, 0.20)',
    speckLight: 'rgba(222, 236, 240, 0.26)',
  },
  // Warm submerged sandstone-slate
  {
    topDark: '#484d52',
    baseDark: '#1c242b',
    topLight: '#919490',
    baseLight: '#50585e',
    mossDark: 'rgba(58, 90, 74, 0.40)',
    mossLight: 'rgba(84, 122, 92, 0.34)',
    speckDark: 'rgba(168, 174, 164, 0.18)',
    speckLight: 'rgba(230, 232, 224, 0.24)',
  },
];

function makeRock(
  offsetX: number,
  offsetY: number,
  radius: number,
  seed: number,
  paletteIdx: number
): SingleRock {
  const count = 9;
  const points: number[] = [];
  for (let i = 0; i < count; i++) {
    const wobble =
      0.84 +
      0.16 * Math.sin(seed * 1.9 + i * 2.3) +
      0.08 * Math.cos(seed * 3.1 - i * 1.7);
    points.push(wobble);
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
    { xFrac: 0.08, worldY: viewH * 0.84, r: 46, p: 0 }, // Hero lower-left reef boulder
    { xFrac: 0.93, worldY: viewH * 0.72, r: 52, p: 1 }, // Hero lower-right reef cluster
    { xFrac: 0.06, worldY: safeDocH * 0.22, r: 40, p: 2 }, // About/Experience left edge
    { xFrac: 0.94, worldY: safeDocH * 0.36, r: 56, p: 0 }, // Projects right edge
    { xFrac: 0.07, worldY: safeDocH * 0.56, r: 44, p: 1 }, // Skills/Certs left edge
    { xFrac: 0.91, worldY: safeDocH * 0.72, r: 38, p: 2 }, // Education/Contact lower right
  ];
  const mobileAnchors = [
    { xFrac: 0.14, worldY: viewH * 0.86, r: 34, p: 0 },
    { xFrac: 0.88, worldY: safeDocH * 0.24, r: 38, p: 1 },
    { xFrac: 0.12, worldY: safeDocH * 0.48, r: 32, p: 2 },
    { xFrac: 0.86, worldY: safeDocH * 0.70, r: 36, p: 0 },
  ];
  const anchors = isMobile ? mobileAnchors : desktopAnchors;

  return anchors.map((a, idx) => {
    const seed = idx * 3.17 + 1.1;
    const rocks: SingleRock[] = [makeRock(0, 0, a.r, seed, a.p)];

    // Add 1–2 nestled companion pebbles
    rocks.push(
      makeRock(
        a.r * (idx % 2 === 0 ? 0.76 : -0.78),
        a.r * 0.42,
        a.r * 0.40,
        seed + 2.4,
        (a.p + 1) % STONE_PALETTES.length
      )
    );
    if (!isMobile || idx % 2 === 0) {
      rocks.push(
        makeRock(
          a.r * (idx % 2 === 0 ? -0.58 : 0.62),
          -a.r * 0.46,
          a.r * 0.29,
          seed + 4.9,
          (a.p + 2) % STONE_PALETTES.length
        )
      );
    }

    return {
      xFrac: a.xFrac,
      worldY: a.worldY,
      rocks,
    };
  });
}

function traceRockPath(
  ctx: CanvasRenderingContext2D,
  rock: SingleRock,
  cx: number,
  cy: number,
  scale = 1
) {
  const n = rock.points.length;
  const pts: Array<{ x: number; y: number }> = new Array(n);
  for (let i = 0; i < n; i++) {
    const angle = rock.rotation + (i * Math.PI * 2) / n;
    const r = rock.radius * rock.points[i] * scale;
    pts[i] = {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r * 0.86, // slightly flattened organic top-down boulder
    };
  }

  ctx.beginPath();
  const startX = (pts[n - 1].x + pts[0].x) * 0.5;
  const startY = (pts[n - 1].y + pts[0].y) * 0.5;
  ctx.moveTo(startX, startY);
  for (let i = 0; i < n; i++) {
    const next = pts[(i + 1) % n];
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + next.x) * 0.5, (pts[i].y + next.y) * 0.5);
  }
  ctx.closePath();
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

    if (baseY < -110 || baseY > viewH + 110) continue;

    for (let r = cluster.rocks.length - 1; r >= 0; r--) {
      const rock = cluster.rocks[r];
      const pal = STONE_PALETTES[rock.paletteIdx];
      const rx = baseX + rock.offsetX;
      const ry = baseY + rock.offsetY;

      // Pass 1: Tight anchored seabed contact shadow (zero shadowBlur)
      ctx.save();
      traceRockPath(ctx, rock, rx + 7, ry + 10, 1.03);
      ctx.fillStyle = isLight ? 'rgba(6, 40, 56, 0.16)' : 'rgba(2, 10, 18, 0.42)';
      ctx.fill();
      ctx.restore();

      // Pass 2: Directional 3D upper-left sunlit radial boulder gradient
      ctx.save();
      ctx.globalAlpha = isLight ? 0.78 : 0.80;
      traceRockPath(ctx, rock, rx, ry, 1.0);
      const grad = ctx.createRadialGradient(
        rx - rock.radius * 0.28,
        ry - rock.radius * 0.30,
        rock.radius * 0.10,
        rx,
        ry,
        rock.radius * 1.08
      );
      grad.addColorStop(0, isLight ? pal.topLight : pal.topDark);
      grad.addColorStop(1, isLight ? pal.baseLight : pal.baseDark);
      ctx.fillStyle = grad;
      ctx.fill();

      // Pass 3: Clipped mineral/sea-moss mottling + faint underwater caustic shimmer
      ctx.clip();
      ctx.fillStyle = isLight ? pal.mossLight : pal.mossDark;
      ctx.beginPath();
      ctx.ellipse(
        rx + rock.radius * 0.18 * Math.cos(rock.seed),
        ry + rock.radius * 0.18 * Math.sin(rock.seed),
        rock.radius * 0.48,
        rock.radius * 0.32,
        rock.seed,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.fillStyle = isLight ? pal.speckLight : pal.speckDark;
      ctx.beginPath();
      ctx.arc(rx - rock.radius * 0.22, ry - rock.radius * 0.16, rock.radius * 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Faint animated underwater caustic highlight gliding over upper stone crest
      const shimmer = 0.06 + 0.05 * Math.sin(timeSec * 0.85 + rock.seed * 1.7);
      ctx.fillStyle = isLight
        ? `rgba(218, 248, 255, ${(shimmer * 1.5).toFixed(3)})`
        : `rgba(110, 212, 232, ${shimmer.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(
        rx - rock.radius * 0.18 + Math.sin(timeSec * 0.45 + rock.seed) * 4,
        ry - rock.radius * 0.22 + Math.cos(timeSec * 0.38 + rock.seed) * 3,
        rock.radius * 0.38,
        rock.radius * 0.18,
        -0.55,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Deep ocean veil tint
      ctx.fillStyle = isLight ? 'rgba(130, 198, 220, 0.18)' : 'rgba(8, 36, 56, 0.26)';
      ctx.fillRect(rx - rock.radius * 1.2, ry - rock.radius * 1.2, rock.radius * 2.4, rock.radius * 2.4);
      ctx.restore();
    }
  }
}
