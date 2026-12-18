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

  uniform sampler2D uWaveTex;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uTheme; // 0.0 = dark pond, 1.0 = light morning pond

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

  // Smooth slowly shifting cellular Voronoi network for underwater pond caustics
  float voronoiCaustics(vec2 uv, float t) {
    vec2 g = floor(uv);
    vec2 f = fract(uv);
    float d1 = 8.0;
    float d2 = 8.0;

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 lattice = vec2(float(x), float(y));
        vec2 rnd = hash22(g + lattice);
        vec2 offset = 0.5 + 0.42 * sin(t * 0.45 + 6.2831 * rnd);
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
    return 1.0 - smoothstep(0.0, 0.28, edge);
  }

  // Subtle slow-moving organic capillary micro-ripples from light air over water
  vec2 microWaveSlope(vec2 uv, float t) {
    float slowT = t * 0.14;
    vec2 p1 = uv * 11.5 + vec2(slowT * 0.65, -slowT * 0.42);
    vec2 p2 = uv * 17.2 + vec2(-slowT * 0.48, slowT * 0.55);

    float sx = cos(p1.x + sin(p1.y * 0.9)) * 0.55 + cos(p2.x * 1.1 - p2.y * 0.7) * 0.45;
    float sy = sin(p1.y + cos(p1.x * 0.85)) * 0.55 + sin(p2.y * 1.15 + p2.x * 0.6) * 0.45;
    return vec2(sx, sy);
  }

  vec3 pondBedLayer(vec2 uv, float radialDist, float t, float theme) {
    float n1 = valueNoise(uv * 3.8 + vec2(t * 0.012, -t * 0.009));
    float n2 = valueNoise(uv * 8.4 - vec2(t * 0.018, t * 0.014));
    float silt = n1 * 0.65 + n2 * 0.35;

    // Dark abyssal pond depth + subtle organic floor tones
    vec3 darkAbyss = vec3(0.012, 0.032, 0.047);
    vec3 darkMid   = vec3(0.025, 0.082, 0.112);
    vec3 darkGlow  = vec3(0.046, 0.142, 0.178);
    vec3 darkBase  = mix(darkGlow, darkMid, smoothstep(0.0, 0.74, radialDist));
    darkBase       = mix(darkBase, darkAbyss, smoothstep(0.42, 1.36, radialDist));
    darkBase      += vec3(0.008, 0.024, 0.028) * (silt - 0.5) * smoothstep(1.15, 0.1, radialDist);

    // Light morning pond depth + soft mineral bed tones
    vec3 lightCore = vec3(0.935, 0.972, 0.980);
    vec3 lightMid  = vec3(0.865, 0.928, 0.945);
    vec3 lightEdge = vec3(0.798, 0.882, 0.908);
    vec3 lightBase = mix(lightCore, lightMid, smoothstep(0.0, 0.78, radialDist));
    lightBase      = mix(lightBase, lightEdge, smoothstep(0.55, 1.36, radialDist));
    lightBase     += vec3(0.015, 0.022, 0.024) * (silt - 0.5) * smoothstep(1.15, 0.1, radialDist);

    return mix(darkBase, lightBase, theme);
  }

  void main() {
    vec2 texUv = vec2(vUv.x, 1.0 - vUv.y);
    vec4 wave = texture2D(uWaveTex, texUv);

    // Unpack surface slope, signed height, and focusing curvature
    vec2 slope = (wave.rg - 0.5) * 2.0;
    float height = (wave.b - 0.5) * 2.0;
    float curvature = (wave.a - 0.5) * 2.0;

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 aspectUv = vec2(vUv.x * aspect, vUv.y);

    // Whisper-soft organic capillary ripples blended with real wave simulation
    vec2 micro = microWaveSlope(aspectUv, uTime);
    vec3 normal = normalize(vec3(slope * 1.9 + micro * 0.014, 1.0));

    // Snell refraction with subtle RGB chromatic dispersion across wave slopes
    vec2 refractOffset = normal.xy * 0.022;
    vec2 disp = normal.xy * 0.0012;

    vec2 uvR = vUv + refractOffset + disp;
    vec2 uvG = vUv + refractOffset;
    vec2 uvB = vUv + refractOffset - disp;

    vec2 centeredR = (uvR - vec2(0.5, 0.44)) * vec2(aspect, 1.0);
    vec2 centeredG = (uvG - vec2(0.5, 0.44)) * vec2(aspect, 1.0);
    vec2 centeredB = (uvB - vec2(0.5, 0.44)) * vec2(aspect, 1.0);
    float radialDist = length(centeredG);

    vec3 bedColor;
    bedColor.r = pondBedLayer(uvR * vec2(aspect, 1.0), length(centeredR), uTime, uTheme).r;
    bedColor.g = pondBedLayer(uvG * vec2(aspect, 1.0), radialDist, uTime, uTheme).g;
    bedColor.b = pondBedLayer(uvB * vec2(aspect, 1.0), length(centeredB), uTime, uTheme).b;

    // 2-layer slowly drifting cellular caustics on the pond bed, focused by wave curvature
    vec2 cUv1 = uvG * vec2(aspect, 1.0) * 4.2 + vec2(uTime * 0.025, -uTime * 0.018);
    vec2 cUv2 = uvG * vec2(aspect, 1.0) * 6.8 + vec2(-uTime * 0.019, uTime * 0.022);
    float causticNet = voronoiCaustics(cUv1, uTime) * 0.62 + voronoiCaustics(cUv2, -uTime * 0.85) * 0.38;
    float causticPower = pow(clamp(causticNet, 0.0, 1.0), 1.65);

    // Wave crests act as convex lenses concentrating refracted light below
    float waveFocus = clamp(1.0 + max(-curvature, 0.0) * 2.4 + abs(height) * 0.75, 0.85, 2.3);
    float causticMask = smoothstep(1.25, 0.08, radialDist);

    vec3 darkCausticTint  = vec3(0.18, 0.64, 0.66);
    vec3 lightCausticTint = vec3(0.06, 0.56, 0.58);
    vec3 causticColor = mix(darkCausticTint, lightCausticTint, uTheme);
    bedColor += causticColor * causticPower * waveFocus * causticMask * mix(0.042, 0.032, uTheme);

    // Schlick Fresnel reflection of soft sky / canopy overhead
    float cosTheta = clamp(normal.z, 0.0, 1.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - cosTheta, 4.0);

    vec3 darkSkyReflect  = mix(vec3(0.07, 0.21, 0.28), vec3(0.18, 0.48, 0.56), smoothstep(0.0, 1.0, vUv.y));
    vec3 lightSkyReflect = mix(vec3(0.84, 0.93, 0.95), vec3(0.98, 1.0, 1.0), smoothstep(0.0, 1.0, vUv.y));
    vec3 skyReflect = mix(darkSkyReflect, lightSkyReflect, uTheme);

    vec3 waterColor = mix(bedColor, skyReflect, clamp(fresnel * mix(0.48, 0.36, uTheme), 0.0, 0.42));

    // Dual-lobe liquid specular: tight crisp water glint + soft broad surface sheen
    vec3 lightDir1 = normalize(vec3(-0.34, 0.46, 0.82));
    vec3 lightDir2 = normalize(vec3(0.40, -0.22, 0.89));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    vec3 half1 = normalize(lightDir1 + viewDir);
    vec3 half2 = normalize(lightDir2 + viewDir);
    float tightGlint = pow(max(dot(normal, half1), 0.0), 92.0);
    float broadSheen = pow(max(dot(normal, half2), 0.0), 18.0);

    float waveEnergy = clamp(length(slope) * 2.5 + abs(height) * 1.4, 0.0, 1.0);

    vec3 darkGlintColor  = vec3(0.48, 0.92, 0.89);
    vec3 lightGlintColor = vec3(1.0, 1.0, 1.0);
    vec3 glintColor = mix(darkGlintColor, lightGlintColor, uTheme);

    waterColor += glintColor * tightGlint * (0.08 + waveEnergy * 0.45);
    waterColor += mix(vec3(0.22, 0.68, 0.78), vec3(0.94, 0.99, 1.0), uTheme)
                * broadSheen * (0.025 + waveEnergy * 0.12);

    // Subtle crest/trough depth shading for physical wave volume
    waterColor += vec3(0.14, 0.46, 0.50) * max(height, 0.0) * mix(0.07, 0.035, uTheme);
    waterColor -= vec3(0.025, 0.055, 0.075) * max(-height, 0.0) * mix(0.09, 0.045, uTheme);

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

    // Higher-resolution isotropic simulation grid for true circular ripples
    let simW = 200;
    let simH = 120;
    let prev = new Float32Array(simW * simH);
    let curr = new Float32Array(simW * simH);
    let next = new Float32Array(simW * simH);
    let texData = new Uint8Array(simW * simH * 4);

    const computeGridDimensions = () => {
      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      const aspect = w / h;
      const targetCells = 28000;
      const newH = Math.max(92, Math.min(148, Math.round(Math.sqrt(targetCells / aspect))));
      const newW = Math.max(120, Math.min(248, Math.round(newH * aspect)));
      if (newW !== simW || newH !== simH) {
        simW = newW;
        simH = newH;
        prev = new Float32Array(simW * simH);
        curr = new Float32Array(simW * simH);
        next = new Float32Array(simW * simH);
        texData = new Uint8Array(simW * simH * 4);
      }
    };

    const addDroplet = (normX: number, normY: number, radiusCells: number, strength: number) => {
      if (staticModeRef.current) return;
      const cx = Math.floor(normX * simW);
      const cy = Math.floor(normY * simH);
      const r = Math.ceil(radiusCells);
      const r2 = radiusCells * radiusCells;

      for (let dy = -r; dy <= r; dy++) {
        const y = cy + dy;
        if (y <= 1 || y >= simH - 2) continue;
        for (let dx = -r; dx <= r; dx++) {
          const x = cx + dx;
          if (x <= 1 || x >= simW - 2) continue;
          const dist2 = dx * dx + dy * dy;
          if (dist2 <= r2) {
            const falloff = Math.exp(-dist2 / Math.max(r2 * 0.4, 0.5));
            curr[y * simW + x] += strength * falloff;
          }
        }
      }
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
        alpha: isClick ? 0.18 : 0.08,
        speed: isClick ? 0.18 : 0.11,
        lineWidth: isClick ? 1.5 : 0.95,
      });
      if (isClick) {
        fallbackRipples.push({
          x: clientX,
          y: clientY,
          radius: 1,
          maxRadius: 150,
          alpha: 0.12,
          speed: 0.14,
          lineWidth: 1.05,
        });
      }
      if (fallbackRipples.length > 42) {
        fallbackRipples.splice(0, fallbackRipples.length - 42);
      }
    };

    let lastMoveX = -999;
    let lastMoveY = -999;
    let lastInteractTime = performance.now();
    const timeouts: number[] = [];

    const onPointerMove = (e: PointerEvent) => {
      if (staticModeRef.current) return;
      const dx = e.clientX - lastMoveX;
      const dy = e.clientY - lastMoveY;
      const dist = Math.hypot(dx, dy);
      if (dist < 28) return;

      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      lastInteractTime = performance.now();

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const velScale = Math.min(1.1, Math.max(0.45, dist / 48));

      if (gl) {
        addDroplet(nx, ny, 3.4, 0.065 * velScale);
      } else {
        spawnFallbackRipple(e.clientX, e.clientY, false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (staticModeRef.current) return;
      lastInteractTime = performance.now();

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);

      if (gl) {
        // Primary pebble drop
        addDroplet(nx, ny, 5.2, 0.42);
        // Delayed concentric harmonic rebound droplet
        const tid = window.setTimeout(() => {
          addDroplet(nx, ny, 3.0, -0.18);
        }, 650);
        timeouts.push(tid);
      } else {
        spawnFallbackRipple(e.clientX, e.clientY, true);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;
    let isDisposed = false;
    let currentThemeVal = themeTargetRef.current;

    // ----------------------------------------------------------------------
    // PATH A: WebGL Optical Water Surface Renderer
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

          const waveTex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, waveTex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

          const uWaveTex = gl.getUniformLocation(program, 'uWaveTex');
          const uResolution = gl.getUniformLocation(program, 'uResolution');
          const uTime = gl.getUniformLocation(program, 'uTime');
          const uTheme = gl.getUniformLocation(program, 'uTheme');

          gl.uniform1i(uWaveTex, 0);

          const handleResize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.floor(window.innerWidth * dpr);
            canvas.height = Math.floor(window.innerHeight * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
            computeGridDimensions();
          };

          handleResize();
          window.addEventListener('resize', handleResize);

          // Gentle opening ripple on load if motion is allowed
          if (!staticModeRef.current) {
            addDroplet(0.68, 0.42, 5.0, 0.32);
            const openTid = window.setTimeout(() => {
              addDroplet(0.68, 0.42, 3.0, -0.14);
            }, 680);
            timeouts.push(openTid);
          }

          const startTime = performance.now();
          let lastFrameTime = startTime;
          let accumulator = 0;
          let lastAmbientTime = startTime;
          const FIXED_STEP_MS = 1000 / 60;

          // 9-point isotropic Laplacian wave equation for perfectly round slow ripples
          const stepSimulation = () => {
            const c2 = 0.0045;
            const damping = 0.989;
            const w = simW;
            const h = simH;

            for (let y = 1; y < h - 1; y++) {
              const row = y * w;
              const rowUp = row - w;
              const rowDn = row + w;
              for (let x = 1; x < w - 1; x++) {
                const idx = row + x;
                const cardinal = curr[idx - 1] + curr[idx + 1] + curr[rowUp + x] + curr[rowDn + x];
                const diagonal =
                  curr[rowUp + x - 1] +
                  curr[rowUp + x + 1] +
                  curr[rowDn + x - 1] +
                  curr[rowDn + x + 1];
                const laplacian = cardinal * 0.2 + diagonal * 0.05 - curr[idx];
                next[idx] = (2 * curr[idx] - prev[idx] + c2 * laplacian) * damping;
              }
            }

            // Rotate buffers
            const temp = prev;
            prev = curr;
            curr = next;
            next = temp;
          };

          // 3x3 Sobel normals + height + wave curvature packed into RGBA texture
          const packWaveTexture = () => {
            const w = simW;
            const h = simH;
            for (let y = 0; y < h; y++) {
              const row = y * w;
              const ym = y > 0 ? y - 1 : 0;
              const yp = y < h - 1 ? y + 1 : h - 1;
              const rowUp = ym * w;
              const rowDn = yp * w;

              for (let x = 0; x < w; x++) {
                const idx = row + x;
                const xm = x > 0 ? x - 1 : 0;
                const xp = x < w - 1 ? x + 1 : w - 1;

                const tl = curr[rowUp + xm];
                const tm = curr[rowUp + x];
                const tr = curr[rowUp + xp];
                const ml = curr[row + xm];
                const mc = curr[idx];
                const mr = curr[row + xp];
                const bl = curr[rowDn + xm];
                const bm = curr[rowDn + x];
                const br = curr[rowDn + xp];

                const sx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * 0.25;
                const sy = (bl + 2 * bm + br - (tl + 2 * tm + tr)) * 0.25;
                const curv = (ml + mr + tm + bm) * 0.25 - mc;

                const p = idx * 4;
                texData[p] = Math.max(0, Math.min(255, Math.round(127.5 + sx * 195)));
                texData[p + 1] = Math.max(0, Math.min(255, Math.round(127.5 + sy * 195)));
                texData[p + 2] = Math.max(0, Math.min(255, Math.round(127.5 + mc * 155)));
                texData[p + 3] = Math.max(0, Math.min(255, Math.round(127.5 + curv * 260)));
              }
            }
          };

          const renderWebGL = (now: number) => {
            if (isDisposed) return;

            const deltaMs = Math.min(now - lastFrameTime, 60);
            lastFrameTime = now;

            if (!document.hidden) {
              const isStatic = staticModeRef.current;

              // Smoothly blend light/dark pond palette
              currentThemeVal += (themeTargetRef.current - currentThemeVal) * 0.12;

              if (isStatic) {
                curr.fill(0);
                prev.fill(0);
                accumulator = 0;
                for (let i = 0; i < simW * simH; i++) {
                  const p = i * 4;
                  texData[p] = 128;
                  texData[p + 1] = 128;
                  texData[p + 2] = 128;
                  texData[p + 3] = 128;
                }
              } else {
                // Subtle ambient pond drop when user is idle
                if (now - lastInteractTime > 16000 && now - lastAmbientTime > 16000) {
                  lastAmbientTime = now;
                  const rx = 0.22 + Math.random() * 0.62;
                  const ry = 0.2 + Math.random() * 0.58;
                  addDroplet(rx, ry, 4.2, 0.15);
                }

                accumulator += deltaMs;
                let steps = 0;
                while (accumulator >= FIXED_STEP_MS && steps < 2) {
                  stepSimulation();
                  accumulator -= FIXED_STEP_MS;
                  steps++;
                }
                if (steps > 0) {
                  packWaveTexture();
                }
              }

              gl.bindTexture(gl.TEXTURE_2D, waveTex);
              gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                simW,
                simH,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                texData
              );

              gl.uniform2f(uResolution, canvas.width, canvas.height);
              gl.uniform1f(uTime, isStatic ? 0 : (now - startTime) * 0.00009);
              gl.uniform1f(uTheme, currentThemeVal);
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
            gl.deleteTexture(waveTex);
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

      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.4,
        20,
        w * 0.5,
        h * 0.45,
        Math.max(w, h) * 0.8
      );
      if (isLight) {
        grad.addColorStop(0, '#f3f9fb');
        grad.addColorStop(0.55, '#e6f2f5');
        grad.addColorStop(1, '#d8e8ed');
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

          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = isLight
            ? `rgba(13, 148, 136, ${currentAlpha})`
            : `rgba(79, 209, 197, ${currentAlpha})`;
          ctx.lineWidth = r.lineWidth;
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
