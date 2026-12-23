// Fond animé « Nocturnal Precision » — dessin vectoriel / épure d'architecte sur #0A0A0C.
// Hairlines nettes (sans flou, haute définition), arcs géométriques à compas qui glissent lentement,
// courbes de Bézier de construction (poignées de tangente, repères en croix, construction de De Casteljau)
// et lueurs corail / argent froid / prune qui apparaissent et s'effacent. Delta-time, 60 fps.
// Réagit en douceur à l'éclipse nocturne (window.__eclipse) : les tracés s'enroulent autour de la lune.
export function createFlowField(canvas, opts = {}) {
  const o = Object.assign({ speed: 1, opacity: 0.9, density: 1 }, opts);
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  const SILVER = [214, 217, 228];
  const AMBER = [255, 176, 96];
  const VIOLET = [168, 128, 255];
  const POCKET_COLORS = [
    [216, 65, 34],    // corail #D84122
    [172, 190, 216],  // argent froid
    [162, 87, 136],   // prune #A25788
  ];

  const mixRgb = (a, b, f) => [
    (a[0] + (b[0] - a[0]) * f) | 0,
    (a[1] + (b[1] - a[1]) * f) | 0,
    (a[2] + (b[2] - a[2]) * f) | 0,
  ];
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  const rnd = Math.random;

  let W = 0, H = 0, dpr = 1, raf = 0, lastNow = 0, t = 20.0, dead = false;
  let arcs = [], curves = [], pockets = [], grid = null;

  // ---- Lueurs : apparaissent, dérivent, s'effacent ------------------------
  function spawnPocket(pk, colorIdx) {
    const minD = Math.min(W, H) || 600;
    const ang = rnd() * Math.PI * 2;
    const drift = (5 + rnd() * 7) * dpr;
    pk.x = (0.12 + rnd() * 0.76) * W;
    pk.y = (0.12 + rnd() * 0.76) * H;
    pk.vx = Math.cos(ang) * drift;
    pk.vy = Math.sin(ang) * drift;
    pk.rad = (0.26 + rnd() * 0.16) * minD;
    pk.inv2R2 = 1 / (2 * pk.rad * pk.rad);
    pk.age = 0;
    pk.life = 16 + rnd() * 10;
    pk.color = POCKET_COLORS[colorIdx % POCKET_COLORS.length];
    pk.colorIdx = colorIdx;
    pk.env = 0;
    return pk;
  }
  function initPockets() {
    pockets = [];
    for (let i = 0; i < POCKET_COLORS.length; i++) {
      const pk = spawnPocket({}, i);
      pk.age = (i / POCKET_COLORS.length) * pk.life;
      pockets.push(pk);
    }
  }
  function updatePockets(dtSec) {
    for (const pk of pockets) {
      pk.age += dtSec;
      pk.x += pk.vx * dtSec;
      pk.y += pk.vy * dtSec;
      if (pk.age >= pk.life) spawnPocket(pk, pk.colorIdx);
      pk.env = Math.pow(Math.sin((pk.age / pk.life) * Math.PI), 0.85);
    }
  }

  // ---- Composition (régénérée au redimensionnement) -------------------------
  function layout() {
    const minD = Math.min(W, H);
    const nArc = Math.max(7, Math.min(13, Math.round((W * H) / (200000 * dpr * dpr) * o.density)));
    arcs = [];
    for (let i = 0; i < nArc; i++) {
      arcs.push({
        bx: 0.08 + rnd() * 0.84, by: 0.1 + rnd() * 0.8,
        ax: 0.04 + rnd() * 0.07, ay: 0.04 + rnd() * 0.07,
        fx: 0.018 + rnd() * 0.03, fy: 0.016 + rnd() * 0.03, ph: rnd() * 6.28,
        rad: (0.1 + Math.pow(rnd(), 1.4) * 0.42) * minD,
        a0: rnd() * 6.28, spin: (rnd() < 0.5 ? -1 : 1) * (0.02 + rnd() * 0.05),
        sweep: 0.9 + rnd() * 2.6,
        fe: 0.03 + rnd() * 0.04, pe: rnd() * 6.28,
        dashed: rnd() < 0.3, radial: rnd() < 0.4,
        ticks: 18 + ((rnd() * 20) | 0),
      });
    }
    curves = [];
    const nCur = 3;
    for (let i = 0; i < nCur; i++) {
      const y = (0.2 + (i / (nCur - 1)) * 0.6);
      const mk = (bx, by) => ({ bx, by, ax: 0.05 + rnd() * 0.07, ay: 0.07 + rnd() * 0.1, fx: 0.02 + rnd() * 0.03, fy: 0.02 + rnd() * 0.03, ph: rnd() * 6.28 });
      curves.push({
        p: [mk(0.04 + rnd() * 0.14, y + (rnd() - 0.5) * 0.2), mk(0.26 + rnd() * 0.16, y + (rnd() - 0.5) * 0.9), mk(0.56 + rnd() * 0.16, y + (rnd() - 0.5) * 0.9), mk(0.84 + rnd() * 0.12, y + (rnd() - 0.5) * 0.2)],
        fe: 0.025 + rnd() * 0.03, pe: rnd() * 6.28, fu: 0.07 + rnd() * 0.05, pu: rnd() * 6.28,
        construct: i !== 1,
      });
    }
    buildGrid();
  }

  // Grille de dessin pré-rendue (nette, alignée au pixel).
  function buildGrid() {
    grid = document.createElement('canvas');
    grid.width = W; grid.height = H;
    const g = grid.getContext('2d');
    const s = Math.round(48 * dpr);
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(214,217,228,0.055)';
    g.beginPath();
    for (let x = 0; x <= W; x += s) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); }
    for (let y = 0; y <= H; y += s) { g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); }
    g.stroke();
    g.strokeStyle = 'rgba(214,217,228,0.11)';
    g.beginPath();
    for (let x = 0, i = 0; x <= W; x += s, i++) { if (i % 4) continue; g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); }
    for (let y = 0, j = 0; y <= H; y += s, j++) { if (j % 4) continue; g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); }
    g.stroke();
    // repères en croix aux intersections majeures
    g.strokeStyle = 'rgba(214,217,228,0.30)';
    g.beginPath();
    const c = 5 * dpr;
    for (let x = 0, i = 0; x <= W; x += s, i++) {
      if (i % 4) continue;
      for (let y = 0, j = 0; y <= H; y += s, j++) {
        if (j % 4) continue;
        g.moveTo(x - c + 0.5, y + 0.5); g.lineTo(x + c + 0.5, y + 0.5);
        g.moveTo(x + 0.5, y - c + 0.5); g.lineTo(x + 0.5, y + c + 0.5);
      }
    }
    g.stroke();
    // règles sur les bords haut et gauche
    g.strokeStyle = 'rgba(214,217,228,0.24)';
    g.beginPath();
    const step = Math.round(12 * dpr);
    for (let x = 0, i = 0; x <= W; x += step, i++) { const l = (i % 5 ? 4 : 9) * dpr; g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, l); }
    for (let y = 0, j = 0; y <= H; y += step, j++) { const l = (j % 5 ? 4 : 9) * dpr; g.moveTo(0, y + 0.5); g.lineTo(l, y + 0.5); }
    g.stroke();
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(4, (r.width * dpr) | 0);
    const h = Math.max(4, (r.height * dpr) | 0);
    if (Math.abs(w - W) < 4 && Math.abs(h - H) < 4) return;
    W = canvas.width = w;
    H = canvas.height = h;
    initPockets();
    layout();
    if (reduced || !raf) draw(0);
  }

  function applyStyle() {
    canvas.style.filter = 'none';
    canvas.style.opacity = Math.min(1, 0.55 + o.opacity * 0.45).toFixed(2);
  }

  // ---- Éclipse (window.__eclipse) : influence douce ------------------------
  const ec = { active: false, x: 0, y: 0, r: 0, inf: 1, k: 0 };
  function syncEclipse(dtSec) {
    const src = window.__eclipse;
    let target = 0;
    if (src && src.active && src.r > 1) {
      const rect = canvas.getBoundingClientRect();
      ec.x = (src.x - rect.left) * (W / Math.max(1, rect.width));
      ec.y = (src.y - rect.top) * (H / Math.max(1, rect.height));
      ec.r = src.r * (W / Math.max(1, rect.width));
      ec.inf = Math.max(ec.r * 6, 420 * dpr);
      target = 1;
    }
    ec.k += (target - ec.k) * Math.min(1, dtSec * (target ? 1.6 : 2.4));
    if (ec.k < 0.004) ec.k = 0;
  }
  // Déforme un point : enroulement orbital + léger rappel vers la lune
  function warp(p) {
    if (!ec.k) return p;
    const dx = p.x - ec.x, dy = p.y - ec.y;
    const d = Math.hypot(dx, dy) || 1;
    const u = Math.max(0, 1 - d / ec.inf);
    if (u <= 0) return p;
    const ang = ec.k * u * u * 1.7;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pull = 1 - 0.2 * ec.k * u;
    p.x = ec.x + (dx * ca - dy * sa) * pull;
    p.y = ec.y + (dx * sa + dy * ca) * pull;
    return p;
  }
  function eclipseU(x, y) {
    if (!ec.k) return 0;
    return Math.max(0, 1 - Math.hypot(x - ec.x, y - ec.y) / ec.inf) * ec.k;
  }

  // Teinte d'un tracé selon les lueurs voisines et l'éclipse ; renvoie [rgb, boost]
  function tint(x, y) {
    let rgb = SILVER, boost = 0;
    for (const pk of pockets) {
      if (pk.env < 0.01) continue;
      const dx = x - pk.x, dy = y - pk.y;
      const w = Math.exp(-(dx * dx + dy * dy) * pk.inv2R2) * pk.env;
      if (w > 0.02) {
        rgb = mixRgb(rgb, pk.color, Math.min(0.9, w * 1.1));
        if (w > boost) boost = w;
      }
    }
    const u = eclipseU(x, y);
    if (u > 0.03) {
      const col = u < 0.45 ? mixRgb(AMBER, VIOLET, u / 0.45) : mixRgb(VIOLET, [236, 230, 255], (u - 0.45) / 0.55);
      rgb = mixRgb(rgb, col, Math.min(0.9, u * 1.2));
      if (u > boost) boost = u;
    }
    return [rgb, boost];
  }

  // ---- Dessin ----------------------------------------------------------------
  const PT = (x, y) => ({ x, y });

  function drawGlows() {
    ctx.globalCompositeOperation = 'lighter';
    for (const pk of pockets) {
      if (pk.env < 0.01) continue;
      const g = ctx.createRadialGradient(pk.x, pk.y, 0, pk.x, pk.y, pk.rad * 1.5);
      const a = 0.2 * pk.env;
      g.addColorStop(0, rgba(pk.color, a));
      g.addColorStop(0.5, rgba(pk.color, a * 0.32));
      g.addColorStop(1, rgba(pk.color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(pk.x - pk.rad * 1.5, pk.y - pk.rad * 1.5, pk.rad * 3, pk.rad * 3);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawArcs() {
    ctx.lineWidth = 1 * dpr;
    for (const a of arcs) {
      const env = 0.3 + 0.7 * Math.pow(Math.sin(t * a.fe + a.pe), 2);
      const c = warp(PT((a.bx + a.ax * Math.sin(t * a.fx + a.ph)) * W, (a.by + a.ay * Math.cos(t * a.fy + a.ph * 1.3)) * H));
      const start = a.a0 + t * a.spin + (ec.k ? ec.k * t * 0.12 * Math.sign(a.spin) : 0);
      const sweep = a.sweep * (0.8 + 0.2 * Math.sin(t * 0.07 + a.ph));
      const [rgb, boost] = tint(c.x, c.y);
      const alpha = 0.22 + 0.18 * env + boost * 0.4;
      ctx.strokeStyle = rgba(rgb, alpha);
      ctx.setLineDash(a.dashed ? [6 * dpr, 7 * dpr] : []);
      ctx.beginPath();
      ctx.arc(c.x, c.y, a.rad, start, start + sweep);
      ctx.stroke();
      ctx.setLineDash([]);
      // graduations le long de l'arc
      ctx.strokeStyle = rgba(rgb, alpha * 0.8);
      ctx.beginPath();
      for (let i = 0; i <= a.ticks; i++) {
        const ang = start + (sweep * i) / a.ticks;
        const len = (i % 4 === 0 ? 8 : 4) * dpr;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        ctx.moveTo(c.x + ca * a.rad, c.y + sa * a.rad);
        ctx.lineTo(c.x + ca * (a.rad - len), c.y + sa * (a.rad - len));
      }
      ctx.stroke();
      // centre du compas + extrémités
      const arm = 5 * dpr;
      ctx.strokeStyle = rgba(rgb, alpha * 0.9);
      ctx.beginPath();
      ctx.moveTo(c.x - arm, c.y); ctx.lineTo(c.x + arm, c.y);
      ctx.moveTo(c.x, c.y - arm); ctx.lineTo(c.x, c.y + arm);
      ctx.stroke();
      const ex = c.x + Math.cos(start + sweep) * a.rad, ey = c.y + Math.sin(start + sweep) * a.rad;
      const sx = c.x + Math.cos(start) * a.rad, sy = c.y + Math.sin(start) * a.rad;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.4 * dpr, 0, 6.2832);
      ctx.arc(sx, sy, 1.6 * dpr, 0, 6.2832);
      ctx.stroke();
      if (a.radial) {
        ctx.strokeStyle = rgba(rgb, alpha * 0.5);
        ctx.setLineDash([2 * dpr, 6 * dpr]);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y); ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  const lerp2 = (a, b, u) => PT(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u);

  function drawCurves() {
    ctx.lineWidth = 1 * dpr;
    const minD = Math.min(W, H);
    for (const cv of curves) {
      const env = 0.4 + 0.6 * Math.pow(Math.sin(t * cv.fe + cv.pe), 2);
      const P = cv.p.map((q) => warp(PT((q.bx + q.ax * Math.sin(t * q.fx + q.ph)) * W, (q.by + q.ay * Math.cos(t * q.fy + q.ph * 1.2)) * H)));
      const mid = lerp2(P[1], P[2], 0.5);
      const [rgb, boost] = tint(mid.x, mid.y);
      const alpha = 0.3 + 0.24 * env + boost * 0.35;

      // courbe
      ctx.strokeStyle = rgba(rgb, alpha * 1.25);
      ctx.beginPath();
      ctx.moveTo(P[0].x, P[0].y);
      ctx.bezierCurveTo(P[1].x, P[1].y, P[2].x, P[2].y, P[3].x, P[3].y);
      ctx.stroke();

      // poignées de tangente
      ctx.strokeStyle = rgba(rgb, alpha * 0.55);
      ctx.setLineDash([4 * dpr, 5 * dpr]);
      ctx.beginPath();
      ctx.moveTo(P[0].x, P[0].y); ctx.lineTo(P[1].x, P[1].y);
      ctx.moveTo(P[3].x, P[3].y); ctx.lineTo(P[2].x, P[2].y);
      ctx.stroke();
      ctx.setLineDash([]);

      // ancres (carrés) et points de contrôle (cercles + croix)
      ctx.strokeStyle = rgba(rgb, alpha * 1.1);
      const sq = 3.2 * dpr;
      ctx.beginPath();
      ctx.rect(P[0].x - sq, P[0].y - sq, sq * 2, sq * 2);
      ctx.rect(P[3].x - sq, P[3].y - sq, sq * 2, sq * 2);
      ctx.stroke();
      const arm = 7 * dpr;
      ctx.beginPath();
      for (const q of [P[1], P[2]]) {
        ctx.moveTo(q.x + 3 * dpr, q.y);
        ctx.arc(q.x, q.y, 3 * dpr, 0, 6.2832);
        ctx.moveTo(q.x - arm, q.y); ctx.lineTo(q.x - 4 * dpr, q.y);
        ctx.moveTo(q.x + 4 * dpr, q.y); ctx.lineTo(q.x + arm, q.y);
        ctx.moveTo(q.x, q.y - arm); ctx.lineTo(q.x, q.y - 4 * dpr);
        ctx.moveTo(q.x, q.y + 4 * dpr); ctx.lineTo(q.x, q.y + arm);
      }
      ctx.stroke();

      if (cv.construct) {
        // construction de De Casteljau au paramètre u
        const u = 0.5 + 0.42 * Math.sin(t * cv.fu + cv.pu);
        const q0 = lerp2(P[0], P[1], u), q1 = lerp2(P[1], P[2], u), q2 = lerp2(P[2], P[3], u);
        const r0 = lerp2(q0, q1, u), r1 = lerp2(q1, q2, u);
        const s = lerp2(r0, r1, u);
        ctx.strokeStyle = rgba(rgb, alpha * 0.45);
        ctx.beginPath();
        ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y);
        ctx.stroke();
        ctx.strokeStyle = rgba(rgb, alpha * 0.8);
        // tangente prolongée
        const tx = r1.x - r0.x, ty = r1.y - r0.y, tl = Math.hypot(tx, ty) || 1;
        const ext = Math.min(minD * 0.12, 120 * dpr);
        ctx.beginPath();
        ctx.moveTo(s.x - (tx / tl) * ext, s.y - (ty / tl) * ext);
        ctx.lineTo(s.x + (tx / tl) * ext, s.y + (ty / tl) * ext);
        ctx.stroke();
        ctx.beginPath();
        for (const q of [q0, q1, q2, r0, r1]) { ctx.moveTo(q.x + 1.8 * dpr, q.y); ctx.arc(q.x, q.y, 1.8 * dpr, 0, 6.2832); }
        ctx.stroke();
        // point courant, accent
        const acc = boost > 0.1 ? rgb : [216, 65, 34];
        ctx.fillStyle = rgba(acc, 0.85);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.6 * dpr, 0, 6.2832);
        ctx.fill();
        ctx.strokeStyle = rgba(acc, 0.5);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 7 * dpr, 0, 6.2832);
        ctx.stroke();
        ctx.fillStyle = rgba(rgb, alpha * 1.1);
        ctx.font = (9 * dpr) + 'px ' + MONO;
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('t = ' + u.toFixed(2), s.x + 11 * dpr, s.y - 9 * dpr);
      }
    }
  }

  // Réticule balayant la feuille, avec coordonnées
  function drawReticle() {
    const x = (0.5 + 0.42 * Math.sin(t * 0.021 + 1.1)) * W;
    const y = (0.5 + 0.38 * Math.sin(t * 0.017 + 0.3)) * H;
    const [rgb, boost] = tint(x, y);
    const a = 0.24 + boost * 0.3;
    ctx.lineWidth = 1 * dpr;
    ctx.strokeStyle = rgba(rgb, a * 0.55);
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, H);
    ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(W, Math.round(y) + 0.5);
    ctx.stroke();
    ctx.strokeStyle = rgba(rgb, a * 1.5);
    ctx.beginPath();
    ctx.arc(x, y, 6 * dpr, 0, 6.2832);
    ctx.moveTo(x - 11 * dpr, y); ctx.lineTo(x - 3 * dpr, y);
    ctx.moveTo(x + 3 * dpr, y); ctx.lineTo(x + 11 * dpr, y);
    ctx.moveTo(x, y - 11 * dpr); ctx.lineTo(x, y - 3 * dpr);
    ctx.moveTo(x, y + 3 * dpr); ctx.lineTo(x, y + 11 * dpr);
    ctx.stroke();
    ctx.fillStyle = rgba(rgb, a * 1.8);
    ctx.font = (9 * dpr) + 'px ' + MONO;
    const px = String(Math.round(x / dpr)).padStart(4, '0'), py = String(Math.round(y / dpr)).padStart(4, '0');
    ctx.fillText('X ' + px + '  Y ' + py, x + 12 * dpr, y + 20 * dpr);
  }

  // Anneaux de cotation autour de l'éclipse
  function drawEclipseRings() {
    if (!ec.k) return;
    ctx.lineWidth = 1 * dpr;
    for (let i = 0; i < 6; i++) {
      const rr = ec.r * (1.3 + i * 0.6) + Math.sin(t * 0.4 + i) * 2 * dpr;
      const col = i < 2 ? mixRgb([236, 230, 255], VIOLET, i / 2) : mixRgb(VIOLET, AMBER, (i - 2) / 3);
      const a = (0.28 - i * 0.04) * ec.k;
      if (a <= 0.01) continue;
      ctx.strokeStyle = rgba(col, a);
      ctx.setLineDash(i % 2 ? [3 * dpr, 7 * dpr] : []);
      ctx.lineDashOffset = -t * (6 + i * 3) * dpr * (i % 2 ? -1 : 1);
      ctx.beginPath();
      ctx.arc(ec.x, ec.y, rr, 0, 6.2832);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    // règle graduée sur le premier anneau
    const r0 = ec.r * 1.3;
    ctx.strokeStyle = rgba([236, 230, 255], 0.3 * ec.k);
    ctx.beginPath();
    const n = 72, rot = t * 0.05;
    for (let i = 0; i < n; i++) {
      const ang = rot + (i / n) * 6.2832, len = (i % 6 === 0 ? 9 : 4) * dpr;
      ctx.moveTo(ec.x + Math.cos(ang) * r0, ec.y + Math.sin(ang) * r0);
      ctx.lineTo(ec.x + Math.cos(ang) * (r0 + len), ec.y + Math.sin(ang) * (r0 + len));
    }
    ctx.stroke();
  }

  function draw(dtSec) {
    ctx.fillStyle = '#0A0A0C';
    ctx.fillRect(0, 0, W, H);
    drawGlows();
    if (grid) ctx.drawImage(grid, 0, 0);
    ctx.lineCap = 'butt';
    drawArcs();
    drawCurves();
    drawReticle();
    drawEclipseRings();
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!lastNow) lastNow = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    t += dt * o.speed;
    updatePockets(dt);
    syncEclipse(dt);
    draw(dt);
  }

  function start() {
    if (dead || reduced) return;
    cancelAnimationFrame(raf);
    lastNow = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; lastNow = 0; }
  const onVis = () => { document.hidden ? stop() : start(); };
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas);
  resize();
  applyStyle();
  if (reduced) { updatePockets(6); draw(0); }
  start();

  return {
    set(k, val) { o[k] = val; if (k === 'opacity') applyStyle(); },
    destroy() { dead = true; stop(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); },
  };
}
