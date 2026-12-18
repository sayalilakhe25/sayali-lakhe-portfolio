import { useEffect, useRef } from 'react';
import { PondTheme } from '../hooks/useTheme';

interface PondRippleCanvasProps {
  theme: PondTheme;
  reducedMotion: boolean;
  calmWater: boolean;
}

interface FallbackRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
  lineWidth: number;
}

const MAX_RIPPLES = 32;

const VERTEX_SHADER_SOURCE = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uTheme; // 0.0 = dark pond, 1.0 = light morning pond
  uniform float uScrollOffset; // smoothed normalized scroll distance
  uniform float uScrollVel; // smoothed signed scroll velocity
  uniform vec4 uRipplesA[32]; // (normX, normY, birthTimeSec, amplitude)
  uniform vec4 uRipplesB[32]; // (speed, waveNumberK, decayRate, packetWidth)

  varying vec2 vUv;

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash22(i).x;
    float b = hash22(i + vec2(1.0, 0.0)).x;
    float c = hash22(i + vec2(0.0, 1.0)).x;
    float d = hash22(i + vec2(1.0, 1.0)).x;

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * valueNoise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  // Smooth slowly drifting cellular Voronoi network for underwater light caustics
  float voronoiCaustics(vec2 uv, float t) {
    vec2 g = floor(uv);
    vec2 f = fract(uv);
    float d1 = 8.0;
    float d2 = 8.0;

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 lattice = vec2(float(x), float(y));
        vec2 rnd = hash22(g + lattice);
        vec2 offset = 0.5 + 0.4 * sin(t * 0.52 + 6.2831 * rnd);
        vec2 diff = lattice + offset - f;
        float dist = dot(diff, diff);
        if (dist < d1) {
          d2 = d1;
          d1 = dist;
        } else if (dist < d2) {
          d2 = dist;
        }
      }
    }

    float edge = sqrt(d2) - sqrt(d1);
    return 1.0 - smoothstep(0.0, 0.26, edge);
  }

  // Subtle submerged river-stone & organic silt pond bed
  vec3 submergedPondBed(vec2 bedUv, float radialDist, float t, float theme) {
    // Organic pebble Voronoi cells
    vec2 pUv = bedUv * 7.2;
    vec2 g = floor(pUv);
    vec2 f = fract(pUv);
    float d1 = 8.0;
    float d2 = 8.0;
    vec2 stoneId = vec2(0.0);

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 lattice = vec2(float(x), float(y));
        vec2 cell = g + lattice;
        vec2 rnd = hash22(cell);
        vec2 center = lattice + 0.22 + 0.56 * rnd - f;
        float dist = dot(center, center);
        if (dist < d1) {
          d2 = d1;
          d1 = dist;
          stoneId = cell;
        } else if (dist < d2) {
          d2 = dist;
        }
      }
    }

    float edgeDist = sqrt(d2) - sqrt(d1);
    float stoneMask = smoothstep(0.02, 0.22, edgeDist);
    float stoneDome = sqrt(clamp(1.0 - d1 * 1.45, 0.0, 1.0));
    float stoneTone = hash22(stoneId).x;
    float mineralGrain = fbm(bedUv * 18.0);
    float siltSoftness = fbm(bedUv * 2.8 + vec2(t * 0.008, -t * 0.006));

    // Dark pond bed: deep muted basalt/slate stones filtered through deep teal water
    vec3 darkSilt   = vec3(0.012, 0.032, 0.044);
    vec3 darkStoneA = vec3(0.024, 0.064, 0.082);
    vec3 darkStoneB = vec3(0.042, 0.104, 0.126);
    vec3 darkStone  = mix(darkStoneA, darkStoneB, stoneTone * 0.7 + mineralGrain * 0.3);
    darkStone      *= (0.72 + 0.38 * stoneDome);
    vec3 darkBed    = mix(darkSilt, darkStone, stoneMask * 0.78);
    // Beer-Lambert water absorption toward edges so text remains calm & legible
    vec3 darkDeepWater = vec3(0.013, 0.036, 0.050);
    float depthFade = smoothstep(1.22, 0.08, radialDist);
    darkBed = mix(darkDeepWater, darkBed, depthFade * (0.42 + 0.28 * siltSoftness));

    // Light pond bed: sunlit river pebbles under clear spring water
    vec3 lightSilt   = vec3(0.67, 0.81, 0.85);
    vec3 lightStoneA = vec3(0.75, 0.87, 0.91);
    vec3 lightStoneB = vec3(0.92, 0.97, 0.98);
    vec3 lightStone  = mix(lightStoneA, lightStoneB, stoneTone * 0.7 + mineralGrain * 0.3);
    lightStone      *= (0.78 + 0.24 * stoneDome);
    vec3 lightBed    = mix(lightSilt, lightStone, stoneMask * 0.82);
    vec3 lightDeepWater = vec3(0.77, 0.89, 0.93);
    lightBed = mix(lightDeepWater, lightBed, depthFade * (0.68 + 0.24 * siltSoftness));

    return mix(darkBed, lightBed, theme);
  }

  // 2nd-order Stokes wave octave for sharper liquid crests & broader troughs
  void addStokesWave(
    vec2 wp,
    vec2 dir,
    float freq,
    float speed,
    float t,
    float amp,
    inout vec2 slope,
    inout float height,
    inout float curv
  ) {
    float ph = dot(wp, dir) * freq - t * speed;
    float s = sin(ph) + 0.25 * sin(2.0 * ph - 0.35);
    float ds = cos(ph) + 0.50 * cos(2.0 * ph - 0.35);
    float d2s = -sin(ph) - 1.00 * sin(2.0 * ph - 0.35);

    height += s * amp;
    slope += dir * (freq * amp * ds);
    curv += freq * amp * d2s * 0.45;
  }

  // Multi-octave organic trochoidal/Stokes swells across broad, medium & capillary bands
  void addFluidSurfaceWaves(
    vec2 p,
    float t,
    inout vec2 slope,
    inout float height,
    inout float curv
  ) {
    float domainShift = (valueNoise(p * 1.45 + vec2(t * 0.08, -t * 0.06)) - 0.5) * 0.35;
    vec2 wp = p + vec2(domainShift * 0.45, -domainShift * 0.35);

    // 2 broad pond swells
    addStokesWave(wp, normalize(vec2(0.84, 0.54)), 5.4, 0.56, t, 0.022, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.56, 0.83)), 7.2, 0.46, t, 0.016, slope, height, curv);

    // 2 medium cross-swells
    addStokesWave(wp, normalize(vec2(0.92, -0.39)), 12.6, 0.82, t, 0.010, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.34, -0.94)), 15.8, -0.70, t, 0.008, slope, height, curv);

    // 2 fine capillary wavelets
    addStokesWave(wp, normalize(vec2(0.68, 0.73)), 23.5, 1.18, t, 0.0045, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.79, 0.61)), 29.0, -1.04, t, 0.0032, slope, height, curv);
  }

  // Rolling organic Stokes swells driven by page scroll velocity
  void addScrollCurrent(
    vec2 p,
    float t,
    float scrollOffset,
    float scrollVel,
    inout vec2 slope,
    inout float height,
    inout float curv
  ) {
    float flowAmp = clamp(abs(scrollVel), 0.0, 1.4);
    if (flowAmp <= 0.001) return;

    float dirSign = scrollVel >= 0.0 ? 1.0 : -1.0;
    float latWarp = sin(p.x * 4.5 + t * 0.6) * 0.28;

    float phA = p.y * 13.5 + p.x * 2.8 + latWarp - scrollOffset * 9.0 - t * 2.3 * dirSign;
    float wA = sin(phA) + 0.22 * sin(2.0 * phA);
    float cA = cos(phA) + 0.44 * cos(2.0 * phA);

    float phB = p.y * 21.0 - p.x * 4.2 - latWarp * 0.75 - scrollOffset * 12.0 + t * 1.6 * dirSign;
    float wB = sin(phB) + 0.22 * sin(2.0 * phB);
    float cB = cos(phB) + 0.44 * cos(2.0 * phB);

    float aA = 0.24 * flowAmp;
    float aB = 0.14 * flowAmp;

    height += wA * aA + wB * aB;
    slope  += vec2(2.8, 13.5) * (cA * aA) + vec2(-4.2, 21.0) * (cB * aB);
    curv   += (-wA * aA * 22.0) + (-wB * aB * 30.0);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(vUv.x * aspect, vUv.y);

    float h = 0.0;
    vec2 slope = vec2(0.0);
    float curv = 0.0;

    // Multi-octave organic surface swells even when idle
    addFluidSurfaceWaves(p, uTime, slope, h, curv);
    // Flowing water current while scrolling
    addScrollCurrent(p, uTime, uScrollOffset, uScrollVel, slope, h, curv);

    // Exact 32-bit float analytical dispersive circular Stokes wave-packet evaluation
    float organicWarp = (valueNoise(p * 3.1 + vec2(uTime * 0.14, -uTime * 0.11)) - 0.5) * 0.014;

    for (int i = 0; i < 32; i++) {
      vec4 ra = uRipplesA[i];
      float amp = ra.w;
      if (amp <= 0.001) continue;

      float age = uTime - ra.z;
      if (age <= 0.0 || age > 16.0) continue;

      vec4 rb = uRipplesB[i];
      float speed = rb.x;
      float k = rb.y;
      float decay = rb.z;
      float width = rb.w;

      vec2 center = vec2(ra.x * aspect, ra.y);
      vec2 delta = p - center;
      float rawR = length(delta);
      float r = rawR + organicWarp * smoothstep(0.0, 0.04, rawR);
      float front = speed * age;
      float sigma = width + age * 0.012;
      float dr = r - front;

      // Skip evaluation far outside wave packet envelope
      if (abs(dr) > sigma * 4.6) continue;

      // Asymmetric envelope: crisp leading wave front & longer trailing wake
      float sigmaEnv = dr > 0.0 ? sigma * 0.80 : sigma * 1.45;
      float birthRamp = smoothstep(0.0, 0.14, age);
      float radialAtten = 1.0 / sqrt(1.0 + rawR * 8.0);
      float timeDecay = exp(-decay * age);
      float gauss = exp(-0.5 * (dr * dr) / (sigmaEnv * sigmaEnv));

      float env = amp * birthRamp * radialAtten * timeDecay * gauss;

      // Gravity-capillary dispersion: broader leading crest, tighter trailing capillary rings
      float dispFactor = clamp(dr / max(sigma * 2.2, 0.001), -1.0, 1.0);
      float kEff = k * (1.0 - 0.32 * dispFactor);
      float phase = kEff * dr;
      float s = sin(phase) + 0.18 * sin(2.0 * phase);
      float c = cos(phase) + 0.36 * cos(2.0 * phase);

      h += env * s;

      // Radial analytical derivative of Stokes wave packet
      float dhdr = env * (kEff * c - (dr / (sigmaEnv * sigmaEnv)) * s);
      vec2 dir = delta / max(rawR, 0.0006);
      slope += dir * dhdr;

      // Crest curvature for underwater lens caustic focusing
      curv += -env * kEff * s;
    }

    // Calibrated 3D liquid surface normal (stronger wave relief)
    vec3 N = normalize(vec3(-slope * mix(0.015, 0.024, uTheme), 1.0));

    // Snell refraction onto submerged pond bed (single pebble pass for GPU efficiency)
    vec2 refractShift = N.xy * mix(0.088, 0.128, uTheme);
    vec2 bedShift = vec2(0.0, -uScrollOffset * 0.28);

    vec2 screenUvG = p + refractShift;
    vec2 bedUvG = screenUvG + bedShift;
    vec2 centerScreen = vec2(0.5 * aspect, 0.45);
    float radialDist = length(screenUvG - centerScreen);

    vec3 bedColor = submergedPondBed(bedUvG, radialDist, uTime, uTheme);

    // 2-layer refracted Voronoi caustics with prismatic RGB chromatic dispersion & wave curvature focusing
    vec2 causticParallax = vec2(0.0, -uScrollOffset * 0.08);
    vec2 causticBaseUv = bedUvG + causticParallax + N.xy * 0.14;
    vec2 causticDisp = N.xy * 0.009;

    vec2 cUv1 = causticBaseUv * 3.8 + vec2(uTime * 0.034, -uTime * 0.024);
    vec2 cUv2 = causticBaseUv * 6.2 + vec2(-uTime * 0.026, uTime * 0.030);

    float c1R = voronoiCaustics(cUv1 + causticDisp * 3.8, uTime);
    float c1G = voronoiCaustics(cUv1, uTime);
    float c1B = voronoiCaustics(cUv1 - causticDisp * 3.8, uTime);
    float c2G = voronoiCaustics(cUv2, -uTime * 0.8);

    vec3 causticNet = vec3(c1R, c1G, c1B) * 0.62 + vec3(c2G) * 0.38;
    vec3 causticPower = pow(clamp(causticNet, 0.0, 1.0), vec3(1.85));
    float waveFocus = clamp(1.0 + curv * 0.036, 0.45, 2.7);
    float causticFade = smoothstep(1.25, 0.06, radialDist);

    vec3 darkCausticTint  = vec3(0.16, 0.56, 0.60);
    vec3 lightCausticTint = vec3(0.12, 0.74, 0.76);
    bedColor += mix(darkCausticTint, lightCausticTint, uTheme)
              * causticPower * waveFocus * causticFade * mix(0.065, 0.105, uTheme);
    bedColor -= vec3(0.09, 0.03, 0.01) * (1.0 - causticPower.g) * causticFade * uTheme * 0.15;

    // Physical Fresnel reflection using reflected view ray against sky & tree canopy
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 R = reflect(-viewDir, N);
    float cosTheta = clamp(N.z, 0.0, 1.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - cosTheta, 5.0);

    vec2 skySampleUv = vUv + R.xy * 0.28;
    float canopyShade = fbm(skySampleUv * 2.5 + vec2(uTime * 0.006, -uTime * 0.004));
    vec3 darkSkyReflect = mix(
      vec3(0.04, 0.14, 0.20),
      vec3(0.18, 0.46, 0.54),
      clamp(skySampleUv.y * 0.72 + canopyShade * 0.34, 0.0, 1.0)
    );
    vec3 lightSkyReflect = mix(
      vec3(0.80, 0.90, 0.94),
      vec3(0.98, 1.0, 1.0),
      clamp(skySampleUv.y * 0.72 + canopyShade * 0.34, 0.0, 1.0)
    );
    vec3 skyReflect = mix(darkSkyReflect, lightSkyReflect, uTheme);

    vec3 waterColor = mix(bedColor, skyReflect, clamp(fresnel * mix(0.90, 0.78, uTheme), 0.0, 0.82));

    // Sunlit wave-crest subsurface scattering (translucent volumetric liquid depth)
    vec2 sunDir2D = normalize(vec2(-0.45, 0.62));
    float sunSlope = dot(N.xy, sunDir2D);
    float crestSSS = clamp(max(h, 0.0) * 1.45 + max(sunSlope, 0.0) * 0.42, 0.0, 1.0);
    vec3 sssTint = mix(vec3(0.06, 0.38, 0.44), vec3(0.08, 0.68, 0.70), uTheme);
    waterColor += sssTint * crestSSS * mix(0.09, 0.14, uTheme);

    // Two-lobe wet specular glints (crisp liquid sparkle + soft sky sheen)
    vec3 lightDir1 = normalize(vec3(-0.36, 0.48, 0.80));
    vec3 lightDir2 = normalize(vec3(0.44, -0.22, 0.87));

    vec3 half1 = normalize(lightDir1 + viewDir);
    vec3 half2 = normalize(lightDir2 + viewDir);
    float tightGlint = pow(max(dot(N, half1), 0.0), 210.0);
    float softSheen  = pow(max(dot(N, half2), 0.0), 34.0);

    float slopeMag = clamp(length(N.xy) * 4.8, 0.0, 1.0);

    // Directional daylight wave-slope shading so bright-mode ripples stand out crisply
    waterColor = mix(
      waterColor,
      vec3(0.05, 0.39, 0.52),
      clamp(slopeMag * 0.44 + max(-sunSlope, 0.0) * 1.38, 0.0, 0.56) * uTheme
    );
    waterColor += vec3(0.96, 1.0, 1.0) * max(sunSlope, 0.0) * 0.56 * uTheme;

    vec3 darkGlintColor  = vec3(0.62, 0.96, 0.93);
    vec3 lightGlintColor = vec3(1.0, 1.0, 1.0);
    waterColor += mix(darkGlintColor, lightGlintColor, uTheme) * tightGlint * (0.10 + slopeMag * 0.95);
    waterColor += mix(vec3(0.20, 0.65, 0.74), vec3(0.95, 0.99, 1.0), uTheme)
                * softSheen * (0.02 + slopeMag * 0.24);

    // Subtle crest/trough optical shading
    waterColor += vec3(0.10, 0.32, 0.36) * max(h, 0.0) * mix(0.05, 0.04, uTheme);
    waterColor -= vec3(0.02, 0.04, 0.05) * max(-h, 0.0) * 0.08 * (1.0 - uTheme);
    waterColor -= vec3(0.16, 0.08, 0.04) * max(-h, 0.0) * uTheme * 0.26;

    gl_FragColor = vec4(clamp(waterColor, 0.0, 1.0), 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function PondRippleCanvas({
  theme,
  reducedMotion,
  calmWater,
}: PondRippleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeTargetRef = useRef<number>(theme === 'light' ? 1 : 0);
  const staticModeRef = useRef<boolean>(reducedMotion || calmWater);

  useEffect(() => {
    themeTargetRef.current = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    staticModeRef.current = reducedMotion || calmWater;
  }, [reducedMotion, calmWater]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    });

    // Ring buffer of active analytical ripples (32 x vec4 pairs)
    const ripplesA = new Float32Array(MAX_RIPPLES * 4);
    const ripplesB = new Float32Array(MAX_RIPPLES * 4);
    let rippleHead = 0;
    const simStartMs = performance.now();

    const spawnRipple = (
      normX: number,
      normYTopDown: number,
      amplitude: number,
      speed: number,
      waveNumberK: number,
      decayRate: number,
      packetWidth: number
    ) => {
      if (staticModeRef.current) return;
      const idx = rippleHead * 4;
      const nowSec = (performance.now() - simStartMs) * 0.001;

      ripplesA[idx] = normX;
      ripplesA[idx + 1] = 1.0 - normYTopDown; // Convert DOM top-down Y to WebGL bottom-up UV
      ripplesA[idx + 2] = nowSec;
      ripplesA[idx + 3] = amplitude;

      ripplesB[idx] = speed;
      ripplesB[idx + 1] = waveNumberK;
      ripplesB[idx + 2] = decayRate;
      ripplesB[idx + 3] = packetWidth;

      rippleHead = (rippleHead + 1) % MAX_RIPPLES;
    };

    // Fallback ripples for Canvas 2D mode
    const fallbackRipples: FallbackRipple[] = [];
    const spawnFallbackRipple = (
      clientX: number,
      clientY: number,
      isClick: boolean
    ) => {
      if (staticModeRef.current) return;
      fallbackRipples.push({
        x: clientX,
        y: clientY,
        radius: isClick ? 6 : 4,
        maxRadius: isClick ? 220 : 96,
        alpha: isClick ? 0.22 : 0.09,
        speed: isClick ? 0.32 : 0.22,
        lineWidth: isClick ? 1.4 : 0.9,
      });
      if (isClick) {
        fallbackRipples.push({
          x: clientX,
          y: clientY,
          radius: 1,
          maxRadius: 150,
          alpha: 0.14,
          speed: 0.24,
          lineWidth: 1.0,
        });
      }
      if (fallbackRipples.length > 42) {
        fallbackRipples.splice(0, fallbackRipples.length - 42);
      }
    };

    let lastMoveX = -999;
    let lastMoveY = -999;
    let lastMoveMs = 0;
    let lastInteractTime = performance.now();
    const timeouts: number[] = [];

    let lastScrollY = window.scrollY;
    let lastScrollRippleMs = 0;
    let targetScrollOffset = window.scrollY / Math.max(window.innerHeight, 1);
    let currentScrollOffset = targetScrollOffset;
    let targetScrollVel = 0;
    let currentScrollVel = 0;

    const onScroll = () => {
      const now = performance.now();
      const scrollY = window.scrollY;
      const dy = scrollY - lastScrollY;
      lastScrollY = scrollY;

      targetScrollOffset = scrollY / Math.max(window.innerHeight, 1);
      if (staticModeRef.current) return;

      lastInteractTime = now;
      const velStep = Math.max(-1.4, Math.min(1.4, dy / 75));
      targetScrollVel = Math.max(-1.4, Math.min(1.4, targetScrollVel * 0.45 + velStep));

      if (Math.abs(dy) > 14 && now - lastScrollRippleMs > 90) {
        lastScrollRippleMs = now;
        const nx = 0.2 + Math.random() * 0.6;
        const ny = dy > 0 ? 0.82 : 0.18;
        const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.35 : 1.0;
        const amp = Math.min(0.45, 0.18 + Math.abs(dy) / 280) * themeAmpBoost;

        if (gl) {
          spawnRipple(nx, ny, amp, 0.095, 64.0, 0.42, 0.026);
        } else {
          spawnFallbackRipple(nx * window.innerWidth, ny * window.innerHeight, false);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (staticModeRef.current) return;
      const now = performance.now();
      const dx = e.clientX - lastMoveX;
      const dy = e.clientY - lastMoveY;
      const dist = Math.hypot(dx, dy);
      if (dist < 10 || now - lastMoveMs < 26) return;

      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      lastMoveMs = now;
      lastInteractTime = now;

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const velScale = Math.min(1.5, Math.max(0.8, dist / 36));
      const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.35 : 1.0;

      if (gl) {
        spawnRipple(nx, ny, 0.24 * velScale * themeAmpBoost, 0.095, 68.0, 0.68, 0.021);
      } else {
        spawnFallbackRipple(e.clientX, e.clientY, false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (staticModeRef.current) return;
      lastInteractTime = performance.now();

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.35 : 1.0;

      if (gl) {
        // 3-stage physical splash: gravity swell, crown rebound, capillary shimmer
        spawnRipple(nx, ny, 1.02 * themeAmpBoost, 0.125, 46.0, 0.24, 0.036);
        const tid1 = window.setTimeout(() => {
          spawnRipple(nx, ny, 0.52 * themeAmpBoost, 0.102, 68.0, 0.34, 0.024);
        }, 140);
        const tid2 = window.setTimeout(() => {
          spawnRipple(nx, ny, 0.28 * themeAmpBoost, 0.088, 96.0, 0.44, 0.017);
        }, 300);
        timeouts.push(tid1, tid2);
      } else {
        spawnFallbackRipple(e.clientX, e.clientY, true);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    let isDisposed = false;
    let currentThemeVal = themeTargetRef.current;

    // ----------------------------------------------------------------------
    // PATH A: WebGL Analytical Optical Pond Surface
    // ----------------------------------------------------------------------
    if (gl) {
      const vShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
      const fShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
      const program = gl.createProgram();

      if (vShader && fShader && program) {
        gl.attachShader(program, vShader);
        gl.attachShader(program, fShader);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );

          const posLoc = gl.getAttribLocation(program, 'aPosition');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          const uResolution = gl.getUniformLocation(program, 'uResolution');
          const uTime = gl.getUniformLocation(program, 'uTime');
          const uTheme = gl.getUniformLocation(program, 'uTheme');
          const uScrollOffset = gl.getUniformLocation(program, 'uScrollOffset');
          const uScrollVel = gl.getUniformLocation(program, 'uScrollVel');
          const uRipplesALoc = gl.getUniformLocation(program, 'uRipplesA[0]');
          const uRipplesBLoc = gl.getUniformLocation(program, 'uRipplesB[0]');

          const handleResize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.floor(window.innerWidth * dpr);
            canvas.height = Math.floor(window.innerHeight * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
          };

          handleResize();
          window.addEventListener('resize', handleResize);

          // Gentle opening droplet if motion is allowed
          if (!staticModeRef.current) {
            spawnRipple(0.66, 0.46, 0.65, 0.10, 56.0, 0.26, 0.03);
          }

          let lastAmbientTime = performance.now();

          const renderWebGL = (now: number) => {
            if (isDisposed) return;

            if (!document.hidden) {
              const isStatic = staticModeRef.current;

              currentThemeVal += (themeTargetRef.current - currentThemeVal) * 0.12;
              currentScrollOffset += (targetScrollOffset - currentScrollOffset) * 0.13;
              currentScrollVel += (targetScrollVel - currentScrollVel) * 0.2;
              targetScrollVel *= 0.86;

              if (isStatic) {
                ripplesA.fill(0);
                currentScrollVel = 0;
                targetScrollVel = 0;
              } else if (now - lastInteractTime > 6000 && now - lastAmbientTime > 6500) {
                lastAmbientTime = now;
                const rx = 0.18 + Math.random() * 0.64;
                const ry = 0.18 + Math.random() * 0.64;
                const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.3 : 1.0;
                spawnRipple(rx, ry, 0.54 * themeAmpBoost, 0.10, 56.0, 0.30, 0.028);
              }

              gl.uniform2f(uResolution, canvas.width, canvas.height);
              gl.uniform1f(uTime, isStatic ? 0 : (now - simStartMs) * 0.001);
              gl.uniform1f(uTheme, currentThemeVal);
              if (uScrollOffset) gl.uniform1f(uScrollOffset, currentScrollOffset);
              if (uScrollVel) gl.uniform1f(uScrollVel, isStatic ? 0 : currentScrollVel);
              if (uRipplesALoc) gl.uniform4fv(uRipplesALoc, ripplesA);
              if (uRipplesBLoc) gl.uniform4fv(uRipplesBLoc, ripplesB);
              gl.drawArrays(gl.TRIANGLES, 0, 6);
            }

            rafId = requestAnimationFrame(renderWebGL);
          };

          rafId = requestAnimationFrame(renderWebGL);

          return () => {
            isDisposed = true;
            cancelAnimationFrame(rafId);
            timeouts.forEach(clearTimeout);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('scroll', onScroll);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            gl.deleteShader(vShader);
            gl.deleteShader(fShader);
          };
        }
      }
    }

    // ----------------------------------------------------------------------
    // PATH B: Automatic Canvas 2D Fallback
    // ----------------------------------------------------------------------
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('scroll', onScroll);
      };
    }

    const resize2D = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize2D();
    window.addEventListener('resize', resize2D);

    const render2D = () => {
      if (isDisposed) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isLight = themeTargetRef.current > 0.5;
      currentScrollOffset += (targetScrollOffset - currentScrollOffset) * 0.08;
      const gradY = h * Math.max(0.18, Math.min(0.65, 0.4 - currentScrollOffset * 0.08));

      const grad = ctx.createRadialGradient(
        w * 0.5,
        gradY,
        20,
        w * 0.5,
        gradY + h * 0.05,
        Math.max(w, h) * 0.8
      );
      if (isLight) {
        grad.addColorStop(0, '#e8f4f7');
        grad.addColorStop(0.55, '#d5e9ef');
        grad.addColorStop(1, '#c2dfe7');
      } else {
        grad.addColorStop(0, '#0d2630');
        grad.addColorStop(0.5, '#07151d');
        grad.addColorStop(1, '#040a0e');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (!staticModeRef.current) {
        for (let i = fallbackRipples.length - 1; i >= 0; i--) {
          const r = fallbackRipples[i];
          r.radius += r.speed;
          const progress = r.radius / r.maxRadius;
          const currentAlpha = r.alpha * (1 - progress) * (1 - progress);

          if (progress >= 1 || currentAlpha <= 0.004) {
            fallbackRipples.splice(i, 1);
            continue;
          }

          // Outer subtle trough shadow
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius + 3.5, 0, Math.PI * 2);
          ctx.strokeStyle = isLight
            ? `rgba(7, 89, 133, ${Math.min(0.28, currentAlpha * 0.85)})`
            : `rgba(4, 18, 26, ${Math.min(0.32, currentAlpha * 1.1)})`;
          ctx.lineWidth = Math.max(0.7, r.lineWidth + 0.5);
          ctx.stroke();

          // Inner bright crest highlight
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = isLight
            ? `rgba(15, 118, 110, ${Math.min(0.65, currentAlpha * 2.1)})`
            : `rgba(79, 209, 197, ${currentAlpha})`;
          ctx.lineWidth = isLight ? r.lineWidth + 0.4 : r.lineWidth;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render2D);
    };

    rafId = requestAnimationFrame(render2D);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      timeouts.forEach(clearTimeout);
      window.removeEventListener('resize', resize2D);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none select-none"
    />
  );
}
