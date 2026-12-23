// Titre « NOCTUREA » en particules interactives :
// - Survol : souffle sur les particules
// - 1er clic : éclipse solaire nocturne (WebGL) — disque lunaire noir, couronne argent-violet-ambre,
//   halo atmosphérique et anneau de diamant ; elle grandit et met les particules / filets du fond en orbite
// - 2e clic (ou taille critique / Échap) : « Blueprint Burst » — flash lumineux, les blocs du site explosent,
//   une épure d'architecte (grille, cotes, rayons) et des éclats de prisme se déploient, puis tout se réassemble
export function initTitleParticles(cv) {
  const wrap = cv.parentElement, ctx = cv.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAL = [[245, 243, 238], [203, 213, 225], [148, 163, 184], [232, 83, 47], [216, 65, 34]];
  const STOPS = [0, 0.3, 0.55, 0.8, 1];
  const TEXT = "NOCTUREA";
  const PAD = 160;
  const sprites = {}, mouse = { x: -1e5, y: -1e5 };
  let parts = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0, roT = 0, lastNow = 0;

  // 1) Overlay WebGL dédié à l'éclipse
  const glCanvas = document.createElement("canvas");
  glCanvas.setAttribute("aria-hidden", "true");
  Object.assign(glCanvas.style, {
    position: "fixed", inset: "0", width: "100vw", height: "100vh",
    pointerEvents: "none", zIndex: "61", display: "none",
  });
  document.body.appendChild(glCanvas);

  // 2) Overlay 2D dédié au Blueprint Burst (flash, épure, éclats de prisme)
  const fxCanvas = document.createElement("canvas");
  fxCanvas.setAttribute("aria-hidden", "true");
  Object.assign(fxCanvas.style, {
    position: "fixed", inset: "0", width: "100vw", height: "100vh",
    pointerEvents: "none", zIndex: "60",
  });
  document.body.appendChild(fxCanvas);
  const fx = fxCanvas.getContext("2d");
  let fxW = 0, fxH = 0, fxDpr = 1;

  // --- Shader WebGL : éclipse solaire totale ---
  const gl = glCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  let glProg = null, uRes = null, uCenter = null, uRadius = null, uTime = null, uFlare = null;
  let glW = 0, glH = 0, glScale = 1;

  if (gl) {
    const vsSrc = "attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }";
    const fsSrc = [
      "precision highp float;",
      "uniform vec2 u_res; uniform vec2 u_center; uniform float u_radius; uniform float u_time; uniform float u_flare;",
      "float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
      "float noise(vec2 p) {",
      "  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
      "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);",
      "}",
      "float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= 0.5; } return s; }",
      "void main() {",
      "  vec2 p = gl_FragCoord.xy - u_center;",
      "  float R = u_radius;",
      "  float rr = length(p);",
      "  float d = rr / R;",
      "  if (d > 9.0) { gl_FragColor = vec4(0.0); return; }",
      "  float aa = 1.5 / R;",
      "  vec2 dir = p / max(rr, 1e-3);",
      "  float ang = atan(p.y, p.x);",
      "  float t = u_time;",
      "  float x = max(d - 1.0, 0.0);",
      // streamers coronaux : portée variable selon l'angle
      "  float n1 = fbm(dir * 2.3 + vec2(t * 0.035, -t * 0.02));",
      "  float n2 = fbm(dir * 5.5 + vec2(-t * 0.05, t * 0.03) + 3.7);",
      "  float reach = 0.35 + 2.8 * smoothstep(0.25, 0.75, n1);",
      "  float streamer = exp(-x / reach) * (0.55 + 0.9 * n2);",
      "  float inner = exp(-x * 5.5);",
      "  float mid = exp(-x * 1.7) * 0.32 * (0.7 + 0.6 * n2);",
      "  float halo = exp(-x * 0.5) * 0.11;",
      "  float I = inner * 1.15 + mid + streamer * 0.55 + halo;",
      "  I *= 0.9 + 0.1 * sin(t * 2.1 + ang * 7.0 + n2 * 6.0);",
      // couleurs : argent -> violet -> ambre
      "  vec3 silver = vec3(0.93, 0.95, 1.0);",
      "  vec3 violet = vec3(0.55, 0.42, 1.0);",
      "  vec3 amber = vec3(1.0, 0.60, 0.22);",
      "  vec3 c = mix(silver, violet, smoothstep(0.0, 0.5, x));",
      "  c = mix(c, amber, smoothstep(0.35, 1.6, x) * (0.4 + 0.6 * n2));",
      "  c = mix(c, vec3(0.34, 0.2, 0.8), smoothstep(1.8, 5.0, x) * 0.6);",
      "  vec3 glow = c * (1.0 - exp(-I * 1.4));",
      // chromosphère : mince liseré rose-ambre au bord de la lune
      "  float chromo = exp(-x * 90.0) * (0.45 + 0.55 * n2);",
      "  glow += vec3(1.0, 0.42, 0.34) * chromo * 0.75;",
      // anneau de diamant
      "  float a0 = 0.62 + 0.15 * sin(t * 0.3);",
      "  vec2 d0 = vec2(cos(a0), sin(a0));",
      "  vec2 q = p - d0 * R;",
      "  float qd = length(q) / R;",
      "  float bead = 1.0 / (1.0 + pow(qd / 0.035, 2.0));",
      "  float s1 = exp(-abs(q.y) / (R * 0.006)) * exp(-abs(q.x) / (R * 0.55));",
      "  float s2 = exp(-abs(q.x) / (R * 0.006)) * exp(-abs(q.y) / (R * 0.55));",
      "  vec2 qr = mat2(0.8, -0.6, 0.6, 0.8) * q;",
      "  float s3 = exp(-abs(qr.y) / (R * 0.004)) * exp(-abs(qr.x) / (R * 0.28));",
      "  float dA = acos(clamp(dot(dir, d0), -1.0, 1.0));",
      "  float arc = exp(-dA * dA * 60.0) * exp(-x * 30.0);",
      "  float flare = u_flare * (bead * 1.6 + (s1 + s2) * 0.5 + s3 * 0.35 + arc * 1.2);",
      "  glow += vec3(1.0, 0.97, 0.92) * flare;",
      // disque lunaire noir
      "  float disc = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d);",
      "  glow *= (1.0 - disc);",
      "  glow = min(glow, vec3(1.0));",
      "  float lum = max(glow.r, max(glow.g, glow.b));",
      "  float a = mix(clamp(lum * 0.55, 0.0, 1.0), 1.0, disc);",
      "  gl_FragColor = vec4(glow, a);",
      "}",
    ].join("\n");
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        window.__eclipseShaderLog = gl.getShaderInfoLog(s);
        console.warn("[eclipse] shader:", window.__eclipseShaderLog);
        return null;
      }
      return s;
    };
    const vs = mk(gl.VERTEX_SHADER, vsSrc), fs = mk(gl.FRAGMENT_SHADER, fsSrc);
    if (vs && fs) {
      glProg = gl.createProgram();
      gl.attachShader(glProg, vs);
      gl.attachShader(glProg, fs);
      gl.linkProgram(glProg);
      if (gl.getProgramParameter(glProg, gl.LINK_STATUS)) {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(glProg, "a_pos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        uRes = gl.getUniformLocation(glProg, "u_res");
        uCenter = gl.getUniformLocation(glProg, "u_center");
        uRadius = gl.getUniformLocation(glProg, "u_radius");
        uTime = gl.getUniformLocation(glProg, "u_time");
        uFlare = gl.getUniformLocation(glProg, "u_flare");
      } else {
        window.__eclipseShaderLog = gl.getProgramInfoLog(glProg);
        glProg = null;
      }
    }
  }

  // Phases : "idle" | "growing" | "burst" | "reassemble"
  const ec = { active: false, phase: "idle", x: 0, y: 0, r: 0, targetR: 0, phaseT: 0, flash: 0, shockR: 0 };
  window.__eclipse = ec;

  let shards = [];
  let blueprint = null;     // grille pré-rendue (canvas hors-écran)
  let rays = [];
  let labels = [];
  let explodedEls = [];

  const SHARD_PAL = [[236, 232, 255], [168, 128, 255], [255, 176, 96], [110, 190, 255], [216, 65, 34]];

  const resizeFx = () => {
    fxDpr = Math.min(2, window.devicePixelRatio || 1);
    fxW = fxCanvas.width = Math.max(4, (window.innerWidth * fxDpr) | 0);
    fxH = fxCanvas.height = Math.max(4, (window.innerHeight * fxDpr) | 0);
    if (gl && glProg) {
      glScale = Math.min(1.25, window.devicePixelRatio || 1);
      glW = glCanvas.width = Math.max(4, (window.innerWidth * glScale) | 0);
      glH = glCanvas.height = Math.max(4, (window.innerHeight * glScale) | 0);
      gl.viewport(0, 0, glW, glH);
    }
  };
  resizeFx();

  const lerp = (a, b, u) => a + (b - a) * u;
  const colU = (u) => {
    u = Math.min(1, Math.max(0, u));
    let i = 1;
    while (STOPS[i] < u) i++;
    const a = PAL[i - 1], b = PAL[i], k = (u - STOPS[i - 1]) / (STOPS[i] - STOPS[i - 1]);
    return [lerp(a[0], b[0], k) | 0, lerp(a[1], b[1], k) | 0, lerp(a[2], b[2], k) | 0];
  };
  const sprite = (rgb, r) => {
    const key = rgb.join() + "|" + r;
    let s = sprites[key];
    if (s) return s;
    s = document.createElement("canvas");
    const d = Math.ceil(r * 2) + 2;
    s.width = s.height = d;
    const c = s.getContext("2d");
    c.fillStyle = "rgb(" + rgb.join() + ")";
    c.beginPath();
    c.arc(d / 2, d / 2, r, 0, 6.2832);
    c.fill();
    return sprites[key] = s;
  };

  const build = () => {
    const rct = wrap.getBoundingClientRect();
    if (rct.width < 60) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const padPx = (PAD * dpr) | 0;
    const innerW = (rct.width * dpr) | 0;
    const innerH = (rct.height * dpr) | 0;
    W = cv.width = innerW + padPx * 2;
    H = cv.height = innerH + padPx * 2;
    const off = document.createElement("canvas");
    off.width = innerW;
    off.height = innerH;
    const oc = off.getContext("2d", { willReadFrequently: true });
    const font = (s) => "900 " + s + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
    oc.font = font(100);
    const fs = Math.min(100 * (innerW * 0.94) / oc.measureText(TEXT).width, innerH * 0.92);
    oc.font = font(fs);
    oc.textAlign = "center";
    oc.fillStyle = "#fff";
    oc.fillText(TEXT, innerW / 2, (innerH + fs * 0.72) / 2);
    const px = oc.getImageData(0, 0, innerW, innerH).data;
    const gap = Math.max(3, Math.round(fs / 34));
    parts = [];
    for (let y = 0; y < innerH; y += gap) {
      for (let x = 0; x < innerW; x += gap) {
        if (px[(y * innerW + x) * 4 + 3] < 140) continue;
        const u = Math.round((x / innerW + (Math.random() - 0.5) * 0.13) * 22) / 22;
        let rgb = Math.random() < 0.055 ? PAL[(Math.random() * PAL.length) | 0] : colU(u);
        const v = [0.82, 1, 1.2][(Math.random() * 3) | 0];
        rgb = [Math.min(255, (rgb[0] * v) | 0), Math.min(255, (rgb[1] * v) | 0), Math.min(255, (rgb[2] * v) | 0)];
        const r = Math.max(1, Math.round(gap * (0.3 + Math.random() * 0.26) * 2) / 2);
        parts.push({
          hx: padPx + x + (Math.random() - 0.5) * gap * 0.8,
          hy: padPx + y + (Math.random() - 0.5) * gap * 0.8,
          x: padPx + Math.random() * innerW,
          y: padPx + Math.random() * innerH,
          vx: 0, vy: 0,
          ph: Math.random() * 6.28,
          ring: Math.random(),
          s: sprite(rgb, r),
        });
      }
    }
    if (reduced) {
      for (const p of parts) { p.x = p.hx; p.y = p.hy; }
      drawOnce();
    }
  };

  const drawOnce = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) ctx.drawImage(p.s, p.x - p.s.width / 2, p.y - p.s.height / 2);
  };

  // --- Explosion / réassemblage du DOM ---
  const explodeSite = (originX, originY) => {
    const selectors = [
      ".site-header", ".hero-top", ".hero-tagline", ".hint", ".avail", ".scroll-cue", ".hero-actions",
      ".home-principles", ".home-work", ".home-cta", ".site-footer",
    ];
    explodedEls = [];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      let dx = r.left + r.width / 2 - originX;
      let dy = r.top + r.height / 2 - originY;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      const dist = 240 + Math.random() * 340;
      const rot = (Math.random() - 0.5) * 28;
      const sc = 0.72 + Math.random() * 0.2;
      el.style.willChange = "transform, opacity, filter";
      el.style.transition = "transform 0.75s cubic-bezier(0.12, 0.88, 0.24, 1), opacity 0.65s ease-out, filter 0.65s ease-out";
      el.style.transform = "translate3d(" + (dx * dist).toFixed(0) + "px, " + (dy * dist).toFixed(0) + "px, 0) rotate(" + rot.toFixed(1) + "deg) scale(" + sc.toFixed(2) + ")";
      el.style.opacity = "0";
      el.style.filter = "blur(6px)";
      explodedEls.push(el);
    }
  };

  const reassembleSite = () => {
    for (const el of explodedEls) {
      el.style.transition = "transform 1.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 1.15s ease-out, filter 1.1s ease-out";
      el.style.transform = "translate3d(0, 0, 0) rotate(0deg) scale(1)";
      el.style.opacity = "1";
      el.style.filter = "blur(0px)";
    }
  };

  const clearSiteInline = () => {
    for (const el of explodedEls) {
      el.style.transition = "";
      el.style.transform = "";
      el.style.opacity = "";
      el.style.filter = "";
      el.style.willChange = "";
      if (!el.getAttribute("style")) el.removeAttribute("style");
    }
    explodedEls = [];
  };

  // --- Blueprint : grille pré-rendue, rayons de construction, cotes ---
  const makeBlueprint = () => {
    const c = document.createElement("canvas");
    c.width = fxW; c.height = fxH;
    const g = c.getContext("2d");
    const minor = 16 * fxDpr, major = minor * 5;
    const cx = ec.x * fxDpr, cy = ec.y * fxDpr;
    // mineure
    g.strokeStyle = "rgba(120, 170, 255, 0.16)";
    g.lineWidth = 1;
    g.beginPath();
    for (let x = cx % minor; x < fxW; x += minor) { g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, fxH); }
    for (let y = cy % minor; y < fxH; y += minor) { g.moveTo(0, Math.round(y) + 0.5); g.lineTo(fxW, Math.round(y) + 0.5); }
    g.stroke();
    // majeure
    g.strokeStyle = "rgba(168, 148, 255, 0.34)";
    g.beginPath();
    for (let x = cx % major; x < fxW; x += major) { g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, fxH); }
    for (let y = cy % major; y < fxH; y += major) { g.moveTo(0, Math.round(y) + 0.5); g.lineTo(fxW, Math.round(y) + 0.5); }
    g.stroke();
    // axes passant par l'origine
    g.strokeStyle = "rgba(255, 176, 96, 0.55)";
    g.setLineDash([10 * fxDpr, 6 * fxDpr]);
    g.beginPath();
    g.moveTo(0, Math.round(cy) + 0.5); g.lineTo(fxW, Math.round(cy) + 0.5);
    g.moveTo(Math.round(cx) + 0.5, 0); g.lineTo(Math.round(cx) + 0.5, fxH);
    g.stroke();
    g.setLineDash([]);
    // graduations
    g.strokeStyle = "rgba(236, 232, 255, 0.5)";
    g.beginPath();
    for (let i = -60; i <= 60; i++) {
      const len = (i % 5 === 0 ? 9 : 4) * fxDpr;
      const x = cx + i * minor, y = cy + i * minor;
      g.moveTo(Math.round(x) + 0.5, cy - len); g.lineTo(Math.round(x) + 0.5, cy + len);
      g.moveTo(cx - len, Math.round(y) + 0.5); g.lineTo(cx + len, Math.round(y) + 0.5);
    }
    g.stroke();
    g.fillStyle = "rgba(236, 232, 255, 0.62)";
    g.font = (9.5 * fxDpr) + 'px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    for (let i = -30; i <= 30; i += 5) {
      if (!i) continue;
      g.fillText(String(Math.abs(i) * 16), cx + i * minor + 3 * fxDpr, cy - 12 * fxDpr);
      g.fillText(String(Math.abs(i) * 16), cx + 14 * fxDpr, cy + i * minor - 3 * fxDpr);
    }
    return c;
  };

  const triggerBurst = () => {
    if (ec.phase !== "growing") return;
    ec.phase = "burst";
    ec.active = false;
    ec.phaseT = 0;
    ec.flash = 1;
    ec.shockR = Math.max(20, ec.r);
    glCanvas.style.display = "none";

    explodeSite(ec.x, ec.y);

    const cx = ec.x * fxDpr, cy = ec.y * fxDpr;
    const maxDim = Math.hypot(fxW, fxH);
    blueprint = makeBlueprint();

    // éclats de prisme : triangles à facettes qui jaillissent de l'origine
    shards = [];
    for (let i = 0; i < 64; i++) {
      const a = Math.random() * Math.PI * 2;
      const distF = Math.pow(Math.random(), 0.6);
      const spd = (160 + distF * maxDim * 0.7) * (0.75 + Math.random() * 0.5);
      const rgb = SHARD_PAL[(Math.random() * SHARD_PAL.length) | 0];
      const size = (10 + Math.pow(Math.random(), 2) * 54) * fxDpr;
      const tri = [];
      const base = Math.random() * Math.PI * 2;
      for (let k = 0; k < 3; k++) {
        const ang = base + k * 2.094 + (Math.random() - 0.5) * 0.7;
        const rad = size * (0.65 + Math.random() * 0.5);
        tri.push([Math.cos(ang) * rad, Math.sin(ang) * rad]);
      }
      shards.push({
        x: cx, y: cy,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 3.2,
        tri, rgb, alpha: 0.55 + Math.random() * 0.45,
      });
    }

    // rayons de construction (tous les 15°) et cercles de compas
    rays = [];
    for (let i = 0; i < 24; i++) rays.push({ a: (i / 24) * Math.PI * 2, len: 0.55 + Math.random() * 0.45 });
    labels = [];
    const names = ["NOCTUREA", "SHEET 01 / 01", "SCALE 1:1", "ORIGIN 0.00 / 0.00", "REV. 2026"];
    for (let i = 0; i < names.length; i++) {
      const a = (-0.7 + i * 1.15) % (Math.PI * 2);
      labels.push({ text: names[i], a, r: (0.16 + i * 0.07) * maxDim });
    }

    // les particules du titre repartent en éclats
    const rect = cv.getBoundingClientRect();
    const lx = (ec.x - rect.left) * (W / Math.max(1, rect.width));
    const ly = (ec.y - rect.top) * (H / Math.max(1, rect.height));
    for (const p of parts) {
      const a = Math.atan2(p.y - ly, p.x - lx) + (Math.random() - 0.5) * 0.5;
      const spd = (14 + Math.random() * 30) * dpr;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
    }
  };

  const BURST_S = 2.6, REASM_S = 1.6;

  const drawOverlay = (dtSec) => {
    fx.clearRect(0, 0, fxW, fxH);
    if (ec.phase === "idle") {
      if (glCanvas.style.display !== "none") glCanvas.style.display = "none";
      return;
    }
    const cx = ec.x * fxDpr, cy = ec.y * fxDpr;
    const maxR = Math.hypot(window.innerWidth, window.innerHeight) * 0.25;

    if (ec.phase === "growing") {
      ec.targetR += (16 + ec.r * 0.16) * dtSec;
      ec.r += (ec.targetR - ec.r) * Math.min(1, dtSec * 4.5);
      if (ec.r >= maxR) { triggerBurst(); return; }

      if (gl && glProg) {
        if (glCanvas.style.display !== "block") glCanvas.style.display = "block";
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(glProg);
        gl.uniform2f(uRes, glW, glH);
        gl.uniform2f(uCenter, ec.x * glScale, glH - ec.y * glScale);
        gl.uniform1f(uRadius, Math.max(6, ec.r * glScale));
        gl.uniform1f(uTime, t);
        gl.uniform1f(uFlare, (0.35 + 0.65 * Math.min(1, ec.r / 160)) * (0.82 + 0.18 * Math.sin(t * 1.9)));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else {
        // Repli 2D si WebGL est désactivé
        const r = Math.max(2, ec.r * fxDpr);
        const g = fx.createRadialGradient(cx, cy, r * 0.98, cx, cy, r * 3);
        g.addColorStop(0, "rgba(240,236,255,0.95)");
        g.addColorStop(0.12, "rgba(168,128,255,0.55)");
        g.addColorStop(0.45, "rgba(255,170,92,0.18)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        fx.fillStyle = g;
        fx.beginPath(); fx.arc(cx, cy, r * 3, 0, Math.PI * 2); fx.fill();
        fx.fillStyle = "#000";
        fx.beginPath(); fx.arc(cx, cy, r, 0, Math.PI * 2); fx.fill();
      }
      return;
    }

    // Phases "burst" -> "reassemble"
    ec.phaseT += dtSec;
    if (ec.phase === "burst" && ec.phaseT >= BURST_S) {
      ec.phase = "reassemble";
      ec.phaseT = 0;
      reassembleSite();
    }
    const fade = ec.phase === "reassemble"
      ? Math.max(0, 1 - ec.phaseT / (REASM_S - 0.05))
      : Math.min(1, ec.phaseT * 2.6);

    if (ec.phase === "reassemble" && ec.phaseT >= REASM_S) {
      ec.phase = "idle";
      ec.r = 0; ec.targetR = 0;
      shards = []; rays = []; labels = []; blueprint = null;
      clearSiteInline();
      return;
    }

    // fond sombre bleu nuit
    const bgA = ec.phase === "burst" ? Math.min(0.86, ec.phaseT * 1.5) : 0.86 * fade;
    fx.fillStyle = "rgba(5, 7, 16, " + bgA.toFixed(3) + ")";
    fx.fillRect(0, 0, fxW, fxH);

    const diag = Math.hypot(fxW, fxH);
    const gridR = ec.phase === "burst" ? Math.min(1, ec.phaseT / 1.35) : 1;
    const reveal = 1 - Math.pow(1 - gridR, 3);

    // épure : grille clippée par un cercle qui s'étend
    if (blueprint) {
      fx.save();
      fx.beginPath();
      fx.arc(cx, cy, Math.max(1, reveal * diag * 0.92), 0, Math.PI * 2);
      fx.clip();
      fx.globalAlpha = 0.95 * fade;
      fx.drawImage(blueprint, 0, 0);
      fx.restore();
    }

    // cercles de compas + rayons de construction
    fx.save();
    fx.lineWidth = 1 * fxDpr;
    for (let i = 1; i <= 6; i++) {
      const rr = reveal * diag * 0.11 * i;
      fx.strokeStyle = "rgba(190, 170, 255, " + (0.36 * fade * (1 - i * 0.1)).toFixed(3) + ")";
      fx.setLineDash(i % 2 ? [] : [8 * fxDpr, 6 * fxDpr]);
      fx.beginPath(); fx.arc(cx, cy, rr, 0, Math.PI * 2); fx.stroke();
    }
    fx.setLineDash([3 * fxDpr, 7 * fxDpr]);
    fx.strokeStyle = "rgba(255, 190, 120, " + (0.42 * fade).toFixed(3) + ")";
    fx.beginPath();
    for (const ry of rays) {
      const L = reveal * diag * 0.7 * ry.len;
      fx.moveTo(cx + Math.cos(ry.a) * ec.r * 0.2, cy + Math.sin(ry.a) * ec.r * 0.2);
      fx.lineTo(cx + Math.cos(ry.a) * L, cy + Math.sin(ry.a) * L);
    }
    fx.stroke();
    fx.setLineDash([]);
    // cotes
    fx.font = (10 * fxDpr) + 'px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    fx.textBaseline = "middle";
    for (const lb of labels) {
      if (lb.r > reveal * diag * 0.7) continue;
      const lx = cx + Math.cos(lb.a) * lb.r, ly = cy + Math.sin(lb.a) * lb.r;
      const tw = fx.measureText(lb.text).width;
      fx.strokeStyle = "rgba(236, 232, 255, " + (0.6 * fade).toFixed(3) + ")";
      fx.fillStyle = "rgba(236, 232, 255, " + (0.82 * fade).toFixed(3) + ")";
      fx.strokeRect(Math.round(lx - 8 * fxDpr) + 0.5, Math.round(ly - 11 * fxDpr) + 0.5, tw + 16 * fxDpr, 22 * fxDpr);
      fx.fillText(lb.text, lx, ly);
    }
    fx.restore();

    // éclats de prisme
    fx.save();
    fx.globalCompositeOperation = "screen";
    fx.lineJoin = "round";
    for (const s of shards) {
      if (ec.phase === "burst") {
        s.x += s.vx * dtSec; s.y += s.vy * dtSec;
        s.vx *= Math.pow(0.2, dtSec); s.vy *= Math.pow(0.2, dtSec);
        s.rot += s.vr * dtSec;
      } else {
        s.x += (cx - s.x) * 0.9 * dtSec; s.y += (cy - s.y) * 0.9 * dtSec;
        s.rot += s.vr * dtSec * 0.5;
      }
      const a = s.alpha * fade;
      if (a < 0.01) continue;
      const cr = Math.cos(s.rot), sr = Math.sin(s.rot);
      const pts = s.tri.map((v) => [s.x + v[0] * cr - v[1] * sr, s.y + v[0] * sr + v[1] * cr]);
      const rgb = s.rgb.join();
      fx.fillStyle = "rgba(" + rgb + "," + (a * 0.16).toFixed(3) + ")";
      fx.strokeStyle = "rgba(" + rgb + "," + (a * 0.85).toFixed(3) + ")";
      fx.lineWidth = 1.2 * fxDpr;
      fx.beginPath();
      fx.moveTo(pts[0][0], pts[0][1]); fx.lineTo(pts[1][0], pts[1][1]); fx.lineTo(pts[2][0], pts[2][1]); fx.closePath();
      fx.fill(); fx.stroke();
      // facette : un sommet vers le barycentre, moitié de face plus claire
      const mx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, my = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      fx.fillStyle = "rgba(255,255,255," + (a * 0.1).toFixed(3) + ")";
      fx.beginPath(); fx.moveTo(pts[0][0], pts[0][1]); fx.lineTo(pts[1][0], pts[1][1]); fx.lineTo(mx, my); fx.closePath(); fx.fill();
      fx.beginPath(); fx.moveTo(pts[2][0], pts[2][1]); fx.lineTo(mx, my); fx.stroke();
    }
    fx.restore();

    // flash lumineux + onde de choc + éclat en croix
    if (ec.phase === "burst" && ec.flash > 0.005) {
      ec.flash = Math.max(0, ec.flash - dtSec * 1.7);
      ec.shockR += (Math.max(fxW, fxH) * 0.95) * dtSec;
      const flashR = (1 - ec.flash * 0.4) * diag * 0.55;
      const fg = fx.createRadialGradient(cx, cy, 0, cx, cy, flashR);
      fg.addColorStop(0, "rgba(255, 252, 246, " + (ec.flash * 0.96).toFixed(3) + ")");
      fg.addColorStop(0.22, "rgba(190, 160, 255, " + (ec.flash * 0.5).toFixed(3) + ")");
      fg.addColorStop(0.52, "rgba(255, 170, 92, " + (ec.flash * 0.28).toFixed(3) + ")");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      fx.fillStyle = fg;
      fx.fillRect(0, 0, fxW, fxH);

      fx.strokeStyle = "rgba(236, 228, 255, " + (ec.flash * 0.75).toFixed(3) + ")";
      fx.lineWidth = (1.5 + ec.flash * 5) * fxDpr;
      fx.beginPath(); fx.arc(cx, cy, ec.shockR, 0, Math.PI * 2); fx.stroke();

      // éclat en croix (diamant)
      const sp = diag * 0.45 * (0.3 + 0.7 * (1 - ec.flash));
      fx.save();
      fx.globalCompositeOperation = "screen";
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const lg = fx.createLinearGradient(cx - dx * sp, cy - dy * sp, cx + dx * sp, cy + dy * sp);
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(0.5, "rgba(255,250,240," + (ec.flash * 0.95).toFixed(3) + ")");
        lg.addColorStop(1, "rgba(255,255,255,0)");
        fx.fillStyle = lg;
        fx.fillRect(cx - (dx ? sp : 1.5 * fxDpr), cy - (dy ? sp : 1.5 * fxDpr), dx ? sp * 2 : 3 * fxDpr, dy ? sp * 2 : 3 * fxDpr);
      }
      fx.restore();
    }
  };

  const step = (now = performance.now()) => {
    raf = requestAnimationFrame(step);
    const dtSec = lastNow ? Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000)) : 0.016;
    lastNow = now;
    t += dtSec;

    drawOverlay(dtSec);

    ctx.clearRect(0, 0, W, H);
    const R = 115 * dpr, R2 = R * R;

    let ecX = 0, ecY = 0, ecR = 0, ecInf = 0;
    const orbiting = ec.phase === "growing" && ec.r > 1;
    if (orbiting) {
      const rect = cv.getBoundingClientRect();
      const sx = W / Math.max(1, rect.width), sy = H / Math.max(1, rect.height);
      ecX = (ec.x - rect.left) * sx;
      ecY = (ec.y - rect.top) * sy;
      ecR = ec.r * sx;
      ecInf = Math.max(ecR * 7.0, 380 * dpr);
    }

    for (const p of parts) {
      const returnK = ec.phase === "burst" ? 0.0015 : (orbiting ? 0.004 : 0.036);
      p.vx += (p.hx - p.x) * returnK + Math.sin(t * 1.6 + p.ph) * 0.05 * dpr;
      p.vy += (p.hy - p.y) * returnK + Math.cos(t * 1.2 + p.ph * 1.7) * 0.045 * dpr;

      if (orbiting) {
        const dx = ecX - p.x, dy = ecY - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < ecInf) {
          const nx = dx / d, ny = dy / d;
          const u = 1 - d / ecInf;
          const ringR = ecR * (1.14 + p.ring * 0.95);
          // rappel vers l'anneau d'orbite (pas d'engloutissement : les particules gravitent autour de la lune)
          const radial = (d - ringR) * 0.0022 * dpr;
          p.vx += nx * radial;
          p.vy += ny * radial;
          const tang = (0.35 + u * u * 1.3) * dpr;
          p.vx += -ny * tang;
          p.vy += nx * tang;
        }
      } else if (ec.phase === "idle") {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 3.6 * dpr;
          p.vx += dx / d * f;
          p.vy += dy / d * f;
        }
      }

      const damp = ec.phase === "burst" ? 0.96 : 0.865;
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx;
      p.y += p.vy;
      ctx.drawImage(p.s, p.x - p.s.width / 2, p.y - p.s.height / 2);
    }
  };

  const toLocal = (e) => {
    const r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (W / r.width);
    mouse.y = (e.clientY - r.top) * (H / r.height);
  };
  const onMove = (e) => toLocal(e);
  const onLeave = () => { mouse.x = -1e5; mouse.y = -1e5; };

  const onWrapDown = (e) => {
    if (reduced) return;
    toLocal(e);
    if (ec.phase === "idle") {
      e.stopPropagation();
      ec.active = true;
      ec.phase = "growing";
      ec.x = e.clientX;
      ec.y = e.clientY;
      ec.r = 12;
      ec.targetR = 42;
      ec.phaseT = 0;
      ec.flash = 0;
    } else if (ec.phase === "growing") {
      e.stopPropagation();
      triggerBurst();
    }
  };

  const onWindowDown = (e) => {
    if (reduced || ec.phase !== "growing") return;
    if (e.target && e.target.closest && e.target.closest("a, button")) return;
    triggerBurst();
  };

  const onKey = (e) => {
    if (e.key === "Escape" && ec.phase === "growing") triggerBurst();
  };

  wrap.addEventListener("pointermove", onMove);
  wrap.addEventListener("pointerleave", onLeave);
  wrap.addEventListener("pointerdown", onWrapDown);
  window.addEventListener("pointerdown", onWindowDown);
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", resizeFx);

  const onVis = () => {
    if (reduced) return;
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; lastNow = 0; }
    else if (!raf) { lastNow = 0; raf = requestAnimationFrame(step); }
  };
  document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(() => {
    clearTimeout(roT);
    roT = setTimeout(build, 140);
  });
  ro.observe(wrap);
  build();
  if (!reduced) raf = requestAnimationFrame(step);

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(roT);
    ro.disconnect();
    clearSiteInline();
    glCanvas.remove();
    fxCanvas.remove();
    window.__eclipse = null;
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pointerdown", onWindowDown);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", resizeFx);
    wrap.removeEventListener("pointermove", onMove);
    wrap.removeEventListener("pointerleave", onLeave);
    wrap.removeEventListener("pointerdown", onWrapDown);
  };
}
