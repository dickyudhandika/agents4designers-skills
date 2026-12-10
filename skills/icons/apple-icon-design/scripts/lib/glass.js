// ---------- glass.js: glass material, over/under weaving, studio backdrop, Icon Composer template ----------
// Needs core.js + shapes.js. Recipes and the reasons behind each number: references/glass-and-abstract-marks.md
// and references/icon-composer.md.

// Glass paint for one piece. s = { fill: [[pos,'#hex',alpha]...], edge: '#hex', e: [a0,a1,a2], bgBlur, top, topA, bot, botA }
// th = { shadow, shadowA, edgeW }. Fill and edge gradients run top-left -> bottom-right (light from the top left).
function glassPaint(node, s, th = {}) {
  const b = boxOf(node);
  node.fills = [linAbs(b, [300, 190], [730, 870], s.fill)];
  node.strokes = [linAbs(b, [240, 170], [790, 880], [[0, s.edge, s.e[0]], [0.5, s.edge, s.e[1]], [1, s.edge, s.e[2]]])];
  node.strokeWeight = th.edgeW || 4; node.strokeAlign = 'INSIDE';
  node.effects = [
    { type: 'BACKGROUND_BLUR', radius: s.bgBlur, visible: true },
    sh('DROP_SHADOW', th.shadow || '#000000', th.shadowA ?? 0.5, 0, 18, 34),
    sh('INNER_SHADOW', s.top, s.topA, 0, 8, 12),
    sh('INNER_SHADOW', s.bot, s.botA, 0, -8, 14),
  ];
}

// Split `base` where `other` crosses it inside `regionPrims` (e.g. crossWedges(...)) into
// [over, under]: `over` = base minus the crossing, `under` = just the crossing part.
// Put every `under` beneath every `over` and dim it (opacity ~0.45, no drop shadow): that is what makes a
// translucent weave read as over/under. Consumes `base`; `other` is left intact (a copy is used).
// Results are live BOOLEAN_OPERATION nodes — flatten() of a subtract can fail ("Failed to apply flatten").
function overUnder(parent, base, other, regionPrims, name) {
  const wd = shape(parent, 'Region', regionPrims); const ocl = dup(other, parent);
  const cut = figma.intersect([ocl, wd], parent); const cut2 = dup(cut, parent); const bcl = dup(base, parent);
  const over = figma.subtract([base, cut], parent); over.name = `${name} (over)`;
  const under = figma.intersect([bcl, cut2], parent); under.name = `${name} (under)`;
  return [over, under];
}

// Specular/reflection streak riding one edge of a strand, clipped to `piece`.
// side = +1 outer edge (away from C0), -1 inner edge. A CONSTANT side keeps the streak parallel to the tube;
// choosing the side from the light direction per point makes it swerve across the tube (an S-wobble).
// The fill gradient (stops, top-left -> bottom-right) does the lighting and fades it where it should not show.
function edgeStreak(parent, pts, piece, C0, W, side, stops, width = 12, blurR = 5, name = 'Specular') {
  const sp = pts.map((p, i) => { const a = pts[Math.max(0, i - 2)], c = pts[Math.min(pts.length - 1, i + 2)];
    let tx = c[0] - a[0], ty = c[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; let nx = -ty, ny = tx;
    if (nx * (p[0] - C0[0]) + ny * (p[1] - C0[1]) < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * W * 0.25 * side, p[1] + ny * W * 0.25 * side]; });
  const st = shape(parent, name, tubePrims(sp, width)); const sb = boxOf(st);
  st.fills = [linAbs(sb, [250, 180], [800, 860], stops)]; st.effects = [blur(blurR)];
  parent.insertChild(parent.children.indexOf(piece) + 1, st);
  return clipTo(parent, piece, [st], name);
}

// Studio backdrop behind glass. Blurred solid ellipses read as blobs (a flat bright plateau with an edge);
// full-frame radial gradients with long falloff read as light. lights: [{ name, c:[x,y], r, color, stops:[[pos,alpha]...] }]
// rings: [{ name, pts, dx, dy, w, color, a, blur }] — e.g. a contact shadow / caustic under a ring mark.
function studioBackdrop(parent, lights = [], rings = []) {
  const fb = { x: 0, y: 0, w: S, h: S };
  const out = lights.map(L => { const r = figma.createRectangle(); parent.appendChild(r); r.resize(S, S); r.name = `Backdrop · ${L.name}`;
    r.fills = [radAbs(fb, L.c, L.r, L.stops.map(([p, a]) => [p, L.color, a]))]; return r; });
  for (const R of rings) { const v = shape(parent, `Backdrop · ${R.name}`, tubePrims(R.pts.map(p => [p[0] + R.dx, p[1] + R.dy]), R.w));
    v.fills = [solid(R.color, R.a)]; v.effects = [blur(R.blur)]; out.push(v); }
  return out;
}
// A dark-studio preset that matched "realistic, not super contrast" feedback (inside-ring luminance ~#57 -> #29).
const DARK_STUDIO = {
  lights: [
    { name: 'Key light', c: [390, 370], r: 500, color: '#FFFFFF', stops: [[0, 0.3], [0.22, 0.19], [0.45, 0.085], [0.7, 0.022], [1, 0]] },
    { name: 'Fill light', c: [800, 840], r: 560, color: '#B8B8B8', stops: [[0, 0.07], [0.5, 0.02], [1, 0]] },
    { name: 'Spark halo', c: [512, 512], r: 250, color: '#FFFFFF', stops: [[0, 0.3], [0.28, 0.12], [0.6, 0.03], [1, 0]] },
    { name: 'Vignette', c: [470, 470], r: 760, color: '#000000', stops: [[0, 0], [0.55, 0], [0.8, 0.35], [1, 0.7]] },
  ],
  ring: (pts) => [
    { name: 'Contact shadow', pts, dx: 14, dy: 34, w: 150, color: '#000000', a: 0.55, blur: 38 },
    { name: 'Caustic', pts, dx: 22, dy: 40, w: 46, color: '#FFFFFF', a: 0.07, blur: 22 },
  ],
};

// ---- Apple App Icon Template (Icon Composer) ----
// The official Figma template: a 1024 frame with "BG (Do not export)", "1 – Layer" … "4 – Layer" (each exports
// as SVG, contents only), "Grid (Do not export)" and "App Icon Shape (Do not export)". Layer 1 is the back.
async function findIconTemplate(name = 'App Icon Template') {
  await figma.loadAllPagesAsync();
  for (const p of figma.root.children) { const t = p.findOne(n => n.type === 'FRAME' && n.name === name); if (t) return t; }
  return null;
}
function templateParts(T) {
  const by = pre => T.children.find(c => c.name.startsWith(pre));
  return { BG: by('BG'), layers: ['1 –', '2 –', '3 –', '4 –'].map(by), grid: by('Grid'), mask: by('App Icon Shape') };
}
// Copy a finished icon frame into a template, routing each top-level (or group-child) node by name.
// route(node) -> 'bg' | 0..3 | null (skip). The source is cloned, so the approved icon is untouched.
// BG gets the icon's own fills as a preview; the background itself is set in Icon Composer.
function bakeIntoTemplate(srcIcon, T, route) {
  const { BG, layers } = templateParts(T);
  for (const f of layers) for (const c of [...f.children]) c.remove();
  const wasLocked = BG.locked; BG.locked = false; for (const c of [...BG.children]) c.remove(); BG.fills = srcIcon.fills;
  const work = srcIcon.clone(); figma.currentPage.appendChild(work);
  const flatList = []; for (const c of work.children) { if (c.type === 'GROUP' && route(c) === undefined) flatList.push(...c.children); else flatList.push(c); }
  for (const n of [...flatList]) { const r = route(n); if (r === 'bg') moveTo(n, BG); else if (typeof r === 'number') moveTo(n, layers[r]); }
  work.remove(); BG.locked = wasLocked;
  return { BG, layers };
}
// Hide grid + shape overlay, export, restore — for a clean preview of a template.
async function exportTemplateClean(T, width = 1024) {
  const { grid, mask } = templateParts(T); const hide = [grid, mask].filter(Boolean); hide.forEach(h => h.visible = false);
  const bytes = await T.exportAsync({ format: 'PNG', constraint: { type: 'WIDTH', value: width } }); hide.forEach(h => h.visible = true);
  return figma.base64Encode(bytes);
}
