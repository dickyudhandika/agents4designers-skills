// ---------- character.js: themes, icon frame, badge, parametric mascot builder ----------
// Needs core.js. A theme is a complete palette for one icon look; swap themes for colour variants.
const THEMES = {
  // Pink mascot on teal (colorhunt "bubblegum": #FC5185 #3FC1C9 #364F6B #F5F5F5)
  bubblegum: {
    bg: { base: ['#46C8D0', '#33B2BB'], glowTR: '#9BE6E9', glowBL: '#2AA3AE' },
    body: [[0, '#FFE6EE'], [0.1, '#FFC5D7'], [0.22, '#FF98B6'], [0.36, '#FD7299'], [0.5, '#FC5185'], [0.66, '#F2467F'], [0.82, '#DA3F84'], [1, '#B83C8B']],
    lightAt: [900, 80],                         // where the body gradient's highlight sits (pre-transform)
    shadow: '#16737C', far: '#6A1450',          // drop-shadow tint (bg-coloured), far-limb darkening
    light: ['#FFF1F5', '#FFA9C3'],              // frills / crests
    accent: ['#557BA0', '#26384E'],             // wings, feathers (contrasting hue)
    horn: ['#FFFFFF', '#FFD3E1'], hornShadow: '#7A1F5A',
    mark: '#B5317A', spot: '#FFB3CB', blush: '#FFB7CC',
    mouth: ['#4A6A8C', '#364F6B', '#1F2F42'], eye: ['#364F6B', '#1A2738'], ink: '#2A3E56',
    brow: '#C2357A', nostril: '#B83C7A',
    leaf: [[0, '#BFEFDF'], [0.55, '#E4F9F1'], [1, '#FFFFFF']], leafVein: '#9BDDE0', ground: '#1D8F99',
    badge: { pill: '#FFFFFF', text: [[0, '#FC5185'], [0.55, '#B83C8B'], [1, '#364F6B']] },
    label: '#6B6880',
  },
  // Sunny orange -> sky blue body on cream (palette #FF933E #FFCB56 #FFE9A9 #73A5CA)
  shore: {
    bg: { base: ['#FFF4DE', '#E6EEF5'], glowTR: '#FFE3A8', glowBL: '#CFE1EF' },
    body: [[0, '#FFF7DE'], [0.08, '#FFE9A9'], [0.18, '#FFDA7A'], [0.28, '#FFCB56'], [0.39, '#FFAE48'], [0.49, '#FF933E'], [0.57, '#FF9068'], [0.65, '#F7928F'], [0.73, '#D99BC0'], [0.81, '#A9A6DE'], [0.9, '#86A8D8'], [1, '#6CA3CF']],
    lightAt: [900, 80],
    shadow: '#C8742E', far: '#6B3A1A',
    light: ['#FFFBEA', '#FFD98A'],
    accent: ['#8DB6DA', '#4F7FAE'],
    horn: ['#FFFFFF', '#FFE9C4'], hornShadow: '#9A5A22',
    mark: '#E0702A', spot: '#FFF0C2', blush: '#FFA07E',
    mouth: ['#F07A35', '#C2531A', '#7A300C'], eye: ['#1E3A55', '#0B1826'], ink: '#1E3A55',
    brow: '#E07A35', nostril: '#C2531A',
    leaf: [[0, '#BFEFDF'], [0.55, '#E4F9F1'], [1, '#FFFFFF']], leafVein: '#8FCFB8', ground: '#C9A877',
    badge: { pill: '#FFFFFF', text: [[0, '#FFC23F'], [0.46, '#FF933E'], [0.72, '#DE94BA'], [1, '#5F9BD0']] },
    label: '#6B6880',
  },
};

// Lit squircle rim, measured from real app-icon references: a ~24-30 px light band fading inward
// (e.g. #82E3FF -> #19B1F0 on blue, #939393 -> #121212 on black) plus a faint 3 px top highlight.
// Light backgrounds (cream/white) get a white glow + a soft darker bottom bevel instead — a white rim
// is invisible on white. bg: a theme.bg ({ base:[a,b], glowTR } or { top, bottom }); optional bg.rim colour.
const lum = h => { const c = hex(h); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
const mixHex = (h1, h2, t) => { const a = hex(h1), b = hex(h2), m = k => Math.round((a[k] + (b[k] - a[k]) * t) * 255).toString(16).padStart(2, '0'); return '#' + m('r') + m('g') + m('b'); };
function rimEffects(bg, o = {}) {
  const base = bg.base ? bg.base[0] : bg.top;
  if (lum(base) > 0.8) return [sh('INNER_SHADOW', '#FFFFFF', 1, 0, 0, 30), sh('INNER_SHADOW', mixHex(base, '#000000', 0.22), 0.55, 0, -4, 10), sh('INNER_SHADOW', '#FFFFFF', 1, 0, 4, 4)];
  const dark = lum(base) < 0.15; // near-black needs a brighter band to reach the measured #939393 edge
  const c = o.color || bg.rim || mixHex(bg.glowTR || base, '#FFFFFF', dark ? 0.7 : 0.45);
  return [sh('INNER_SHADOW', c, o.a ?? (dark ? 1 : 0.85), 0, 0, 30), sh('INNER_SHADOW', '#FFFFFF', dark ? 0.12 : 0.3, 0, 3, 4)];
}

// A 1024 icon frame with Apple's continuous-corner look (radius 22.37% + 60% smoothing),
// a diagonal base gradient, two soft corner glows and the lit rim (opts.rim: false to turn it off,
// or { color, a } to override). opts.square=true for an App Store master (no rim: the system masks it).
function iconFrame(parent, name, theme, x = 0, y = 0, opts = {}) {
  const f = figma.createFrame(); parent.appendChild(f); f.name = name; f.resize(S, S); f.x = x; f.y = y;
  f.cornerRadius = opts.square ? 0 : 229; f.cornerSmoothing = 0.6; f.clipsContent = true;
  const b = { x: 0, y: 0, w: S, h: S }, g = theme.bg;
  f.fills = [
    linAbs(b, [0, 0], [S, S], [[0, g.base[0]], [1, g.base[1]]]),
    radAbs(b, [900, 110], 640, [[0, g.glowTR, 0.95], [1, g.glowTR, 0]]),
    radAbs(b, [100, 960], 640, [[0, g.glowBL, 0.85], [1, g.glowBL, 0]]),
  ];
  if (opts.rim !== false && !opts.square) f.effects = rimEffects(g, opts.rim || {});
  return f;
}

// Pill badge ("BETA", "DEV", "PRO") centred near the bottom of the icon.
async function addBadge(icon, text, theme, opts = {}) {
  const font = opts.font || { family: 'Inter', style: 'Bold' }; await figma.loadFontAsync(font);
  const t = figma.createText(); icon.appendChild(t); t.fontName = font; t.fontSize = opts.size || 86; t.characters = text;
  t.letterSpacing = { unit: 'PERCENT', value: 4 }; t.name = text;
  const padX = 64, padY = 22, w = t.width + padX * 2, h = t.height + padY * 2;
  const px = (S - w) / 2, py = opts.y ?? 836;
  const pill = figma.createRectangle(); icon.appendChild(pill); pill.name = 'Badge Pill'; pill.resize(w, h); pill.x = px; pill.y = py; pill.cornerRadius = h / 2;
  pill.fills = [solid(theme.badge.pill, 0.94)]; pill.effects = [sh('DROP_SHADOW', theme.shadow, 0.28, 0, 10, 24)];
  t.x = px + padX; t.y = py + padY; icon.appendChild(t);
  t.fills = [linAbs(boxOf(t), [t.x, t.y], [t.x + t.width, t.y], theme.badge.text)];
  const g = figma.group([pill, t], icon); g.name = 'Badge'; return g;
}

// Fill + effects for one layer kind. T maps spec coords to icon coords, k is its scale.
function paintKind(node, kind, T, k, th) {
  const b = boxOf(node);
  const down = st => linAbs(b, [b.x, b.y], [b.x, b.y + b.h], st);
  if (kind === 'body' || kind === 'far') {
    node.fills = [radAbs(b, T(th.lightAt), 1100 * k, th.body), ...(kind === 'far' ? [solid(th.far, 0.2)] : [])];
    node.effects = [sh('DROP_SHADOW', th.shadow, 0.3, 0, 12, 28), sh('INNER_SHADOW', '#FFFFFF', 0.18, 0, 5, 8)];
  } else if (kind === 'light') {
    node.fills = [down([[0, th.light[0]], [1, th.light[1]]])];
    node.effects = [sh('DROP_SHADOW', th.shadow, 0.25, 0, 8, 18), sh('INNER_SHADOW', '#FFFFFF', 0.5, 0, 4, 6)];
  } else if (kind === 'accent' || kind === 'navy') {
    node.fills = [down([[0, th.accent[0]], [1, th.accent[1]]])];
    node.effects = [sh('DROP_SHADOW', th.shadow, 0.3, 0, 8, 16), sh('INNER_SHADOW', '#FFFFFF', 0.25, 0, 4, 5)];
  } else if (kind === 'horn') {
    node.fills = [down([[0, th.horn[0]], [1, th.horn[1]]])];
    node.effects = [sh('DROP_SHADOW', th.hornShadow, 0.2, 0, 4, 8)];
  } else if (kind === 'mark') {
    node.fills = [solid(th.mark, 0.45)]; node.effects = [];
  }
}

// Smile crescent from s to e with thickness th. It deliberately overshoots past e by 110px so that,
// once clipped to the head silhouette, the mouth runs out through the edge ("follows the body").
function mouthD(s, e, th) {
  const d = [e[0] - s[0], e[1] - s[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = [u[1], -u[0]];
  const P = (t, off) => [s[0] + d[0] * t + n[0] * off, s[1] + d[1] * t + n[1] * off];
  const o = (a, off) => [e[0] + u[0] * a + n[0] * off, e[1] + u[1] * a + n[1] * off];
  const pts = [s, P(0.35, -th * 0.45), P(0.7, -th * 0.35), e, o(110, th * 0.4), o(110, -th * 1.9), o(0, -th * 1.15), P(0.7, -th * 1.55), P(0.35, -th * 1.25), s];
  const q = p => f2(p[0]) + ' ' + f2(p[1]);
  return `M ${q(pts[0])} C ${q(pts[1])} ${q(pts[2])} ${q(pts[3])} L ${q(pts[4])} L ${q(pts[5])} L ${q(pts[6])} C ${q(pts[7])} ${q(pts[8])} ${q(pts[9])} Z`;
}
// Triangular teeth hanging from the upper lip at fractions ts along s->e (kept inside the mouth clip).
function teethD(s, e, th, ts) {
  const d = [e[0] - s[0], e[1] - s[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = [u[1], -u[0]];
  return ts.map(t => { const b = [s[0] + d[0] * t - n[0] * th * 0.32, s[1] + d[1] * t - n[1] * th * 0.32]; const w = th * 0.55, h = th * 0.75;
    return `M ${f2(b[0] - u[0] * w)} ${f2(b[1] - u[1] * w)} L ${f2(b[0] + u[0] * w)} ${f2(b[1] + u[1] * w)} L ${f2(b[0] - n[0] * h)} ${f2(b[1] - n[1] * h)} Z`; });
}
const starD = (cx, cy, r) => `M ${cx} ${cy - r} C ${cx + r * 0.12} ${cy - r * 0.12} ${cx + r * 0.12} ${cy - r * 0.12} ${cx + r} ${cy} C ${cx + r * 0.12} ${cy + r * 0.12} ${cx + r * 0.12} ${cy + r * 0.12} ${cx} ${cy + r} C ${cx - r * 0.12} ${cy + r * 0.12} ${cx - r * 0.12} ${cy + r * 0.12} ${cx - r} ${cy} C ${cx - r * 0.12} ${cy - r * 0.12} ${cx - r * 0.12} ${cy - r * 0.12} ${cx} ${cy - r} Z`;
const leafD = (x, y) => `M ${x - 6} ${y} C ${x + 40} ${y - 70} ${x + 110} ${y - 104} ${x + 190} ${y - 96} C ${x + 170} ${y - 20} ${x + 90} ${y + 26} ${x - 6} ${y} Z`;
const veinD = (x, y) => `M ${x + 4} ${y - 4} C ${x + 60} ${y - 40} ${x + 110} ${y - 70} ${x + 170} ${y - 88}`;

// Build a mascot from a spec (see references/character-families.md for the format).
// o: { T, k, theme, mirror, happy, prop: 'leaf'|'sparkle'|null, ground }
function buildCharacter(icon, spec, o) {
  const { T, k } = o; const th = o.theme || THEMES.bubblegum; const M = o.mirror ? -1 : 1;
  const parts = [], marks = []; let face = null, bodyNode = null;
  if (o.ground) { const g = vec(icon, 'Ground Shadow', tfPath(ellD(spec.groundX ?? 470, 852, 300, 26), T)); g.fills = [solid(th.ground, 0.45)]; g.effects = [blur(18)]; parts.push(g); }
  for (const L of spec.layers) {
    if (L.spots) { for (const [x, y, r] of L.spots) { const sp = vec(icon, 'Spot', tfPath(ellD(x, y, r, r * 0.9), T)); sp.fills = [solid(th.spot, 0.55)]; sp.effects = [sh('INNER_SHADOW', '#FFFFFF', 0.35, 0, 3, 4)]; parts.push(sp); } continue; }
    const node = shape(icon, L.n, L.p, T); paintKind(node, L.f, T, k, th); parts.push(node);
    if (L.f === 'mark') { marks.push(node); continue; }
    if (L.face) face = node; if (L.n === 'Body') bodyNode = node;
  }
  face = face || bodyNode || parts.find(p => p.type === 'VECTOR');
  const F = spec.face;
  if (F.gloss) { const gl = vec(icon, 'Gloss', tfPath(ellD(F.gloss[0], F.gloss[1], F.gloss[2], F.gloss[3], F.gloss[4] ?? -12), T));
    gl.fills = [radAbs(boxOf(gl), T([F.gloss[0], F.gloss[1]]), Math.max(F.gloss[2], F.gloss[3]) * k, [[0, '#FFFFFF', 0.5], [1, '#FFFFFF', 0]])]; gl.effects = [blur(6)]; parts.push(gl); }
  if (F.cheek) { const r = F.cheek[2] ?? 36; const bl = vec(icon, 'Blush', tfPath(ellD(F.cheek[0], F.cheek[1], r, r * 0.52), T)); bl.fills = [solid(th.blush, 0.75)]; bl.effects = [blur(8)]; parts.push(bl); }
  let mouth = null, teeth = [];
  if (F.mouth) {
    const [ms, me, mth] = F.mouth;
    mouth = vec(icon, 'Mouth', tfPath(mouthD(ms, me, mth), T)); const mb = boxOf(mouth);
    mouth.fills = [linAbs(mb, [mb.x + (M > 0 ? 0 : mb.w), mb.y + mb.h / 2], [mb.x + (M > 0 ? mb.w : 0), mb.y + mb.h / 2], [[0, th.mouth[0]], [0.45, th.mouth[1]], [1, th.mouth[2]]])];
    teeth = (F.teeth || []).map(t => teethD(ms, me, mth, [t])[0]).map(d => { const t = vec(icon, 'Tooth', tfPath(d, T)); t.fills = [solid('#FFFFFF')]; return t; });
    parts.push(mouth, ...teeth);
  }
  const [ex, ey, es] = F.eye;
  if (o.happy) { const e = vec(icon, 'Eye (happy)', tfPath(`M ${ex - es * 0.42} ${ey + es * 0.1} Q ${ex} ${ey - es * 0.42} ${ex + es * 0.42} ${ey + es * 0.1}`, T)); e.fills = []; e.strokes = [solid(th.ink)]; e.strokeWeight = es * 0.22 * k; e.strokeCap = 'ROUND'; parts.push(e); }
  else {
    const e = vec(icon, 'Eye', tfPath(ellD(ex, ey, es * 0.39, es * 0.5, 6), T)); e.fills = [linAbs(boxOf(e), [e.x, e.y], [e.x, e.y + e.height], [[0, th.eye[0]], [1, th.eye[1]]])]; parts.push(e);
    const h = vec(icon, 'Eye Highlight', tfPath(ellD(ex + es * 0.1, ey - es * 0.2, es * 0.14, es * 0.14), T)); h.fills = [solid('#FFFFFF')]; parts.push(h);
  }
  if (F.brow) { const b = vec(icon, 'Brow', tfPath(F.brow, T)); b.fills = []; b.strokes = [solid(th.brow, 0.8)]; b.strokeWeight = 10 * k; b.strokeCap = 'ROUND'; parts.push(b); }
  if (F.nostril) { const no = vec(icon, 'Nostril', tfPath(ellD(F.nostril[0], F.nostril[1], 9, 5.5, -20), T)); no.fills = [solid(th.nostril, 0.7)]; parts.push(no); }
  if (o.prop === 'leaf' && F.mouth) {
    const [, me, mth] = F.mouth; const lx = me[0] - 10, ly = me[1] - mth * 0.6;
    const lf = vec(icon, 'Leaf', tfPath(leafD(lx, ly), T)); const lb = boxOf(lf);
    lf.fills = [linAbs(lb, [lb.x, lb.y + lb.h], [lb.x + lb.w, lb.y], th.leaf)]; lf.effects = [sh('DROP_SHADOW', th.shadow, 0.3, 0, 8, 14)];
    const vn = vec(icon, 'Leaf Vein', tfPath(veinD(lx, ly), T)); vn.fills = []; vn.strokes = [solid(th.leafVein)]; vn.strokeWeight = 6 * k; vn.strokeCap = 'ROUND';
    parts.push(lf, vn);
  }
  if (o.prop === 'sparkle') {
    const [hx, hy] = spec.head;
    for (const [dx, dy, r] of [[150, -230, 46], [270, -110, 28], [-60, -270, 24]]) { const st = vec(icon, 'Sparkle', tfPath(starD(hx + dx, hy + dy, r), T)); st.fills = [solid('#FFFFFF')]; st.effects = [sh('DROP_SHADOW', '#FFFFFF', 0.6, 0, 0, 12)]; parts.push(st); }
  }
  const g = figma.group(parts, icon); g.name = spec.name;
  if (mouth) clipTo(g, face, [mouth, ...teeth], 'Mouth Clip');        // mouth exits through the head edge
  if (marks.length && bodyNode) clipTo(g, bodyNode, marks, 'Markings'); // stripes stay inside the body
  return g;
}
