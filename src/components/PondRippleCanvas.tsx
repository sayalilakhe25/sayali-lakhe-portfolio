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

const MAX_RIPPLES = 18;

const VERTEX_SHADER_SOURCE = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  #ifdef MOBILE_GPU
  precision mediump float;
  #define RIPPLE_COUNT 8
  #else
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  #define RIPPLE_COUNT 18
  #endif

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uTheme; // 0.0 = dark pond, 1.0 = light morning pond
  uniform float uScrollOffset; // smoothed normalized scroll distance
  uniform float uScrollVel; // smoothed signed scroll velocity
  uniform vec2 uLightAim; // smoothed cursor aim synced with overhead LightRays
  uniform float uLightPulse; // click light pulse synced with overhead LightRays
  uniform vec4 uRipplesA[18]; // (normX, normY, birthTimeSec, amplitude)
  uniform vec4 uRipplesB[18]; // (speed, waveNumberK, decayRate, packetWidth)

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

  float fbm2(vec2 p) {
    return valueNoise(p) * 0.65 + valueNoise(p * 2.07 + vec2(17.1, 31.7)) * 0.35;
  }

  // Loop-free domain-warped sharp caustic filament web with luminous crossing nodes
  float fastCaustics(vec2 uv, float t) {
    vec2 w1 = vec2(sin(uv.y * 1.45 + t * 0.24), cos(uv.x * 1.35 - t * 0.20)) * 0.52;
    vec2 p1 = uv + w1;
    vec2 w2 = vec2(cos(uv.y * 1.85 - t * 0.28), sin(uv.x * 1.75 + t * 0.22)) * 0.44;
    vec2 p2 = uv * 1.32 + w2 + vec2(3.7, 1.9);

    float a = sin(p1.x * 2.5 + t * 0.26) + cos(p1.y * 2.4 - t * 0.22);
    float b = sin((p2.x + p2.y) * 2.1 - t * 0.24) + cos((p2.x - p2.y) * 2.3 + t * 0.19);
    float r1 = clamp(1.0 - abs(a) * 0.62, 0.0, 1.0);
    float r2 = clamp(1.0 - abs(b) * 0.62, 0.0, 1.0);
    float f1 = r1 * r1;
    f1 = f1 * f1 * r1;
    float f2 = r2 * r2;
    f2 = f2 * f2 * r2;
    float web = max(f1, f2 * 0.92) + min(f1, f2) * 0.65;
    return clamp(web * 1.15, 0.0, 1.0);
  }

  // Submerged ocean bed with organic sandy-reef contours & depth absorption
  vec3 submergedPondBed(vec2 bedUv, float radialDist, float t, float theme) {
    float depthFade = smoothstep(1.32, 0.06, radialDist);

    #ifdef MOBILE_GPU
    vec3 darkDeepWater = vec3(0.010, 0.038, 0.072);
    vec3 darkStone     = vec3(0.042, 0.126, 0.178);
    vec3 darkBed       = mix(darkDeepWater, darkStone, depthFade * 0.68);

    vec3 lightDeepWater = vec3(0.50, 0.80, 0.90);
    vec3 lightSand      = vec3(0.84, 0.95, 0.98);
    vec3 lightBed       = mix(lightDeepWater, lightSand, depthFade * 0.82);
    #else
    float macro = fbm2(bedUv * 2.6 + vec2(t * 0.005, -t * 0.004));
    float sandRipple = sin(bedUv.x * 8.5 + bedUv.y * 4.2 + macro * 2.8) * 0.5 + 0.5;
    float bedTex = macro * 0.68 + sandRipple * 0.32;

    vec3 darkDeepWater = vec3(0.010, 0.038, 0.072);
    vec3 darkSilt      = vec3(0.018, 0.064, 0.106);
    vec3 darkStone     = vec3(0.042, 0.126, 0.178);
    vec3 darkBed       = mix(darkDeepWater, mix(darkSilt, darkStone, bedTex), depthFade * (0.58 + 0.28 * macro));

    vec3 lightDeepWater = vec3(0.50, 0.80, 0.90);
    vec3 lightSilt      = vec3(0.62, 0.86, 0.93);
    vec3 lightSand      = vec3(0.84, 0.95, 0.98);
    vec3 lightBed       = mix(lightDeepWater, mix(lightSilt, lightSand, bedTex), depthFade * (0.68 + 0.24 * macro));
    #endif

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

  // Multi-octave calm, slow-moving organic ocean swells & glassy capillary facets
  void addFluidSurfaceWaves(
    vec2 p,
    float t,
    inout vec2 slope,
    inout float height,
    inout float curv
  ) {
    #ifdef MOBILE_GPU
    // Slow domain-warped 3-train ocean swells on mobile GPUs
    vec2 wp = p + vec2(sin(p.y * 1.6 + t * 0.18), cos(p.x * 1.5 - t * 0.16)) * 0.14;
    addStokesWave(wp, normalize(vec2(0.82, 0.57)), 2.25, 0.34, t, 0.36, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.48, 0.88)), 3.05, 0.28, t, 0.28, slope, height, curv);
    addStokesWave(wp, normalize(vec2(0.35, -0.94)), 5.4, 0.44, t, 0.125, slope, height, curv);
    #else
    float wShiftA = valueNoise(p * 1.15 + vec2(t * 0.05, -t * 0.04)) - 0.5;
    float wShiftB = valueNoise(p * 1.65 + vec2(-t * 0.035, t * 0.06) + vec2(9.2, 4.7)) - 0.5;
    vec2 wp = p + vec2(wShiftA * 0.32, wShiftB * 0.28);

    // 2 broad slow rolling ocean swells
    addStokesWave(wp, normalize(vec2(0.82, 0.57)), 2.25, 0.34, t, 0.36, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.48, 0.88)), 2.95, 0.28, t, 0.28, slope, height, curv);

    // 2 medium cross-waves creating realistic fluid facet grid
    addStokesWave(wp, normalize(vec2(0.32, -0.95)), 4.95, 0.42, t, 0.135, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.88, -0.47)), 7.25, 0.48, t, 0.075, slope, height, curv);

    // 2 crisp slow capillary surface bands for genuine wet glassy water texture
    addStokesWave(wp, normalize(vec2(0.94, -0.34)), 13.0, 0.65, t, 0.030, slope, height, curv);
    addStokesWave(wp, normalize(vec2(-0.36, 0.93)), 19.5, -0.72, t, 0.016, slope, height, curv);
    #endif
  }

  // Calm large rolling Stokes swells driven by page scroll velocity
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
    float latWarp = sin(p.x * 2.8 + t * 0.34) * 0.36;

    float phA = p.y * 5.6 + p.x * 1.4 + latWarp - scrollOffset * 4.8 - t * 1.35 * dirSign;
    float wA = sin(phA) + 0.22 * sin(2.0 * phA);
    float cA = cos(phA) + 0.44 * cos(2.0 * phA);

    float phB = p.y * 8.8 - p.x * 2.2 - latWarp * 0.75 - scrollOffset * 7.0 + t * 0.95 * dirSign;
    float wB = sin(phB) + 0.22 * sin(2.0 * phB);
    float cB = cos(phB) + 0.44 * cos(2.0 * phB);

    float aA = 0.28 * flowAmp;
    float aB = 0.14 * flowAmp;

    height += wA * aA + wB * aB;
    slope  += vec2(1.4, 5.6) * (cA * aA) + vec2(-2.2, 8.8) * (cB * aB);
    curv   += (-wA * aA * 8.0) + (-wB * aB * 12.0);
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

    // Precomputed-age analytical dispersive circular Stokes wave-packet evaluation
    #ifndef MOBILE_GPU
    float organicWarp = (valueNoise(p * 3.1 + vec2(uTime * 0.14, -uTime * 0.11)) - 0.5) * 0.014;
    #endif

    for (int i = 0; i < RIPPLE_COUNT; i++) {
      vec4 ra = uRipplesA[i];
      float amp = ra.w;
      if (amp <= 0.001) continue;

      float age = ra.z;
      if (age <= 0.0 || age > 7.5) continue;

      vec4 rb = uRipplesB[i];
      float speed = rb.x;
      float k = rb.y;
      float decay = rb.z;
      float width = rb.w;

      vec2 center = vec2(ra.x * aspect, ra.y);
      vec2 delta = p - center;
      float rawR = length(delta);
      #ifdef MOBILE_GPU
      float r = rawR + h * 0.014 * smoothstep(0.0, 0.06, rawR);
      #else
      float r = rawR + (organicWarp + h * 0.018) * smoothstep(0.0, 0.06, rawR);
      #endif
      float front = speed * age;
      float sigma = width + age * 0.022;
      float dr = r - front;

      // Skip evaluation far outside wave packet envelope
      if (abs(dr) > sigma * 4.6) continue;

      // Asymmetric envelope: crisp leading wave front & longer trailing wake
      float sigmaEnv = dr > 0.0 ? sigma * 0.85 : sigma * 1.50;
      float birthRamp = smoothstep(0.0, 0.22, age);
      float radialAtten = 1.0 / sqrt(1.0 + rawR * 5.2);
      float timeDecay = exp(-decay * age);
      float gauss = exp(-0.5 * (dr * dr) / (sigmaEnv * sigmaEnv));

      float env = amp * birthRamp * radialAtten * timeDecay * gauss;

      // Gravity-capillary dispersion: broader leading crest, tighter trailing capillary rings
      float dispFactor = clamp(dr / max(sigma * 2.2, 0.001), -1.0, 1.0);
      float kEff = k * (1.0 - 0.30 * dispFactor);
      float phase = kEff * dr;
      float s = sin(phase) + 0.16 * sin(2.0 * phase);
      float c = cos(phase) + 0.32 * cos(2.0 * phase);

      h += env * s;

      // Radial analytical derivative of Stokes wave packet
      float dhdr = env * (kEff * c - (dr / (sigmaEnv * sigmaEnv)) * s);
      vec2 dir = delta / max(rawR, 0.0006);
      slope += dir * dhdr;

      // Crest curvature for underwater lens caustic focusing
      curv += -env * kEff * s;
    }

    // Soft-knee saturation prevents overlapping ripples from forming harsh metallic rings
    float sLen = length(slope);
    vec2 softSlope = sLen > 0.0001 ? slope * (1.0 / (1.0 + sLen * 0.16)) : vec2(0.0);
    vec3 N = normalize(vec3(-softSlope * mix(0.088, 0.115, uTheme), 1.0));

    // Snell refraction onto submerged ocean bed beneath rolling waves
    vec2 refractShift = N.xy * mix(0.115, 0.155, uTheme);
    vec2 bedShift = vec2(0.0, -uScrollOffset * 0.28);

    vec2 screenUvG = p + refractShift;
    vec2 bedUvG = screenUvG + bedShift;
    vec2 centerScreen = vec2(0.5 * aspect, 0.45);
    float radialDist = length(screenUvG - centerScreen);

    vec3 bedColor = submergedPondBed(bedUvG, radialDist, uTime, uTheme);

    // Loop-free sharp refracted caustic filament web coupled to wave normals
    vec2 causticParallax = vec2(0.0, -uScrollOffset * 0.08);
    vec2 causticBaseUv = (bedUvG + causticParallax + N.xy * 0.48) * 3.05;

    #ifdef MOBILE_GPU
    float cM = fastCaustics(causticBaseUv, uTime);
    vec3 causticPower = vec3(cM);
    #else
    vec2 causticDisp = N.xy * 0.078;
    float cR = fastCaustics(causticBaseUv + causticDisp, uTime);
    float cG = fastCaustics(causticBaseUv, uTime);
    float cB = fastCaustics(causticBaseUv - causticDisp, uTime);
    vec3 causticPower = vec3(cR, cG, cB);
    #endif
    float waveFocus = clamp(1.0 + curv * 0.24, 0.40, 2.55);
    float causticFade = smoothstep(1.32, 0.04, radialDist);

    // Overhead top-center light cone synced with <LightRays /> beam tilt & click pulse
    float depthFromTop = clamp(1.0 - vUv.y, 0.0, 1.0);
    float beamCenterX = 0.5 + (uLightAim.x - 0.5) * 0.44 * depthFromTop;
    float beamWidth = 0.30 + depthFromTop * 0.44;
    float dxBeam = (vUv.x - beamCenterX) / beamWidth;
    float topCone = exp(-dxBeam * dxBeam * 1.55) * smoothstep(-0.08, 0.96, vUv.y);
    float px = (depthFromTop - (1.0 - uLightPulse) * 1.05) / 0.24;
    float pulseWave = uLightPulse * exp(-px * px);
    float beamEnergy = clamp(topCone * (1.0 + pulseWave * 0.95), 0.0, 1.65);

    vec3 darkCausticTint  = vec3(0.20, 0.78, 0.92);
    vec3 lightCausticTint = vec3(0.22, 0.86, 0.96);
    bedColor += mix(darkCausticTint, lightCausticTint, uTheme)
              * causticPower * waveFocus * causticFade * (0.64 + beamEnergy * 1.15) * mix(0.24, 0.22, uTheme);
    bedColor -= vec3(0.08, 0.03, 0.01) * (1.0 - causticPower.g) * causticFade * uTheme * 0.14;

    // Physical Fresnel reflection using reflected view ray against sky dome
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 R = reflect(-viewDir, N);
    float cosTheta = clamp(N.z, 0.0, 1.0);
    float fresnel = 0.02 + 0.98 * pow(max(1.0 - cosTheta, 0.0001), 5.0);

    vec2 skySampleUv = vUv + R.xy * 0.34;
    #ifdef MOBILE_GPU
    float canopyShade = 0.5;
    #else
    float canopyShade = valueNoise(skySampleUv * 2.4 + vec2(uTime * 0.008, -uTime * 0.005));
    #endif
    vec3 darkSkyReflect = mix(
      vec3(0.028, 0.118, 0.184),
      vec3(0.16, 0.44, 0.56),
      clamp(skySampleUv.y * 0.68 + canopyShade * 0.34 + topCone * 0.20, 0.0, 1.0)
    );
    vec3 lightSkyReflect = mix(
      vec3(0.74, 0.89, 0.95),
      vec3(0.98, 1.0, 1.0),
      clamp(skySampleUv.y * 0.68 + canopyShade * 0.34 + topCone * 0.18, 0.0, 1.0)
    );
    vec3 skyReflect = mix(darkSkyReflect, lightSkyReflect, uTheme);

    vec3 waterColor = mix(bedColor, skyReflect, clamp(fresnel * mix(0.88, 0.80, uTheme), 0.0, 0.82));

    // 3D directional wave-face volume driven by overhead top-center light beam
    vec2 aimTilt = (uLightAim - vec2(0.5, 0.5)) * 0.48;
    vec2 sunDir2D = normalize(vec2(-aimTilt.x, 0.88 - aimTilt.y * 0.25));
    float sunSlope = dot(N.xy, sunDir2D);
    float slopeMag = clamp(length(N.xy) * 4.2, 0.0, 1.0);

    // Dark mode deep-ocean wave face relief
    waterColor = mix(
      waterColor,
      vec3(0.006, 0.028, 0.056),
      clamp(max(-sunSlope, 0.0) * 1.50, 0.0, 0.56) * (1.0 - uTheme)
    );
    waterColor += vec3(0.12, 0.42, 0.54) * max(sunSlope, 0.0) * (0.30 + beamEnergy * 0.28) * (1.0 - uTheme);

    // Light mode sunlit cerulean wave face relief
    waterColor = mix(
      waterColor,
      vec3(0.07, 0.44, 0.60),
      clamp(slopeMag * 0.36 + max(-sunSlope, 0.0) * 1.32, 0.0, 0.56) * uTheme
    );
    waterColor += vec3(0.96, 1.0, 1.0) * max(sunSlope, 0.0) * (0.44 + beamEnergy * 0.24) * uTheme;

    // Translucent volumetric wave-crest subsurface scattering (SSS) boosted under top light
    float crestSSS = clamp(max(h, 0.0) * 0.85 + max(sunSlope, 0.0) * 0.55, 0.0, 1.0);
    vec3 sssTint = mix(vec3(0.06, 0.46, 0.56), vec3(0.08, 0.74, 0.78), uTheme);
    waterColor += sssTint * crestSSS * (0.72 + beamEnergy * 0.55) * mix(0.16, 0.20, uTheme);

    // Natural liquid specular glints driven by overhead top-center light source
    vec3 lightDir1 = normalize(vec3(-aimTilt.x * 0.85, 0.62, 0.74));
    vec3 lightDir2 = normalize(vec3(aimTilt.x * 0.45, 0.34, 0.92));

    #ifdef MOBILE_GPU
    vec3 specN = N;
    #else
    vec2 microRip = vec2(
      sin(p.x * 26.0 + p.y * 9.0 + uTime * 0.45),
      cos(p.y * 28.0 - p.x * 8.0 - uTime * 0.38)
    ) * 0.022;
    vec3 specN = normalize(vec3(N.xy + microRip, N.z));
    #endif

    vec3 half1 = normalize(lightDir1 + viewDir);
    vec3 half2 = normalize(lightDir2 + viewDir);
    float sparkleBreak = 0.56 + 0.44 * sin(p.x * 19.0 + p.y * 15.0 - uTime * 0.95);
    float tightGlint = pow(max(dot(specN, half1), 0.0001), 110.0) * sparkleBreak;
    float softSheen  = pow(max(dot(specN, half2), 0.0001), 28.0);

    vec3 darkGlintColor  = vec3(0.66, 0.96, 0.98);
    vec3 lightGlintColor = vec3(1.0, 1.0, 1.0);
    waterColor += mix(darkGlintColor, lightGlintColor, uTheme) * tightGlint * (0.14 + slopeMag * 0.68) * (0.52 + beamEnergy * 0.82);
    waterColor += mix(vec3(0.20, 0.68, 0.80), vec3(0.94, 0.99, 1.0), uTheme)
                * softSheen * (0.04 + slopeMag * 0.24) * (0.65 + beamEnergy * 0.55);

    // Subtle wispy crest-edge foam sheen
    float crestFoam = smoothstep(0.58, 1.05, h + length(N.xy) * 1.1);
    waterColor += mix(vec3(0.70, 0.94, 0.98), vec3(1.0, 1.0, 1.0), uTheme) * crestFoam * (0.75 + beamEnergy * 0.45) * mix(0.08, 0.18, uTheme);

    // Subtle trough depth shading
    waterColor -= vec3(0.02, 0.05, 0.07) * max(-h, 0.0) * 0.14 * (1.0 - uTheme);
    waterColor -= vec3(0.14, 0.07, 0.03) * max(-h, 0.0) * uTheme * 0.20;

    // Overhead light-beam water pool & wave-surface reaction glow (kept subtle so <LightRays /> shafts stand out sharply)
    waterColor += mix(vec3(0.04, 0.24, 0.34), vec3(0.62, 0.92, 1.0), uTheme)
                * beamEnergy * (0.045 + slopeMag * 0.16 + pulseWave * 0.18) * mix(0.75, 0.42, uTheme);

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

    const isMobile =
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth < 768;
    const activeMaxRipples = isMobile ? 8 : MAX_RIPPLES;
    const minFrameMs = isMobile ? 33 : 15.5;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'default',
    });

    // Ring buffer of active analytical ripples (MAX_RIPPLES x vec4 pairs + JS birth timestamps)
    const ripplesA = new Float32Array(MAX_RIPPLES * 4);
    const ripplesB = new Float32Array(MAX_RIPPLES * 4);
    const ripplesBirthMs = new Float32Array(activeMaxRipples);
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

      ripplesA[idx] = normX;
      ripplesA[idx + 1] = 1.0 - normYTopDown; // Convert DOM top-down Y to WebGL bottom-up UV
      ripplesA[idx + 2] = 0.0; // Precomputed age populated each frame
      ripplesA[idx + 3] = amplitude;
      ripplesBirthMs[rippleHead] = performance.now();

      ripplesB[idx] = speed;
      ripplesB[idx + 1] = waveNumberK;
      ripplesB[idx + 2] = decayRate;
      ripplesB[idx + 3] = packetWidth;

      rippleHead = (rippleHead + 1) % activeMaxRipples;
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
        maxRadius: isClick ? 280 : 130,
        alpha: isClick ? 0.22 : 0.09,
        speed: isClick ? 0.32 : 0.22,
        lineWidth: isClick ? 1.4 : 0.9,
      });
      if (isClick) {
        fallbackRipples.push({
          x: clientX,
          y: clientY,
          radius: 1,
          maxRadius: 195,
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
    let targetLightAimX = 0.5;
    let targetLightAimY = 0.5;
    let currentLightAimX = 0.5;
    let currentLightAimY = 0.5;
    let lightPulse = 0;

    const onScroll = () => {
      const now = performance.now();
      const scrollY = window.scrollY;
      const dy = scrollY - lastScrollY;
      lastScrollY = scrollY;

      targetScrollOffset = scrollY / Math.max(window.innerHeight, 1);
      if (staticModeRef.current) return;

      lastInteractTime = now;
      const velStep = Math.max(-1.4, Math.min(1.4, dy / 75));
      targetScrollVel = Math.max(
        -1.4,
        Math.min(1.4, targetScrollVel * 0.45 + velStep * (isMobile ? 0.55 : 1.0))
      );

      if (!isMobile && Math.abs(dy) > 14 && now - lastScrollRippleMs > 90) {
        lastScrollRippleMs = now;
        const nx = 0.2 + Math.random() * 0.6;
        const ny = dy > 0 ? 0.82 : 0.18;
        const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.35 : 1.0;
        const amp = Math.min(0.18, 0.08 + Math.abs(dy) / 550) * themeAmpBoost;

        if (gl) {
          spawnRipple(nx, ny, amp, 0.105, 19.5, 0.30, 0.074);
        } else {
          spawnFallbackRipple(nx * window.innerWidth, ny * window.innerHeight, false);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (staticModeRef.current || e.pointerType === 'touch') return;
      targetLightAimX = Math.max(0, Math.min(1, e.clientX / Math.max(window.innerWidth, 1)));
      targetLightAimY = Math.max(0, Math.min(1, e.clientY / Math.max(window.innerHeight, 1)));
      const now = performance.now();
      const dx = e.clientX - lastMoveX;
      const dy = e.clientY - lastMoveY;
      const dist = Math.hypot(dx, dy);
      if (dist < 16 || now - lastMoveMs < 38) return;

      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      lastMoveMs = now;
      lastInteractTime = now;

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const velScale = Math.min(1.5, Math.max(0.8, dist / 36));
      const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.35 : 1.0;

      if (gl) {
        spawnRipple(nx, ny, 0.14 * velScale * themeAmpBoost, 0.098, 22.5, 0.42, 0.060);
      } else {
        spawnFallbackRipple(e.clientX, e.clientY, false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (staticModeRef.current) return;
      lastInteractTime = performance.now();
      lightPulse = 1.0;
      targetLightAimX = Math.max(0, Math.min(1, e.clientX / Math.max(window.innerWidth, 1)));
      targetLightAimY = Math.max(0, Math.min(1, e.clientY / Math.max(window.innerHeight, 1)));

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.35 : 1.0;

      if (gl) {
        if (isMobile || e.pointerType === 'touch') {
          spawnRipple(nx, ny, 0.24 * themeAmpBoost, 0.115, 18.0, 0.24, 0.084);
        } else {
          // 2-stage slow liquid swell on desktop: broad ocean wave + trailing harmonic ring
          spawnRipple(nx, ny, 0.26 * themeAmpBoost, 0.118, 17.0, 0.22, 0.090);
          const tid1 = window.setTimeout(() => {
            spawnRipple(nx, ny, 0.14 * themeAmpBoost, 0.098, 25.0, 0.30, 0.060);
          }, 220);
          timeouts.push(tid1);
        }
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
      const fShader = compileShader(
        gl,
        gl.FRAGMENT_SHADER,
        (isMobile ? '#define MOBILE_GPU 1\n' : '') + FRAGMENT_SHADER_SOURCE
      );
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
          const uLightAim = gl.getUniformLocation(program, 'uLightAim');
          const uLightPulse = gl.getUniformLocation(program, 'uLightPulse');
          const uRipplesALoc = gl.getUniformLocation(program, 'uRipplesA[0]');
          const uRipplesBLoc = gl.getUniformLocation(program, 'uRipplesB[0]');

          let needsStaticDraw = true;
          let wasStatic = staticModeRef.current;
          let lastWinW = window.innerWidth;
          let lastWinH = window.innerHeight;
          let resizeTimer = 0;

          const applyCanvasSize = (force: boolean) => {
            const winW = window.innerWidth;
            const winH = window.innerHeight;
            if (!force && isMobile && winW === lastWinW && Math.abs(winH - lastWinH) < 140) {
              return;
            }
            lastWinW = winW;
            lastWinH = winH;
            if (isMobile) {
              canvas.width = Math.min(260, Math.max(180, Math.round(winW * 0.42)));
              canvas.height = Math.min(460, Math.max(260, Math.round(winH * 0.42)));
            } else {
              canvas.width = Math.min(960, Math.max(320, Math.round(winW * 0.62)));
              canvas.height = Math.min(600, Math.max(240, Math.round(winH * 0.62)));
            }
            gl.viewport(0, 0, canvas.width, canvas.height);
            needsStaticDraw = true;
          };

          const handleResize = () => {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => applyCanvasSize(false), 150);
          };

          applyCanvasSize(true);
          window.addEventListener('resize', handleResize);

          // Gentle slow opening swell if motion is allowed
          if (!staticModeRef.current) {
            spawnRipple(0.66, 0.46, 0.19, 0.105, 17.5, 0.20, 0.084);
          }

          let lastAmbientTime = performance.now();
          let lastDrawMs = 0;

          const renderWebGL = (now: number) => {
            if (isDisposed) return;

            if (!document.hidden) {
              const isStatic = staticModeRef.current;
              if (now - lastDrawMs < minFrameMs && !(isStatic && needsStaticDraw)) {
                rafId = requestAnimationFrame(renderWebGL);
                return;
              }
              lastDrawMs = now;

              const targetTheme = themeTargetRef.current;
              const themeSettled = Math.abs(targetTheme - currentThemeVal) < 0.002;
              const scrollSettled = Math.abs(targetScrollOffset - currentScrollOffset) < 0.002;

              currentThemeVal = themeSettled
                ? targetTheme
                : currentThemeVal + (targetTheme - currentThemeVal) * 0.2;
              currentScrollOffset = scrollSettled
                ? targetScrollOffset
                : currentScrollOffset + (targetScrollOffset - currentScrollOffset) * 0.13;
              currentScrollVel += (targetScrollVel - currentScrollVel) * 0.2;
              targetScrollVel *= 0.86;
              currentLightAimX += (targetLightAimX - currentLightAimX) * 0.1;
              currentLightAimY += (targetLightAimY - currentLightAimY) * 0.1;
              lightPulse = lightPulse > 0.004 ? lightPulse * 0.945 : 0;

              if (isStatic) {
                if (!wasStatic || !themeSettled || !scrollSettled || needsStaticDraw) {
                  ripplesA.fill(0);
                  currentScrollVel = 0;
                  targetScrollVel = 0;
                  gl.uniform2f(uResolution, canvas.width, canvas.height);
                  gl.uniform1f(uTime, 0);
                  gl.uniform1f(uTheme, currentThemeVal);
                  if (uScrollOffset) gl.uniform1f(uScrollOffset, currentScrollOffset);
                  if (uScrollVel) gl.uniform1f(uScrollVel, 0);
                  if (uLightAim) gl.uniform2f(uLightAim, 0.5, 0.5);
                  if (uLightPulse) gl.uniform1f(uLightPulse, 0);
                  if (uRipplesALoc) gl.uniform4fv(uRipplesALoc, ripplesA);
                  if (uRipplesBLoc) gl.uniform4fv(uRipplesBLoc, ripplesB);
                  gl.drawArrays(gl.TRIANGLES, 0, 6);
                  needsStaticDraw = false;
                }
              } else {
                if (now - lastInteractTime > 6000 && now - lastAmbientTime > 6500) {
                  lastAmbientTime = now;
                  const rx = 0.18 + Math.random() * 0.64;
                  const ry = 0.18 + Math.random() * 0.64;
                  const themeAmpBoost = themeTargetRef.current > 0.5 ? 1.3 : 1.0;
                  spawnRipple(rx, ry, 0.18 * themeAmpBoost, 0.105, 18.0, 0.22, 0.082);
                }

                // Precompute ripple ages in JS so mediump mobile GLSL stays drift-free
                for (let i = 0; i < activeMaxRipples; i++) {
                  const idx = i * 4;
                  const amp = ripplesA[idx + 3];
                  if (amp <= 0.001) continue;
                  const age = (now - ripplesBirthMs[i]) * 0.001;
                  if (age > 7.5) {
                    ripplesA[idx + 3] = 0.0;
                  } else {
                    ripplesA[idx + 2] = age;
                  }
                }

                gl.uniform2f(uResolution, canvas.width, canvas.height);
                gl.uniform1f(uTime, ((now - simStartMs) * 0.001) % 628.3185);
                gl.uniform1f(uTheme, currentThemeVal);
                if (uScrollOffset) gl.uniform1f(uScrollOffset, currentScrollOffset);
                if (uScrollVel) gl.uniform1f(uScrollVel, currentScrollVel);
                if (uLightAim) gl.uniform2f(uLightAim, currentLightAimX, currentLightAimY);
                if (uLightPulse) gl.uniform1f(uLightPulse, lightPulse);
                if (uRipplesALoc) gl.uniform4fv(uRipplesALoc, ripplesA);
                if (uRipplesBLoc) gl.uniform4fv(uRipplesBLoc, ripplesB);
                gl.drawArrays(gl.TRIANGLES, 0, 6);
                needsStaticDraw = true;
              }
              wasStatic = isStatic;
            }

            rafId = requestAnimationFrame(renderWebGL);
          };

          const onThemeTransition = (evt: Event) => {
            const detail = (
              evt as CustomEvent<{
                theme: PondTheme;
                x?: number;
                y?: number;
                instant?: boolean;
              }>
            ).detail;
            if (!detail) return;
            const target = detail.theme === 'light' ? 1 : 0;
            themeTargetRef.current = target;
            if (detail.instant) {
              currentThemeVal = target;
            }
            if (
              !staticModeRef.current &&
              typeof detail.x === 'number' &&
              typeof detail.y === 'number'
            ) {
              const nx = detail.x / Math.max(window.innerWidth, 1);
              const ny = detail.y / Math.max(window.innerHeight, 1);
              const ampBoost = target > 0.5 ? 1.3 : 1.0;
              spawnRipple(nx, ny, 0.28 * ampBoost, 0.135, 16.0, 0.20, 0.095);
            }
            if (detail.instant && !isDisposed) {
              const now = performance.now();
              gl.uniform2f(uResolution, canvas.width, canvas.height);
              gl.uniform1f(
                uTime,
                staticModeRef.current ? 0 : ((now - simStartMs) * 0.001) % 628.3185
              );
              gl.uniform1f(uTheme, currentThemeVal);
              if (uScrollOffset) gl.uniform1f(uScrollOffset, currentScrollOffset);
              if (uScrollVel) gl.uniform1f(uScrollVel, staticModeRef.current ? 0 : currentScrollVel);
              if (uLightAim) gl.uniform2f(uLightAim, currentLightAimX, currentLightAimY);
              if (uLightPulse) gl.uniform1f(uLightPulse, lightPulse);
              if (uRipplesALoc) gl.uniform4fv(uRipplesALoc, ripplesA);
              if (uRipplesBLoc) gl.uniform4fv(uRipplesBLoc, ripplesB);
              gl.drawArrays(gl.TRIANGLES, 0, 6);
            }
          };

          window.addEventListener('pond-theme-transition', onThemeTransition);
          rafId = requestAnimationFrame(renderWebGL);

          return () => {
            isDisposed = true;
            cancelAnimationFrame(rafId);
            window.clearTimeout(resizeTimer);
            timeouts.forEach(clearTimeout);
            window.removeEventListener('pond-theme-transition', onThemeTransition);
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
        grad.addColorStop(0, '#10374d');
        grad.addColorStop(0.5, '#0a2436');
        grad.addColorStop(1, '#061624');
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
      style={{ transform: 'translateZ(0)' }}
    />
  );
}
