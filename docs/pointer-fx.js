/*!
 * pointer-fx: small, dependency-free pointer-driven effects.
 *
 *   fluid(target, options)       WebGL2 fluid that follows the pointer
 *   snow(target, options)        snowfall that the pointer stirs
 *   cursor(options)              follower cursor with hover states
 *   magnetic(targets, options)   elements that lean toward the pointer
 *   imageTrail(target, options)  items that spawn along the pointer's path
 *   hoverVideo(targets, options) play a video while its card is hovered
 *   autoInit(options)            wire all of the above from data attributes
 *
 * Every factory returns a handle with destroy(), or null when the effect does
 * not apply (no WebGL2, reduced motion, touch-only device). All effects share
 * one requestAnimationFrame loop, and the loop stops when nothing is moving.
 * Ambient snowfall is the one effect that keeps it running while on screen.
 *
 * Credit: the fluid solver follows the pass structure and shader maths of
 * Pavel Dobryakov's WebGL-Fluid-Simulation (MIT License, Copyright (c) 2017
 * Pavel Dobryakov), which builds on Jos Stam's "Stable Fluids" and GPU Gems
 * chapter 38. Keep this notice if you redistribute the file.
 */

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const lerp = (a, b, t) => a + (b - a) * t;

/** Turns a "fraction per 60 fps frame" into a fraction for any frame length. */
const damp = (perFrame, dt) => 1 - Math.pow(1 - perFrame, dt * 60);

const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

const resolve = (target) => (typeof target === 'string' ? document.querySelector(target) : target);

function resolveAll(targets) {
  if (!targets) return [];
  if (typeof targets === 'string') return [...document.querySelectorAll(targets)];
  if (targets instanceof Element) return [targets];
  return [...targets];
}

function numberOr(value, fallback) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Returns a canvas to draw on. A <canvas> host is used as is. Any other host
 * gets a canvas inserted that fills it and ignores pointer events, so links
 * and buttons inside keep working. unmount() undoes the insertion.
 */
function mountCanvas(host, behindContent) {
  if (host instanceof HTMLCanvasElement) return { canvas: host, unmount() {} };
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: behindContent ? '-1' : '1',
  });
  const { position, isolation } = host.style;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  // A stacking context keeps the z-index: -1 canvas above the host's own
  // background but below its content.
  if (behindContent) host.style.isolation = 'isolate';
  host.prepend(canvas);
  return {
    canvas,
    unmount() {
      canvas.remove();
      host.style.position = position;
      host.style.isolation = isolation;
    },
  };
}

// One animation loop for every effect on the page. It runs only while at
// least one effect has work to do.
const tasks = new Set();
let rafId = 0;
let previousTime = 0;

function tick(now) {
  const dt = Math.min((now - previousTime) / 1000, 1 / 30);
  previousTime = now;
  for (const task of tasks) task(dt, now);
  rafId = tasks.size ? requestAnimationFrame(tick) : 0;
}

/** Runs task(dt, now) every frame until the returned function is called. */
function onFrame(task) {
  tasks.add(task);
  if (!rafId) {
    previousTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }
  return () => tasks.delete(task);
}

// ---------------------------------------------------------------------------
// fluid(): a 2D "stable fluids" solver on the GPU (Stam 1999; GPU Gems ch. 38).
// Each frame: add swirl, make the velocity field divergence-free with a
// pressure solve, then carry velocity and dye along the flow. Pointer movement
// injects velocity and dye at the pointer position.
// ---------------------------------------------------------------------------

export const FLUID_DEFAULTS = {
  simResolution: 128, // velocity grid, cells on the short side
  dyeResolution: 1024, // colour grid, cells on the short side
  densityDissipation: 2.5, // how fast colour fades, per second
  velocityDissipation: 0.2, // how fast motion dies down, per second
  pressure: 0.8, // share of last frame's pressure reused as a first guess
  pressureIterations: 20,
  curl: 30, // swirl strength
  splatRadius: 0.25, // size of each injected blob, % of the short side
  splatForce: 6000, // pointer travel to fluid velocity
  shading: true, // fake lighting from the dye gradient
  hue: [270, 385], // random hue range in degrees; past 360 wraps through red
  colors: null, // optional ['#ff0066', ...]; overrides hue
  intensity: 0.15, // dye brightness per splat
  colorChangesPerSecond: 10,
  maxPixelRatio: 2,
  behindContent: true, // when fluid() creates the canvas: draw under the host's content
  respectReducedMotion: true,
};

const VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
`;

const FRAGMENT_SHADERS = {
  // Adds a soft blob of uColor around uPoint.
  splat: `
    uniform sampler2D uTarget;
    uniform float uAspect;
    uniform vec3 uColor;
    uniform vec2 uPoint;
    uniform float uRadius;
    void main() {
      vec2 p = vUv - uPoint;
      p.x *= uAspect;
      vec3 added = exp(-dot(p, p) / uRadius) * uColor;
      fragColor = vec4(texture(uTarget, vUv).xyz + added, 1.0);
    }`,

  // Looks upstream along the velocity field and copies what was there.
  advect: `
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 uVelocityTexel;
    uniform float uDt;
    uniform float uDissipation;
    void main() {
      vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uVelocityTexel;
      fragColor = texture(uSource, from) / (1.0 + uDissipation * uDt);
    }`,

  curl: `
    uniform sampler2D uVelocity;
    void main() {
      float l = texture(uVelocity, vL).y;
      float r = texture(uVelocity, vR).y;
      float t = texture(uVelocity, vT).x;
      float b = texture(uVelocity, vB).x;
      fragColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
    }`,

  // Vorticity confinement: pushes velocity around existing swirls so they
  // survive the numerical smoothing of the solver.
  vorticity: `
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float uStrength;
    uniform float uDt;
    void main() {
      float l = texture(uCurl, vL).x;
      float r = texture(uCurl, vR).x;
      float t = texture(uCurl, vT).x;
      float b = texture(uCurl, vB).x;
      float c = texture(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
      force /= length(force) + 0.0001;
      force *= uStrength * c;
      force.y *= -1.0;
      vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
      fragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
    }`,

  divergence: `
    uniform sampler2D uVelocity;
    void main() {
      float l = texture(uVelocity, vL).x;
      float r = texture(uVelocity, vR).x;
      float t = texture(uVelocity, vT).y;
      float b = texture(uVelocity, vB).y;
      vec2 c = texture(uVelocity, vUv).xy;
      if (vL.x < 0.0) l = -c.x;
      if (vR.x > 1.0) r = -c.x;
      if (vT.y > 1.0) t = -c.y;
      if (vB.y < 0.0) b = -c.y;
      fragColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
    }`,

  scale: `
    uniform sampler2D uSource;
    uniform float uScale;
    void main() {
      fragColor = uScale * texture(uSource, vUv);
    }`,

  // One Jacobi iteration of the pressure Poisson equation.
  pressure: `
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    void main() {
      float l = texture(uPressure, vL).x;
      float r = texture(uPressure, vR).x;
      float t = texture(uPressure, vT).x;
      float b = texture(uPressure, vB).x;
      float divergence = texture(uDivergence, vUv).x;
      fragColor = vec4((l + r + b + t - divergence) * 0.25, 0.0, 0.0, 1.0);
    }`,

  gradient: `
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    void main() {
      float l = texture(uPressure, vL).x;
      float r = texture(uPressure, vR).x;
      float t = texture(uPressure, vT).x;
      float b = texture(uPressure, vB).x;
      vec2 velocity = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
      fragColor = vec4(velocity, 0.0, 1.0);
    }`,

  // Writes premultiplied colour with alpha = brightest channel, so the canvas
  // is transparent where there is no dye and sits over any background.
  display: `
    uniform sampler2D uDye;
    uniform vec2 uTexel;
    uniform float uShading;
    void main() {
      vec3 c = max(texture(uDye, vUv).rgb, 0.0);
      if (uShading > 0.5) {
        float dx = length(texture(uDye, vR).rgb) - length(texture(uDye, vL).rgb);
        float dy = length(texture(uDye, vT).rgb) - length(texture(uDye, vB).rgb);
        vec3 normal = normalize(vec3(dx, dy, length(uTexel)));
        c *= clamp(normal.z + 0.7, 0.7, 1.0);
      }
      float a = max(c.r, max(c.g, c.b));
      fragColor = vec4(min(c, 1.0), min(a, 1.0));
    }`,
};

function hsvToRgb(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  return [
    [v, t, p],
    [q, v, p],
    [p, v, t],
    [p, q, v],
    [t, p, v],
    [v, p, q],
  ][i % 6];
}

function hexToRgb(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Starts a pointer-driven fluid on `target`.
 *
 * `target` is a selector or element. A <canvas> is used as is. Any other
 * element gets a canvas inserted that fills it and ignores pointer events, so
 * links and buttons inside keep working.
 *
 * Returns null when WebGL2 float render targets are missing or the visitor
 * asks for reduced motion. Keep a static background for that case.
 */
export function fluid(target, options = {}) {
  const o = { ...FLUID_DEFAULTS, ...options };
  const host = resolve(target);
  if (!host) throw new Error('pointer-fx: fluid target not found');
  if (o.respectReducedMotion && prefersReducedMotion()) return null;

  const { canvas, unmount } = mountCanvas(host, o.behindContent);

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    antialias: false,
  });
  const canRenderFloat =
    gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  if (!canRenderFloat) {
    unmount();
    return null;
  }

  // GL resources. build() can run again after a lost context is restored.
  let programs;
  let formats;
  let velocity;
  let dye;
  let pressure;
  let divergence;
  let curl;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`pointer-fx: shader failed to compile: ${gl.getShaderInfoLog(shader)}`);
    }
    return shader;
  }

  function createProgram(vertex, fragmentSource) {
    const handle = gl.createProgram();
    gl.attachShader(handle, vertex);
    gl.attachShader(handle, compile(gl.FRAGMENT_SHADER, FRAGMENT_HEADER + fragmentSource));
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
      throw new Error(`pointer-fx: program failed to link: ${gl.getProgramInfoLog(handle)}`);
    }
    const uniforms = {};
    const count = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(handle, i);
      uniforms[name] = gl.getUniformLocation(handle, name);
    }
    return { handle, uniforms };
  }

  function isRenderable(internalFormat, format) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return ok;
  }

  function createTarget(width, height, { internalFormat, format }, filter) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture,
      fbo,
      width,
      height,
      texel: [1 / width, 1 / height],
      dispose() {
        gl.deleteFramebuffer(fbo);
        gl.deleteTexture(texture);
      },
    };
  }

  // A read/write pair: every pass reads one texture and writes the other.
  function createDoubleTarget(...args) {
    let read = createTarget(...args);
    let write = createTarget(...args);
    return {
      get read() {
        return read;
      },
      get write() {
        return write;
      },
      swap() {
        [read, write] = [write, read];
      },
      dispose() {
        read.dispose();
        write.dispose();
      },
    };
  }

  function gridSize(shortSide) {
    const aspect = canvas.width / canvas.height;
    const long = Math.round(shortSide * (aspect < 1 ? 1 / aspect : aspect));
    return aspect >= 1 ? [long, shortSide] : [shortSide, long];
  }

  function allocate() {
    for (const target of [velocity, dye, pressure, divergence, curl]) target?.dispose();
    const [simW, simH] = gridSize(o.simResolution);
    const [dyeW, dyeH] = gridSize(Math.min(o.dyeResolution, Math.min(canvas.width, canvas.height)));
    velocity = createDoubleTarget(simW, simH, formats.rg, gl.LINEAR);
    dye = createDoubleTarget(dyeW, dyeH, formats.rgba, gl.LINEAR);
    pressure = createDoubleTarget(simW, simH, formats.r, gl.NEAREST);
    divergence = createTarget(simW, simH, formats.r, gl.NEAREST);
    curl = createTarget(simW, simH, formats.r, gl.NEAREST);
  }

  function fitCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, o.maxPixelRatio);
    const width = Math.floor(canvas.clientWidth * ratio);
    const height = Math.floor(canvas.clientHeight * ratio);
    if (width < 1 || height < 1) return false;
    if (canvas.width !== width || canvas.height !== height || !velocity) {
      canvas.width = width;
      canvas.height = height;
      allocate();
    }
    return true;
  }

  function build() {
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    // One oversized triangle covers the viewport.
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const vertex = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    programs = {};
    for (const name in FRAGMENT_SHADERS) programs[name] = createProgram(vertex, FRAGMENT_SHADERS[name]);

    const rgba = { internalFormat: gl.RGBA16F, format: gl.RGBA };
    const rg = isRenderable(gl.RG16F, gl.RG) ? { internalFormat: gl.RG16F, format: gl.RG } : rgba;
    const r = isRenderable(gl.R16F, gl.RED) ? { internalFormat: gl.R16F, format: gl.RED } : rg;
    formats = { rgba, rg, r };

    velocity = dye = pressure = divergence = curl = undefined;
    fitCanvas();
  }

  /** Draws one pass: binds the program, sets uniforms, renders into `target`. */
  function run(program, target, uniforms) {
    gl.useProgram(program.handle);
    let unit = 0;
    for (const name in uniforms) {
      const location = program.uniforms[name];
      if (location == null) continue;
      const value = uniforms[name];
      if (typeof value === 'number') {
        gl.uniform1f(location, value);
      } else if (value.texture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value.texture);
        gl.uniform1i(location, unit++);
      } else if (value.length === 2) {
        gl.uniform2f(location, value[0], value[1]);
      } else {
        gl.uniform3f(location, value[0], value[1], value[2]);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
    gl.viewport(0, 0, target ? target.width : canvas.width, target ? target.height : canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function simulate(dt) {
    const texel = velocity.read.texel;

    run(programs.curl, curl, { uTexel: texel, uVelocity: velocity.read });
    run(programs.vorticity, velocity.write, {
      uTexel: texel,
      uVelocity: velocity.read,
      uCurl: curl,
      uStrength: o.curl,
      uDt: dt,
    });
    velocity.swap();

    run(programs.divergence, divergence, { uTexel: texel, uVelocity: velocity.read });
    run(programs.scale, pressure.write, { uSource: pressure.read, uScale: o.pressure });
    pressure.swap();
    for (let i = 0; i < o.pressureIterations; i++) {
      run(programs.pressure, pressure.write, { uTexel: texel, uPressure: pressure.read, uDivergence: divergence });
      pressure.swap();
    }
    run(programs.gradient, velocity.write, { uTexel: texel, uPressure: pressure.read, uVelocity: velocity.read });
    velocity.swap();

    run(programs.advect, velocity.write, {
      uVelocityTexel: texel,
      uVelocity: velocity.read,
      uSource: velocity.read,
      uDt: dt,
      uDissipation: o.velocityDissipation,
    });
    velocity.swap();
    run(programs.advect, dye.write, {
      uVelocityTexel: texel,
      uVelocity: velocity.read,
      uSource: dye.read,
      uDt: dt,
      uDissipation: o.densityDissipation,
    });
    dye.swap();
  }

  function draw() {
    run(programs.display, null, { uTexel: dye.read.texel, uDye: dye.read, uShading: o.shading ? 1 : 0 });
  }

  function inject(x, y, dx, dy, rgb) {
    const aspect = canvas.width / canvas.height;
    const radius = (o.splatRadius / 100) * Math.max(aspect, 1);
    const shared = { uAspect: aspect, uPoint: [x, y], uRadius: radius };
    run(programs.splat, velocity.write, { ...shared, uTarget: velocity.read, uColor: [dx, dy, 0] });
    velocity.swap();
    run(programs.splat, dye.write, { ...shared, uTarget: dye.read, uColor: rgb });
    dye.swap();
  }

  function randomColor(boost = 1) {
    let rgb;
    if (o.colors && o.colors.length) {
      rgb = hexToRgb(o.colors[Math.floor(Math.random() * o.colors.length)]);
    } else {
      const [from, to] = o.hue;
      const degrees = from + Math.random() * (to - from);
      rgb = hsvToRgb((((degrees % 360) + 360) % 360) / 360, 1, 1);
    }
    return rgb.map((channel) => channel * o.intensity * boost);
  }

  // Loop control. The loop runs only while the canvas is on screen and the
  // dye from the last input has not yet faded.
  const pointer = { x: 0, y: 0, dx: 0, dy: 0, inside: false, moved: false, color: randomColor() };
  let stopLoop = null;
  let paused = false;
  let lost = false;
  let onScreen = true;
  let destroyed = false;
  let lastInput = 0;
  let colorClock = 0;

  const fadeSeconds = () => (o.densityDissipation > 0 ? Math.max(1, 7 / o.densityDissipation) : Infinity);

  function advance(dt) {
    if (lost || !fitCanvas()) return;
    colorClock += dt * o.colorChangesPerSecond;
    if (colorClock >= 1) {
      colorClock %= 1;
      pointer.color = randomColor();
    }
    if (pointer.moved) {
      inject(pointer.x, pointer.y, pointer.dx * o.splatForce, pointer.dy * o.splatForce, pointer.color);
      pointer.dx = pointer.dy = 0;
      pointer.moved = false;
    }
    simulate(Math.min(dt, 1 / 60));
    draw();
  }

  function sleep() {
    stopLoop?.();
    stopLoop = null;
  }

  function wake() {
    lastInput = performance.now();
    if (stopLoop || paused || lost || destroyed || !onScreen) return;
    stopLoop = onFrame((dt, now) => {
      advance(dt);
      if (now - lastInput > fadeSeconds() * 1000) sleep();
    });
  }

  const listeners = new AbortController();
  const { signal } = listeners;

  window.addEventListener(
    'pointermove',
    (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      if (inside && pointer.inside) {
        const aspect = rect.width / rect.height;
        let dx = x - pointer.x;
        let dy = y - pointer.y;
        if (aspect < 1) dx *= aspect;
        else dy /= aspect;
        pointer.dx += dx;
        pointer.dy += dy;
        pointer.moved = true;
        wake();
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = inside;
    },
    { passive: true, signal },
  );

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      lost = true;
      sleep();
    },
    { signal },
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      build();
      lost = false;
    },
    { signal },
  );

  let interrupted = false;
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen && stopLoop) {
      interrupted = true;
      sleep();
    } else if (onScreen && interrupted) {
      interrupted = false;
      wake();
    }
  });
  visibility.observe(canvas);

  try {
    build();
    if (velocity) draw();
  } catch (error) {
    listeners.abort();
    visibility.disconnect();
    unmount();
    throw error;
  }

  return {
    canvas,
    /** Live options: change a value and it applies from the next frame. */
    options: o,
    /** Injects dye and velocity. x, y run 0 to 1 from the bottom-left corner. */
    splat(x, y, dx = 0, dy = 0, color) {
      if (lost || !fitCanvas()) return;
      const rgb = color ? hexToRgb(color).map((channel) => channel * o.intensity) : randomColor();
      inject(x, y, dx, dy, rgb);
      wake();
    },
    /** Throws `count` random splats, for an entrance or for touch devices. */
    burst(count = 8) {
      if (lost || !fitCanvas()) return;
      for (let i = 0; i < count; i++) {
        inject(
          Math.random(),
          Math.random(),
          1000 * (Math.random() - 0.5),
          1000 * (Math.random() - 0.5),
          randomColor(10),
        );
      }
      wake();
    },
    /** Advances one frame by hand. Works while paused. */
    step(dt = 1 / 60) {
      advance(dt);
    },
    pause() {
      paused = true;
      sleep();
    },
    resume() {
      paused = false;
      wake();
    },
    destroy() {
      destroyed = true;
      sleep();
      listeners.abort();
      visibility.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      unmount();
    },
  };
}

// ---------------------------------------------------------------------------
// snow(): flakes fall on a 2D canvas. Pointer movement drags nearby flakes
// along (a gust) and sheds a short-lived flurry behind the pointer.
// ---------------------------------------------------------------------------

export const SNOW_DEFAULTS = {
  color: '#ffffff',
  density: 250, // ambient flakes per million CSS pixels; 0 leaves only pointer flurries
  maxFlakes: 800, // cap on ambient and shed flakes together
  size: [1, 3.2], // radius range in px; nearer flakes are larger
  speed: 55, // fall speed of the nearest flakes, px per second
  wind: 0, // steady sideways drift, px per second
  sway: 18, // side-to-side wobble, px per second
  gust: 7, // how hard pointer movement drags nearby flakes; 0 turns it off
  gustRadius: 140, // reach of that drag, px
  drag: 2.2, // how fast a pushed flake settles back to falling, per second
  flurry: 10, // flakes shed per 100 px of pointer travel; 0 turns it off
  flurryLife: 3.5, // seconds a shed flake lasts before it has faded out
  maxPixelRatio: 2,
  behindContent: true, // when snow() creates the canvas: draw under the host's content
  respectReducedMotion: true,
};

const OPACITY_BANDS = 8;
const MAX_PUSH = 900;

/**
 * Starts snowfall on `target` (selector or element; see fluid() for how the
 * canvas is placed). Snow is white by default, so it needs a dark background
 * or a different `color`.
 *
 * With density above 0 the loop runs for as long as the canvas is on screen.
 * With density 0 it runs only while pointer-shed flakes are alive.
 *
 * Returns null when the visitor asks for reduced motion.
 */
export function snow(target, options = {}) {
  const o = { ...SNOW_DEFAULTS, ...options };
  const host = resolve(target);
  if (!host) throw new Error('pointer-fx: snow target not found');
  if (o.respectReducedMotion && prefersReducedMotion()) return null;

  const { canvas, unmount } = mountCanvas(host, o.behindContent);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    unmount();
    return null;
  }

  const ambient = []; // fall forever, wrap around the edges
  const shed = []; // left behind by the pointer, fade out and are removed
  const pointer = { x: 0, y: 0, dx: 0, dy: 0, inside: false, moved: false };
  let width = 0;
  let height = 0;
  let ratio = 1;
  let clock = 0;
  let owed = 0; // fractional flakes still to shed
  let stop = null;
  let paused = false;
  let onScreen = true;
  let destroyed = false;

  const random = (min, max) => min + Math.random() * (max - min);
  const clampPush = (value) => Math.max(-MAX_PUSH, Math.min(MAX_PUSH, value));

  function makeFlake(x, y, life = Infinity) {
    const depth = Math.random(); // 0 = far, small and slow; 1 = near
    return {
      x,
      y,
      depth,
      radius: lerp(o.size[0], o.size[1], depth),
      phase: random(0, Math.PI * 2),
      rate: random(0.6, 1.6),
      pushX: 0,
      pushY: 0,
      life,
      span: life,
    };
  }

  function fit() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w < 1 || h < 1) return false;
    ratio = Math.min(window.devicePixelRatio || 1, o.maxPixelRatio);
    const pixelW = Math.round(w * ratio);
    const pixelH = Math.round(h * ratio);
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }
    width = w;
    height = h;
    return true;
  }

  function populate() {
    const wanted = Math.min(o.maxFlakes, Math.round((o.density * width * height) / 1e6));
    while (ambient.length < wanted) ambient.push(makeFlake(random(0, width), random(0, height)));
    if (ambient.length > wanted) ambient.length = wanted;
  }

  function advance(dt) {
    if (!fit()) return;
    populate();
    clock += dt;

    const moved = pointer.moved;
    const { dx, dy } = pointer;
    if (moved) {
      // Shed flakes start with a tenth of the pointer's speed, whatever the frame rate.
      const carry = 0.1 / Math.max(dt, 1 / 240);
      owed += (Math.hypot(dx, dy) * o.flurry) / 100;
      while (owed >= 1 && ambient.length + shed.length < o.maxFlakes) {
        owed -= 1;
        const along = Math.random();
        const flake = makeFlake(
          pointer.x - dx * along + random(-6, 6),
          pointer.y - dy * along + random(-6, 6),
          o.flurryLife * random(0.6, 1),
        );
        flake.pushX = clampPush(dx * carry + random(-30, 30));
        flake.pushY = clampPush(dy * carry + random(-30, 10));
        shed.push(flake);
      }
      if (owed >= 1) owed = 0;
      pointer.dx = pointer.dy = 0;
      pointer.moved = false;
    }

    const settle = Math.exp(-o.drag * dt);
    const reach = o.gustRadius;
    for (const flakes of [ambient, shed]) {
      for (let i = flakes.length - 1; i >= 0; i--) {
        const flake = flakes[i];
        if (moved && o.gust) {
          const distance = Math.hypot(flake.x - pointer.x, flake.y - pointer.y);
          if (distance < reach) {
            const pull = o.gust * (1 - distance / reach) ** 2;
            flake.pushX = clampPush(flake.pushX + dx * pull);
            flake.pushY = clampPush(flake.pushY + dy * pull);
          }
        }
        const drift = 0.4 + 0.6 * flake.depth;
        const wobble = Math.sin(clock * flake.rate + flake.phase) * o.sway;
        flake.x += ((o.wind + wobble) * drift + flake.pushX) * dt;
        flake.y += (o.speed * drift + flake.pushY) * dt;
        flake.pushX *= settle;
        flake.pushY *= settle;

        const offSide = flake.x < -flake.radius || flake.x > width + flake.radius;
        const offBottom = flake.y > height + flake.radius;
        if (flake.life === Infinity) {
          if (offBottom) {
            flake.y = -flake.radius;
            flake.x = random(0, width);
            flake.pushX = flake.pushY = 0;
          } else if (flake.y < -60) {
            flake.y = -60;
          }
          if (flake.x < -flake.radius) flake.x = width + flake.radius;
          else if (flake.x > width + flake.radius) flake.x = -flake.radius;
        } else {
          flake.life -= dt;
          if (flake.life <= 0 || offBottom || offSide) {
            flakes[i] = flakes[flakes.length - 1];
            flakes.pop();
          }
        }
      }
    }
  }

  function draw() {
    if (!width) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // Flakes are grouped into a few opacity bands so each band is one fill.
    const bands = Array.from({ length: OPACITY_BANDS }, () => new Path2D());
    for (const flakes of [ambient, shed]) {
      for (const flake of flakes) {
        const fade = flake.life === Infinity ? 1 : Math.min(1, flake.life / (flake.span * 0.4));
        const alpha = (0.35 + 0.65 * flake.depth) * fade;
        const band = bands[Math.min(OPACITY_BANDS - 1, Math.floor(alpha * OPACITY_BANDS))];
        band.moveTo(flake.x + flake.radius, flake.y);
        band.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      }
    }
    ctx.fillStyle = o.color;
    bands.forEach((band, i) => {
      ctx.globalAlpha = (i + 1) / OPACITY_BANDS;
      ctx.fill(band);
    });
    ctx.globalAlpha = 1;
  }

  const hasWork = () => o.density > 0 || ambient.length > 0 || shed.length > 0 || pointer.moved;

  function halt() {
    stop?.();
    stop = null;
  }

  function start() {
    if (stop || paused || destroyed || !onScreen) return;
    stop = onFrame((dt) => {
      advance(dt);
      draw();
      if (!hasWork()) halt();
    });
  }

  const listeners = new AbortController();

  window.addEventListener(
    'pointermove',
    (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
      if (inside && pointer.inside && !paused) {
        pointer.dx += x - pointer.x;
        pointer.dy += y - pointer.y;
        pointer.moved = true;
        start();
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = inside;
    },
    { passive: true, signal: listeners.signal },
  );
  // A lifted finger, or a mouse that leaves the window, can come back anywhere.
  // Without this, the jump would count as one fast movement.
  document.documentElement.addEventListener(
    'pointerleave',
    () => {
      pointer.inside = false;
    },
    { signal: listeners.signal },
  );

  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting; // the newest is last
    if (!onScreen) halt();
    else if (hasWork()) start();
  });
  visibility.observe(canvas);

  // Draw one frame straight away so the scene is not empty before the loop starts.
  if (fit()) {
    populate();
    draw();
  }
  if (hasWork()) start();

  return {
    canvas,
    /** Live options: change a value and it applies from the next frame. */
    options: o,
    /** Adds `count` short-lived flakes across the upper half. */
    burst(count = 40) {
      if (!fit()) return;
      for (let i = 0; i < count && ambient.length + shed.length < o.maxFlakes; i++) {
        const flake = makeFlake(random(0, width), random(0, height * 0.5), o.flurryLife * random(0.6, 1));
        flake.pushX = random(-80, 80);
        flake.pushY = random(-40, 40);
        shed.push(flake);
      }
      start();
    },
    /** Blows every flake: x and y are a velocity in px per second. */
    gust(x = 300, y = 0) {
      for (const flakes of [ambient, shed]) {
        for (const flake of flakes) {
          flake.pushX = clampPush(flake.pushX + x);
          flake.pushY = clampPush(flake.pushY + y);
        }
      }
      start();
    },
    /** Advances one frame by hand. Works while paused. */
    step(dt = 1 / 60) {
      advance(dt);
      draw();
    },
    pause() {
      paused = true;
      halt();
    },
    resume() {
      paused = false;
      if (hasWork()) start();
    },
    destroy() {
      destroyed = true;
      halt();
      listeners.abort();
      visibility.disconnect();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      unmount();
    },
  };
}

// ---------------------------------------------------------------------------
// cursor(): a dot that sits on the pointer and a ring that trails behind it.
// ---------------------------------------------------------------------------

const CURSOR_CSS = `
.pfx-cursor{position:fixed;left:0;top:0;z-index:var(--pfx-cursor-z,9999);pointer-events:none;color:var(--pfx-cursor-color,#fff);mix-blend-mode:var(--pfx-cursor-blend,exclusion);opacity:0;transition:opacity .2s}
.pfx-cursor.is-visible{opacity:1}
.pfx-cursor__dot,.pfx-cursor__ring{position:absolute;left:0;top:0;border-radius:50%;will-change:transform}
.pfx-cursor__dot{--s:var(--pfx-cursor-dot,8px);width:var(--s);height:var(--s);margin:calc(var(--s)/-2);background:currentColor;transition:opacity .2s}
.pfx-cursor__ring{--s:var(--pfx-cursor-ring,40px);display:grid;place-items:center;width:var(--s);height:var(--s);margin:calc(var(--s)/-2);border:1px solid currentColor;transition:width .25s,height .25s,margin .25s,background-color .25s}
.pfx-cursor.is-hover .pfx-cursor__ring{--s:var(--pfx-cursor-ring-hover,72px);background:currentColor}
.pfx-cursor.is-hover .pfx-cursor__dot{opacity:0}
.pfx-cursor__label{font:600 10px/1.1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-align:center;color:var(--pfx-cursor-label,#000)}
.pfx-hide-native-cursor,.pfx-hide-native-cursor *{cursor:none!important}
@media (prefers-reduced-motion:reduce){.pfx-cursor,.pfx-cursor *{transition:none}}
`;

function injectCursorStyles() {
  if (document.getElementById('pfx-cursor-styles')) return;
  const style = document.createElement('style');
  style.id = 'pfx-cursor-styles';
  style.textContent = CURSOR_CSS;
  document.head.append(style);
}

export const CURSOR_DEFAULTS = {
  lag: 0.15, // share of the gap the ring closes per frame; 1 = no trailing
  hover: 'a, button, [role="button"], input, select, textarea, summary, [data-cursor]',
  hideNative: false, // hide the system cursor while this one is active
  container: null, // defaults to document.body
};

/**
 * Adds a follower cursor. Elements matching `hover` grow the ring. An element
 * (or ancestor) with data-cursor="name" sets data-state="name" on the cursor
 * for your own CSS, and data-cursor-text="Play" shows a label in the ring.
 *
 * Colours and sizes are CSS custom properties: --pfx-cursor-color,
 * --pfx-cursor-blend, --pfx-cursor-dot, --pfx-cursor-ring,
 * --pfx-cursor-ring-hover, --pfx-cursor-label, --pfx-cursor-z.
 *
 * Returns null on devices without a mouse or pen.
 */
export function cursor(options = {}) {
  const o = { ...CURSOR_DEFAULTS, ...options };
  if (!hasFinePointer()) return null;
  injectCursorStyles();

  const root = document.createElement('div');
  root.className = 'pfx-cursor';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML =
    '<div class="pfx-cursor__ring"><span class="pfx-cursor__label"></span></div><div class="pfx-cursor__dot"></div>';
  const ring = root.firstChild;
  const dot = root.lastChild;
  const label = ring.firstChild;
  (o.container || document.body).append(root);
  if (o.hideNative) document.documentElement.classList.add('pfx-hide-native-cursor');

  const lag = prefersReducedMotion() ? 1 : o.lag;
  let x = 0;
  let y = 0;
  let ringX = 0;
  let ringY = 0;
  let started = false;
  let stop = null;
  let hovered = null;

  function frame(dt) {
    const k = lag >= 1 ? 1 : damp(lag, dt);
    ringX = lerp(ringX, x, k);
    ringY = lerp(ringY, y, k);
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.style.transform = `translate3d(${ringX.toFixed(2)}px,${ringY.toFixed(2)}px,0)`;
    if (Math.abs(ringX - x) < 0.1 && Math.abs(ringY - y) < 0.1) {
      stop();
      stop = null;
    }
  }

  function setHovered(element) {
    hovered = element;
    root.classList.toggle('is-hover', Boolean(element));
    const state = element?.closest('[data-cursor]')?.getAttribute('data-cursor');
    if (state) root.dataset.state = state;
    else delete root.dataset.state;
    label.textContent = element?.closest('[data-cursor-text]')?.getAttribute('data-cursor-text') || '';
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  const passive = { passive: true, signal };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      if (!started) {
        started = true;
        ringX = x;
        ringY = y;
      }
      root.classList.add('is-visible');
      if (!stop) stop = onFrame(frame);
    },
    passive,
  );
  document.addEventListener(
    'pointerover',
    (event) => {
      if (event.pointerType === 'touch') return;
      const match = event.target instanceof Element ? event.target.closest(o.hover) : null;
      if (match !== hovered) setHovered(match);
    },
    passive,
  );
  document.documentElement.addEventListener('pointerleave', () => root.classList.remove('is-visible'), passive);
  window.addEventListener('pointerdown', () => root.classList.add('is-down'), passive);
  window.addEventListener('pointerup', () => root.classList.remove('is-down'), passive);

  return {
    element: root,
    destroy() {
      listeners.abort();
      stop?.();
      root.remove();
      if (o.hideNative) document.documentElement.classList.remove('pfx-hide-native-cursor');
    },
  };
}

// ---------------------------------------------------------------------------
// magnetic(): the hovered element stays put as the hit area while its parts
// ease toward the pointer, then ease back when the pointer leaves.
// ---------------------------------------------------------------------------

export const MAGNETIC_DEFAULTS = {
  strength: 0.2, // share of the pointer's offset from the centre that parts travel
  scale: 1, // scale applied to parts while hovered
  ease: 0.1, // share of the remaining distance covered per frame
  parts: '[data-magnetic-part]', // children to move; with none, the element itself moves
};

/**
 * Makes `targets` (selector, element or list) magnetic. Children matching
 * `parts` move; each can set its own data-strength and data-scale. Moving a
 * background and a label by different strengths gives a layered pull.
 *
 * Returns null on touch-only devices and under reduced motion.
 */
export function magnetic(targets, options = {}) {
  const o = { ...MAGNETIC_DEFAULTS, ...options };
  if (!hasFinePointer() || prefersReducedMotion()) return null;

  const listeners = new AbortController();
  const { signal } = listeners;
  const cleanups = [];

  for (const root of resolveAll(targets)) {
    const found = [...root.querySelectorAll(o.parts)];
    const parts = (found.length ? found : [root]).map((node) => ({
      node,
      strength: numberOr(node.dataset.strength, o.strength),
      scale: numberOr(node.dataset.scale, o.scale),
      x: 0,
      y: 0,
      s: 1,
      targetX: 0,
      targetY: 0,
      targetS: 1,
    }));
    const self = parts.find((part) => part.node === root);
    let stop = null;

    function halt() {
      stop?.();
      stop = null;
    }

    function frame(dt) {
      const k = damp(o.ease, dt);
      let moving = false;
      for (const part of parts) {
        part.x = lerp(part.x, part.targetX, k);
        part.y = lerp(part.y, part.targetY, k);
        part.s = lerp(part.s, part.targetS, k);
        const settled =
          Math.abs(part.x - part.targetX) < 0.05 &&
          Math.abs(part.y - part.targetY) < 0.05 &&
          Math.abs(part.s - part.targetS) < 0.001;
        if (settled) {
          part.x = part.targetX;
          part.y = part.targetY;
          part.s = part.targetS;
        } else {
          moving = true;
        }
        const atRest = part.x === 0 && part.y === 0 && part.s === 1;
        part.node.style.transform = atRest
          ? ''
          : `translate3d(${part.x.toFixed(2)}px,${part.y.toFixed(2)}px,0) scale(${part.s.toFixed(4)})`;
      }
      if (!moving) halt();
    }

    function aim(event) {
      if (event.pointerType === 'touch') return;
      const rect = root.getBoundingClientRect();
      // If the element itself is the moving part, undo its current offset so
      // the pull is measured from where it rests.
      const centreX = rect.left + rect.width / 2 - (self ? self.x : 0);
      const centreY = rect.top + rect.height / 2 - (self ? self.y : 0);
      for (const part of parts) {
        part.targetX = (event.clientX - centreX) * part.strength;
        part.targetY = (event.clientY - centreY) * part.strength;
        part.targetS = part.scale;
      }
      if (!stop) stop = onFrame(frame);
    }

    function release() {
      for (const part of parts) {
        part.targetX = 0;
        part.targetY = 0;
        part.targetS = 1;
      }
      if (!stop) stop = onFrame(frame);
    }

    root.addEventListener('pointermove', aim, { passive: true, signal });
    root.addEventListener('pointerleave', release, { passive: true, signal });
    cleanups.push(() => {
      halt();
      for (const part of parts) part.node.style.transform = '';
    });
  }

  return {
    destroy() {
      listeners.abort();
      cleanups.forEach((fn) => fn());
    },
  };
}

// ---------------------------------------------------------------------------
// imageTrail(): each time the pointer has travelled `threshold` pixels, the
// next item appears behind the pointer, glides to it, then shrinks and fades.
// Uses the Web Animations API, so it needs no animation library.
// ---------------------------------------------------------------------------

export const TRAIL_DEFAULTS = {
  items: 'img', // which descendants are trail items; any element works
  threshold: 80, // pointer travel in px between items
  lag: 0.1, // how closely the start point follows the pointer
  travel: 0.4, // seconds an item takes to reach the pointer
  fade: 0.4, // seconds it then takes to shrink and fade
  endScale: 0.2,
};

/**
 * Starts an image trail inside `target`. The items are positioned by this
 * function (absolute, hidden until shown); give them a size in CSS and give
 * the container `overflow: hidden` if they should not spill out.
 *
 * Returns null under reduced motion or when no items match.
 */
export function imageTrail(target, options = {}) {
  const o = { ...TRAIL_DEFAULTS, ...options };
  const host = resolve(target);
  if (!host) throw new Error('pointer-fx: imageTrail target not found');
  if (prefersReducedMotion()) return null;
  const items = [...host.querySelectorAll(o.items)];
  if (!items.length) return null;

  const hostPosition = host.style.position;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const itemStyles = items.map((item) => item.getAttribute('style'));
  for (const item of items) {
    Object.assign(item.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      opacity: '0',
      pointerEvents: 'none',
      willChange: 'transform, opacity',
    });
  }

  const pointer = { x: 0, y: 0 };
  const origin = { x: 0, y: 0 }; // trails behind the pointer; items start here
  const lastShown = { x: 0, y: 0 };
  const running = new Map();
  let index = -1;
  let zIndex = 1;
  let primed = false;
  let stop = null;

  function showNext() {
    index = (index + 1) % items.length;
    const item = items[index];
    const halfW = item.offsetWidth / 2;
    const halfH = item.offsetHeight / 2;
    const from = `translate(${origin.x - halfW}px,${origin.y - halfH}px)`;
    const to = `translate(${pointer.x - halfW}px,${pointer.y - halfH}px)`;
    const total = o.travel + o.fade;

    running.get(item)?.cancel();
    item.style.zIndex = String(++zIndex);
    const animation = item.animate(
      [
        { transform: `${from} scale(1)`, opacity: 1, easing: 'cubic-bezier(0.25,0.46,0.45,0.94)' },
        { transform: `${to} scale(1)`, opacity: 1, offset: o.travel / total, easing: 'cubic-bezier(0.165,0.84,0.44,1)' },
        { transform: `${to} scale(${o.endScale})`, opacity: 0 },
      ],
      { duration: total * 1000 },
    );
    running.set(item, animation);
    const done = () => {
      if (running.get(item) === animation) running.delete(item);
      if (!running.size) zIndex = 1;
    };
    animation.finished.then(done, done);
  }

  function frame(dt) {
    const k = damp(o.lag, dt);
    origin.x = lerp(origin.x, pointer.x, k);
    origin.y = lerp(origin.y, pointer.y, k);
    if (Math.hypot(pointer.x - lastShown.x, pointer.y - lastShown.y) > o.threshold) {
      showNext();
      lastShown.x = pointer.x;
      lastShown.y = pointer.y;
    }
    if (Math.hypot(pointer.x - origin.x, pointer.y - origin.y) < 0.5) {
      stop();
      stop = null;
    }
  }

  const listeners = new AbortController();
  const { signal } = listeners;

  host.addEventListener(
    'pointermove',
    (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left - host.clientLeft;
      pointer.y = event.clientY - rect.top - host.clientTop;
      if (!primed) {
        primed = true;
        origin.x = lastShown.x = pointer.x;
        origin.y = lastShown.y = pointer.y;
      }
      if (!stop) stop = onFrame(frame);
    },
    { passive: true, signal },
  );
  host.addEventListener(
    'pointerleave',
    () => {
      primed = false;
    },
    { passive: true, signal },
  );

  return {
    destroy() {
      listeners.abort();
      stop?.();
      for (const animation of running.values()) animation.cancel();
      items.forEach((item, i) => {
        if (itemStyles[i] === null) item.removeAttribute('style');
        else item.setAttribute('style', itemStyles[i]);
      });
      host.style.position = hostPosition;
    },
  };
}

// ---------------------------------------------------------------------------
// hoverVideo(): play a card's video while the pointer is over the card.
// ---------------------------------------------------------------------------

export const HOVER_VIDEO_DEFAULTS = {
  activeClass: 'is-hover',
  rewind: false, // jump back to the start when the pointer leaves
  mute: true, // browsers only allow unprompted playback when muted
};

/** Returns null on touch-only devices, where there is no hover. */
export function hoverVideo(targets, options = {}) {
  const o = { ...HOVER_VIDEO_DEFAULTS, ...options };
  if (!hasFinePointer()) return null;

  const listeners = new AbortController();
  const { signal } = listeners;

  for (const root of resolveAll(targets)) {
    const video = root.matches('video') ? root : root.querySelector('video');
    if (!video) continue;
    if (o.mute) video.muted = true;
    video.playsInline = true;
    root.addEventListener(
      'pointerenter',
      () => {
        root.classList.add(o.activeClass);
        video.play()?.catch(() => {});
      },
      { signal },
    );
    root.addEventListener(
      'pointerleave',
      () => {
        root.classList.remove(o.activeClass);
        video.pause();
        if (o.rewind) video.currentTime = 0;
      },
      { signal },
    );
  }

  return { destroy: () => listeners.abort() };
}

// ---------------------------------------------------------------------------
// autoInit(): declarative setup.
//
//   <section data-fluid>                       fluid behind the section's content
//   <section data-fluid='{"curl": 10}'>        ...with options as JSON
//   <section data-snow>                        snowfall behind the section's content
//   <a data-magnetic>                          magnetic element
//   <div data-image-trail>                     image trail over its <img> children
//   <article data-hover-video>                 hover-to-play video card
//
//   autoInit({ cursor: true })                 also adds the follower cursor
// ---------------------------------------------------------------------------

function readOptions(node, attribute) {
  const raw = node.getAttribute(attribute);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    console.warn(`pointer-fx: ${attribute} is not valid JSON on`, node);
    return {};
  }
}

export function autoInit({ root = document, cursor: cursorOptions = false } = {}) {
  const handles = [];
  const each = (attribute, factory) => {
    for (const node of root.querySelectorAll(`[${attribute}]`)) {
      handles.push(factory(node, readOptions(node, attribute)));
    }
  };
  each('data-fluid', fluid);
  each('data-snow', snow);
  each('data-magnetic', magnetic);
  each('data-image-trail', imageTrail);
  each('data-hover-video', hoverVideo);
  if (cursorOptions) handles.push(cursor(cursorOptions === true ? {} : cursorOptions));

  const live = handles.filter(Boolean);
  return {
    handles: live,
    destroy: () => live.forEach((handle) => handle.destroy()),
  };
}
