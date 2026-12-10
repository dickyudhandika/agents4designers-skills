// Glass weave — translucent strands, glass-on-glass crossings, specular streaks. Row 4.
const ROW4_Y = ROW3_Y + S + 360;

async function buildGlassWeave(sec, col, label, th) {
  const tag = `[C-${th.key}]`;
  const icon = a4dFrame(sec, col, label, tag, th.bg); icon.y = ROW4_Y;
  // Backdrop lights: glass only reads when there is something behind it to blur and bend.
  const C0 = [512, 512], R0 = 278, A0 = 44, N = 5, W = th.W || 76, STEPS = 360;
  let back;
  if (th.lights) {
    // Realistic backdrop: full-frame radial lights with long falloff (no blurred blobs), plus a contact shadow
    // and a caustic pool cast by the glass ring, both offset away from the top-left light.
    const fb = { x: 0, y: 0, w: S, h: S };
    back = th.lights.map(L => { const r = figma.createRectangle(); icon.appendChild(r); r.resize(S, S); r.name = `Backdrop · ${L.name}`;
      r.fills = [radAbs(fb, L.c, L.r, L.stops.map(([p, a]) => [p, L.color, a]))]; return r; });
    const ring = (dx, dy, w) => { const pts = []; for (let i = 0; i <= 180; i++) { const t = i / 180 * 2 * Math.PI; pts.push([C0[0] + dx + R0 * Math.cos(t), C0[1] + dy + R0 * Math.sin(t)]); } return tubePrims(pts, w); };
    for (const R of th.ringLights || []) { const v = shape(icon, `Backdrop · ${R.name}`, ring(R.dx, R.dy, R.w)); v.fills = [solid(R.color, R.a)]; v.effects = [blur(R.blur)]; back.push(v); }
  } else back = th.backdrop.map(([x, y, rx, ry, c, a, bl], i) => { const b = vec(icon, `Backdrop ${i + 1}`, ellD(x, y, rx, ry)); b.fills = [solid(c, a)]; b.effects = [blur(bl)]; return b; });
  const strandPts = sgn => { const pts = []; for (let i = 0; i <= STEPS; i++) { const t = i / STEPS * 2 * Math.PI; const r = R0 + sgn * A0 * Math.sin(N * t);
    pts.push([C0[0] + r * Math.cos(t - Math.PI / 2), C0[1] + r * Math.sin(t - Math.PI / 2)]); } return pts; };
  const wedges = even => { const ws = []; for (let k = even ? 0 : 1; k < 2 * N; k += 2) { const tk = k * Math.PI / N - Math.PI / 2, h = Math.PI / (2 * N), pts = [C0];
    for (let i = 0; i <= 12; i++) { const a = tk - h + 2 * h * i / 12; pts.push([C0[0] + 520 * Math.cos(a), C0[1] + 520 * Math.sin(a)]); } ws.push(['p', poly(pts)]); } return ws; };
  const pA = strandPts(1), pB = strandPts(-1);
  const A = shape(icon, 'Strand · Designer', tubePrims(pA, W));
  const B = shape(icon, 'Strand · Agent', tubePrims(pB, W));
  const dupI = nd => dup(nd, icon);
  // Split BOTH strands at the crossings: over pieces stay full, under pieces sit beneath and are muted.
  const split = (base, other, even, nm) => {
    const wd = shape(icon, 'Wedges', wedges(even)); const ocl = dupI(other);
    const cut = figma.intersect([ocl, wd], icon); const cut2 = dupI(cut); const bcl = dupI(base);
    const top = figma.subtract([base, cut], icon); top.name = `${nm} (over)`;
    const und = figma.intersect([bcl, cut2], icon); und.name = `${nm} (under)`;
    return [top, und];
  };
  const Bsrc = dupI(B); // keep an intact copy of B for cutting A
  const [Btop, Bund] = split(B, A, true, 'Strand · Agent');
  const [Atop, Aund] = split(A, Bsrc, false, 'Strand · Designer'); Bsrc.remove();
  let n = back.length; [Aund, Bund, Atop, Btop].forEach((nd, k) => icon.insertChild(n + k, nd));
  const glass = (node, s) => {
    const b = boxOf(node);
    node.fills = [linAbs(b, [300, 190], [730, 870], s.fill)];
    node.strokes = [linAbs(b, [240, 170], [790, 880], [[0, s.edge, s.e[0]], [0.5, s.edge, s.e[1]], [1, s.edge, s.e[2]]])];
    node.strokeWeight = th.edgeW || 4; node.strokeAlign = 'INSIDE';
    node.effects = [
      { type: 'BACKGROUND_BLUR', radius: s.bgBlur, visible: true },
      sh('DROP_SHADOW', th.shadow, th.shadowA, 0, 18, 34),
      sh('INNER_SHADOW', s.top, s.topA, 0, 8, 12),
      sh('INNER_SHADOW', s.bot, s.botA, 0, -8, 14),
    ];
  };
  glass(Atop, th.a); glass(Aund, th.a); glass(Btop, th.b); glass(Bund, th.b);
  for (const u of [Aund, Bund]) { u.opacity = th.underA ?? 0.45; u.effects = u.effects.filter(e => e.type !== 'DROP_SHADOW'); }
  // Specular streaks: a thin line riding the light-facing side of each strand, fading away from the light.
  const L = [-0.55, -0.83];
  // Streak centre-line: a constant offset along the strand's outward normal (k=+1 outer edge, -1 inner edge).
  // A constant side keeps the line parallel to the tube; the top-left gradient on the fill does the lighting.
  const streakPts = (pts, k) => pts.map((p, i) => { const a = pts[Math.max(0, i - 2)], c = pts[Math.min(pts.length - 1, i + 2)];
    let tx = c[0] - a[0], ty = c[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; let nx = -ty, ny = tx;
    if (nx * (p[0] - C0[0]) + ny * (p[1] - C0[1]) < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * W * 0.25 * k, p[1] + ny * W * 0.25 * k]; });
  const streak = (pts, piece, name, k, stops, w, bl) => {
    const st = shape(icon, name, tubePrims(streakPts(pts, k), w)); const sb = boxOf(st);
    st.fills = [linAbs(sb, [250, 180], [800, 860], stops)]; st.effects = [blur(bl)];
    icon.insertChild(icon.children.indexOf(piece) + 1, st); return clipTo(icon, piece, [st], name);
  };
  const hi = th.spec, lo = th.spec2;
  for (const [pts, pieces, nm, k] of [[pA, [[Atop, 'over'], [Aund, 'under']], 'Designer', th.a.specK ?? 1], [pB, [[Btop, 'over'], [Bund, 'under']], 'Agent', th.b.specK ?? 0.85]]) {
    for (const [piece, pos] of pieces) {
      const g1 = streak(pts, piece, `Specular · ${nm} (${pos})`, 1, [[0, '#FFFFFF', hi * k], [0.45, '#FFFFFF', hi * k * 0.3], [0.8, '#FFFFFF', 0]], th.specW || 12, 5);
      const g2 = streak(pts, piece, `Reflection · ${nm} (${pos})`, -1, [[0, '#FFFFFF', 0], [0.6, '#FFFFFF', 0], [1, '#FFFFFF', lo * k]], 10, 6);
      if (pos === 'under') { g1.opacity = 0.35; g2.opacity = 0.35; }
    }
  }
  const weave = figma.group(icon.children.filter(c => !c.name.startsWith('Backdrop')), icon); weave.name = 'Weave';
  // Spark: a small solid gem so the eye has one crisp focal point among the glass.
  const spark = vec(icon, 'Spark', fatStar(512, 512, 108)); const kb = boxOf(spark);
  spark.fills = [linAbs(kb, [440, 410], [590, 620], th.spark)];
  spark.effects = [sh('DROP_SHADOW', th.sparkGlow, th.sparkGlowA, 0, 0, 34), sh('INNER_SHADOW', '#FFFFFF', th.sparkIn ?? 0.6, 0, 6, 8)];
  await a4dLabel(sec, icon, tag, label);
  return icon.id;
}

const GLASS_THEMES = {
  darkClear: { key: 'glass-dark-clear',
    bg: { top: '#1E1E1E', bottom: '#000000', glows: [[860, 120, 600, '#FFFFFF', 0.08]], rim: ['#8C8C8C', 0.8], rim2: ['#FFFFFF', 0.12] },
    lights: [
      { name: 'Key light', c: [390, 370], r: 500, color: '#FFFFFF', stops: [[0, 0.3], [0.22, 0.19], [0.45, 0.085], [0.7, 0.022], [1, 0]] },
      { name: 'Fill light', c: [800, 840], r: 560, color: '#B8B8B8', stops: [[0, 0.07], [0.5, 0.02], [1, 0]] },
      { name: 'Spark halo', c: [512, 512], r: 250, color: '#FFFFFF', stops: [[0, 0.3], [0.28, 0.12], [0.6, 0.03], [1, 0]] },
      { name: 'Vignette', c: [470, 470], r: 760, color: '#000000', stops: [[0, 0], [0.55, 0], [0.8, 0.35], [1, 0.7]] },
    ],
    ringLights: [
      { name: 'Contact shadow', dx: 14, dy: 34, w: 150, color: '#000000', a: 0.55, blur: 38 },
      { name: 'Caustic', dx: 22, dy: 40, w: 46, color: '#FFFFFF', a: 0.07, blur: 22 },
    ],
    a: { fill: [[0, '#FFFFFF', 0.6], [0.5, '#FFFFFF', 0.3], [1, '#FFFFFF', 0.2]], edge: '#FFFFFF', e: [1, 0.5, 0.75], bgBlur: 22, top: '#FFFFFF', topA: 0.7, bot: '#FFFFFF', botA: 0.25 },
    b: { fill: [[0, '#9A9A9A', 0.45], [0.5, '#4A4A4A', 0.42], [1, '#1E1E1E', 0.55]], edge: '#FFFFFF', e: [0.9, 0.3, 0.6], bgBlur: 24, top: '#FFFFFF', topA: 0.45, bot: '#FFFFFF', botA: 0.18 },
    shadow: '#000000', shadowA: 0.55, spec: 0.9, spec2: 0.35,
    spark: [[0, '#FFFFFF'], [1, '#D9D9D9']], sparkGlow: '#FFFFFF', sparkGlowA: 0.6 },
};

Object.assign(GLASS_THEMES, {
  darkFrost: { key: 'glass-dark-frost', underA: 0.4,
    bg: { top: '#1E1E1E', bottom: '#000000', glows: [[860, 120, 600, '#FFFFFF', 0.08]], rim: ['#8C8C8C', 0.8], rim2: ['#FFFFFF', 0.12] },
    backdrop: [[400, 380, 230, 170, '#FFFFFF', 0.38, 90], [690, 700, 170, 120, '#9A9A9A', 0.22, 80], [512, 512, 120, 120, '#FFFFFF', 0.12, 60]],
    a: { fill: [[0, '#FFFFFF', 0.85], [0.5, '#F0F0F0', 0.62], [1, '#D0D0D0', 0.5]], edge: '#FFFFFF', e: [1, 0.6, 0.8], bgBlur: 44, top: '#FFFFFF', topA: 0.8, bot: '#8A8A8A', botA: 0.35 },
    b: { fill: [[0, '#8A8A8A', 0.82], [0.5, '#4A4A4A', 0.8], [1, '#262626', 0.86]], edge: '#FFFFFF', e: [0.85, 0.3, 0.55], bgBlur: 44, top: '#FFFFFF', topA: 0.4, bot: '#FFFFFF', botA: 0.15 },
    shadow: '#000000', shadowA: 0.6, spec: 0.75, spec2: 0.3,
    spark: [[0, '#FFFFFF'], [1, '#D9D9D9']], sparkGlow: '#FFFFFF', sparkGlowA: 0.55 },
  lightClear: { key: 'glass-light-clear', underA: 0.5,
    bg: { top: '#FFFFFF', bottom: '#E4E4E4', glows: [[860, 120, 600, '#FFFFFF', 0.9], [140, 960, 560, '#D0D0D0', 0.6]], rim: ['#FFFFFF', 1], rim2: ['#BDBDBD', 0.5] },
    backdrop: [[420, 400, 220, 160, '#000000', 0.16, 90], [680, 690, 170, 120, '#000000', 0.12, 80]],
    a: { specK: 0.4, fill: [[0, '#3A3A3A', 0.72], [0.5, '#111111', 0.62], [1, '#000000', 0.78]], edge: '#FFFFFF', e: [0.85, 0.25, 0.5], bgBlur: 20, top: '#FFFFFF', topA: 0.45, bot: '#FFFFFF', botA: 0.15 },
    b: { fill: [[0, '#FFFFFF', 0.55], [0.5, '#E6E6E6', 0.35], [1, '#A0A0A0', 0.45]], edge: '#6E6E6E', e: [0.35, 0.15, 0.45], bgBlur: 20, top: '#FFFFFF', topA: 0.9, bot: '#000000', botA: 0.18 },
    shadow: '#000000', shadowA: 0.22, spec: 0.95, spec2: 0.5,
    spark: [[0, '#3A3A3A'], [1, '#000000']], sparkGlow: '#000000', sparkGlowA: 0.18, sparkIn: 0.2 },
  lightFrost: { key: 'glass-light-frost', underA: 0.42,
    bg: { top: '#FFFFFF', bottom: '#E4E4E4', glows: [[860, 120, 600, '#FFFFFF', 0.9], [140, 960, 560, '#D0D0D0', 0.6]], rim: ['#FFFFFF', 1], rim2: ['#BDBDBD', 0.5] },
    backdrop: [[420, 400, 220, 160, '#000000', 0.16, 90], [680, 690, 170, 120, '#000000', 0.12, 80]],
    a: { specK: 0.35, fill: [[0, '#4A4A4A', 0.9], [0.5, '#1A1A1A', 0.86], [1, '#050505', 0.92]], edge: '#FFFFFF', e: [0.8, 0.2, 0.45], bgBlur: 44, top: '#FFFFFF', topA: 0.4, bot: '#FFFFFF', botA: 0.12 },
    b: { fill: [[0, '#FFFFFF', 0.92], [0.5, '#F2F2F2', 0.78], [1, '#C4C4C4', 0.8]], edge: '#8A8A8A', e: [0.3, 0.15, 0.45], bgBlur: 44, top: '#FFFFFF', topA: 1, bot: '#000000', botA: 0.14 },
    shadow: '#000000', shadowA: 0.24, spec: 0.85, spec2: 0.4,
    spark: [[0, '#3A3A3A'], [1, '#000000']], sparkGlow: '#000000', sparkGlowA: 0.18, sparkIn: 0.2 },
});
