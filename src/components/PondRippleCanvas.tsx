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
  precision mediump float;

  uniform sampler2D uWaveTex;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uTheme; // 0.0 = dark pond, 1.0 = light morning pond

  varying vec2 vUv;

  // Soft procedural underwater caustic pattern
  float causticLayer(vec2 uv, float t) {
    vec2 p = uv * 5.2;
    float a = sin(p.x * 1.3 + t * 0.18 + sin(p.y * 1.1 - t * 0.14));
    float b = cos(p.y * 1.4 - t * 0.15 + cos(p.x * 1.2 + t * 0.11));
    float c = sin((p.x + p.y) * 0.9 + t * 0.12);
    float v = (a * b + c * 0.45) * 0.5 + 0.5;
    return smoothstep(0.62, 0.96, v);
  }

  void main() {
    vec2 texUv = vec2(vUv.x, 1.0 - vUv.y);
    vec4 wave = texture2D(uWaveTex, texUv);

    // Unpack surface slope & signed wave height
    vec2 slope = (wave.rg - 0.5) * 2.0;
    float height = (wave.b - 0.5) * 2.0;

    // 3D normal for optical specular reflection & refraction
    vec3 normal = normalize(vec3(slope * 2.6, 1.0));
    vec2 refractedUv = vUv + normal.xy * 0.032;

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 centered = (refractedUv - vec2(0.5, 0.44)) * vec2(aspect, 1.0);
    float radialDist = length(centered);

    // Dark abyssal pond palette
    vec3 darkAbyss = vec3(0.015, 0.039, 0.055);     // #040a0e
    vec3 darkMid   = vec3(0.032, 0.095, 0.128);     // #081821
    vec3 darkGlow  = vec3(0.055, 0.165, 0.205);     // #0e2a34
    vec3 darkPond  = mix(darkGlow, darkMid, smoothstep(0.0, 0.72, radialDist));
    darkPond       = mix(darkPond, darkAbyss, smoothstep(0.45, 1.38, radialDist));

    // Light morning pond palette
    vec3 lightCore = vec3(0.953, 0.978, 0.985);     // #f3f9fb
    vec3 lightMid  = vec3(0.892, 0.942, 0.956);     // #e4f0f4
    vec3 lightEdge = vec3(0.835, 0.905, 0.925);     // #d5e7ec
    vec3 lightPond = mix(lightCore, lightMid, smoothstep(0.0, 0.78, radialDist));
    lightPond      = mix(lightPond, lightEdge, smoothstep(0.55, 1.35, radialDist));

    vec3 baseWater = mix(darkPond, lightPond, uTheme);

    // Subtle refracted underwater caustics
    float caustics = causticLayer(refractedUv, uTime) * 0.65
                   + causticLayer(refractedUv * 1.45 + vec2(0.31, -0.22), -uTime * 0.8) * 0.35;
    float causticFade = smoothstep(1.25, 0.1, radialDist);

    vec3 darkCausticTint = vec3(0.16, 0.56, 0.60);
    vec3 lightCausticTint = vec3(0.08, 0.52, 0.54);
    vec3 causticTint = mix(darkCausticTint, lightCausticTint, uTheme);
    baseWater += causticTint * caustics * causticFade * mix(0.045, 0.032, uTheme);

    // Specular reflection from soft overhead moonlight / sky
    vec3 lightDir1 = normalize(vec3(-0.35, 0.45, 0.82));
    vec3 lightDir2 = normalize(vec3(0.42, -0.25, 0.86));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    vec3 half1 = normalize(lightDir1 + viewDir);
    vec3 half2 = normalize(lightDir2 + viewDir);
    float spec1 = pow(max(dot(normal, half1), 0.0), 34.0);
    float spec2 = pow(max(dot(normal, half2), 0.0), 22.0);

    float waveEnergy = clamp(length(slope) * 2.2 + abs(height) * 1.4, 0.0, 1.0);

    // Specular & Fresnel water highlights
    vec3 darkSpecColor = vec3(0.31, 0.85, 0.82);   // soft cyan-teal moonlight
    vec3 darkRimColor  = vec3(0.22, 0.74, 0.96);   // cool cerulean rim
    vec3 lightSpecColor = vec3(1.0, 1.0, 1.0);
    vec3 lightRimColor  = vec3(0.05, 0.58, 0.55);

    vec3 specColor = mix(darkSpecColor, lightSpecColor, uTheme);
    vec3 rimColor  = mix(darkRimColor, lightRimColor, uTheme);

    float fresnel = pow(1.0 - max(normal.z, 0.0), 1.75);
    baseWater += specColor * (spec1 * 0.42 + spec2 * 0.16) * (0.25 + waveEnergy * 1.45);
    baseWater += rimColor * fresnel * mix(0.28, 0.18, uTheme);

    // Subtle crest/trough shading for realistic ripple curvature
    float shading = height * mix(0.11, 0.06, uTheme);
    baseWater += vec3(0.18, 0.52, 0.56) * max(shading, 0.0);
    baseWater -= vec3(0.03, 0.06, 0.08) * max(-shading, 0.0);

    gl_FragColor = vec4(clamp(baseWater, 0.0, 1.0), 1.0);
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

    // Shared wave simulation setup
    let simW = 160;
    let simH = 96;
    let prev = new Float32Array(simW * simH);
    let curr = new Float32Array(simW * simH);
    let next = new Float32Array(simW * simH);
    let texData = new Uint8Array(simW * simH * 4);

    const computeGridDimensions = () => {
      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      const aspect = w / h;
      const targetCells = 15500;
      const newH = Math.max(68, Math.min(120, Math.round(Math.sqrt(targetCells / aspect))));
      const newW = Math.max(88, Math.min(196, Math.round(newH * aspect)));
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
            const falloff = Math.exp((-dist2 / Math.max(r2 * 0.42, 0.5)));
            curr[y * simW + x] += strength * falloff;
          }
        }
      }
    };

    //Fallback ripples for Canvas 2D mode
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
        maxRadius: isClick ? 210 : 92,
        alpha: isClick ? 0.34 : 0.14,
        speed: isClick ? 0.52 : 0.34,
        lineWidth: isClick ? 1.6 : 1.0,
      });
      if (isClick) {
        fallbackRipples.push({
          x: clientX,
          y: clientY,
          radius: 1,
          maxRadius: 140,
          alpha: 0.22,
          speed: 0.4,
          lineWidth: 1.1,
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
      if (dist < 18) return;

      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      lastInteractTime = performance.now();

      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      const velScale = Math.min(1.25, Math.max(0.5, dist / 38));

      if (gl) {
        addDroplet(nx, ny, 2.3, 0.20 * velScale);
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
        addDroplet(nx, ny, 3.8, 0.9);
        // Subtle rebound harmonic droplet for layered concentric wave realism
        const tid = window.setTimeout(() => {
          addDroplet(nx, ny, 2.3, -0.42);
        }, 360);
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
            addDroplet(0.68, 0.42, 3.6, 0.65);
            const openTid = window.setTimeout(() => {
              addDroplet(0.68, 0.42, 2.2, -0.3);
            }, 380);
            timeouts.push(openTid);
          }

          let startTime = performance.now();
          let lastFrameTime = startTime;
          let accumulator = 0;
          let lastAmbientTime = startTime;
          const FIXED_STEP_MS = 1000 / 40;

          const stepSimulation = () => {
            const c2 = 0.055;
            const damping = 0.9935;
            const w = simW;
            const h = simH;

            for (let y = 1; y < h - 1; y++) {
              const row = y * w;
              for (let x = 1; x < w - 1; x++) {
                const idx = row + x;
                const laplacian =
                  curr[idx - 1] + curr[idx + 1] + curr[idx - w] + curr[idx + w] - 4 * curr[idx];
                next[idx] = (2 * curr[idx] - prev[idx] + c2 * laplacian) * damping;
              }
            }

            // Rotate buffers
            const temp = prev;
            prev = curr;
            curr = next;
            next = temp;
          };

          const packWaveTexture = () => {
            const w = simW;
            const h = simH;
            for (let y = 0; y < h; y++) {
              const row = y * w;
              const ym = y > 0 ? y - 1 : 0;
              const yp = y < h - 1 ? y + 1 : h - 1;
              for (let x = 0; x < w; x++) {
                const idx = row + x;
                const xm = x > 0 ? x - 1 : 0;
                const xp = x < w - 1 ? x + 1 : w - 1;

                const sx = curr[row + xp] - curr[row + xm];
                const sy = curr[yp * w + x] - curr[ym * w + x];
                const ch = curr[idx];

                const p = idx * 4;
                texData[p] = Math.max(0, Math.min(255, Math.round(127.5 + sx * 165)));
                texData[p + 1] = Math.max(0, Math.min(255, Math.round(127.5 + sy * 165)));
                texData[p + 2] = Math.max(0, Math.min(255, Math.round(127.5 + ch * 145)));
                texData[p + 3] = 255;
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
                  texData[p + 3] = 255;
                }
              } else {
                // Subtle ambient pond drop when user is idle
                if (now - lastInteractTime > 10500 && now - lastAmbientTime > 10500) {
                  lastAmbientTime = now;
                  const rx = 0.22 + Math.random() * 0.62;
                  const ry = 0.2 + Math.random() * 0.58;
                  addDroplet(rx, ry, 2.8, 0.32);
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
              gl.uniform1f(uTime, isStatic ? 0 : (now - startTime) * 0.00022);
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
