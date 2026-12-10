// ---------- core.js: geometry, gradients and vector helpers (Figma Plugin API) ----------
// All coordinates are icon-frame pixels on a 1024 canvas unless noted.
const S = 1024;
const f2 = v => v.toFixed(2);
const hex = (h, a = 1) => { h = h.replace('#', ''); return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255, a }; };
const solid = (c, opacity = 1) => ({ type: 'SOLID', color: (({ r, g, b }) => ({ r, g, b }))(hex(c)), opacity });
const inv = m => { const [[a, b, c], [d, e, f]] = m; const det = a * e - b * d; return [[e / det, -b / det, (b * f - c * e) / det], [-d / det, a / det, (c * d - a * f) / det]]; };
// stops: [[position, '#RRGGBB', alpha?], ...]
const mkStops = arr => arr.map(([p, c, a]) => ({ position: p, color: hex(c, a ?? 1) }));
const boxOf = n => ({ x: n.x, y: n.y, w: n.width, h: n.height });

// Radial gradient placed in ABSOLUTE (parent) coordinates: centre c=[x,y], radius r, on a node whose box is `box`.
// Figma gradients live in the node's unit box, so we invert the unit->node mapping.
const radAbs = (box, c, r, st) => {
  const cx = (c[0] - box.x) / box.w, cy = (c[1] - box.y) / box.h, RX = r / box.w, RY = r / box.h;
  return { type: 'GRADIENT_RADIAL', gradientStops: mkStops(st), gradientTransform: inv([[2 * RX, 0, cx - RX], [0, 2 * RY, cy - RY]]) };
};
// Linear gradient from absolute point p0 to p1. The perpendicular axis is scaled by the box
// aspect ratio (-dy*h/w, dx*w/h); without that, non-square nodes get skewed gradients.
const linAbs = (box, p0, p1, st) => {
  const n = p => [(p[0] - box.x) / box.w, (p[1] - box.y) / box.h];
  const a = n(p0), b = n(p1), dx = b[0] - a[0], dy = b[1] - a[1];
  const px = -dy * box.h / box.w, py = dx * box.w / box.h;
  return { type: 'GRADIENT_LINEAR', gradientStops: mkStops(st), gradientTransform: inv([[dx, px, a[0] - 0.5 * px], [dy, py, a[1] - 0.5 * py]]) };
};
// Recolour an existing gradient paint, keeping its transform.
const restop = (paint, stops) => ({ ...paint, gradientStops: mkStops(stops) });
const tint = (paint, c) => ({ ...paint, gradientStops: paint.gradientStops.map(s => ({ position: s.position, color: hex(c, s.color.a) })) });
// Effects
const sh = (type, c, a, x, y, r) => ({ type, color: hex(c, a), offset: { x, y }, radius: r, spread: 0, visible: true, blendMode: 'NORMAL', ...(type === 'DROP_SHADOW' ? { showShadowBehindNode: false } : {}) });
const blur = r => ({ type: 'LAYER_BLUR', radius: r, visible: true });

// Apply T (point transform [x,y]->[x,y]) to every coordinate pair of an absolute SVG path (M/L/C/Q/Z only).
const tfPath = (d, T) => { const t = d.match(/[A-Za-z]|-?[\d.]+(?:e-?\d+)?/g); const out = []; let nums = []; for (const k of t) { if (/[A-Za-z]/.test(k)) out.push(k); else { nums.push(+k); if (nums.length === 2) { const p = T(nums); out.push(f2(p[0]), f2(p[1])); nums = []; } } } return out.join(' '); };
const ID = p => p;

// Ellipse as a cubic path (rot in degrees) — kept as a path so T can scale/mirror it.
function ellD(cx, cy, rx, ry, rot = 0) {
  const k = 0.5523, r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const P = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  const pts = [[rx, 0], [rx, k * ry], [k * rx, ry], [0, ry], [-k * rx, ry], [-rx, k * ry], [-rx, 0], [-rx, -k * ry], [-k * rx, -ry], [0, -ry], [k * rx, -ry], [rx, -k * ry], [rx, 0]].map(([x, y]) => P(x, y));
  let d = `M ${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 1; i < 13; i += 3) d += ` C ${pts.slice(i, i + 3).map(p => f2(p[0]) + ' ' + f2(p[1])).join(' ')}`;
  return d + ' Z';
}
// Tapered capsule: circle r1 at (x1,y1), circle r2 at (x2,y2), joined by outer tangents. Returns path list.
function capD(x1, y1, r1, x2, y2, r2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d <= Math.abs(r1 - r2)) return [ellD(x1, y1, Math.max(r1, r2), Math.max(r1, r2))];
  const a = Math.atan2(dy, dx), b = Math.acos((r1 - r2) / d);
  const p = (x, y, r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)];
  const A = p(x1, y1, r1, a + b), B = p(x2, y2, r2, a + b), C = p(x2, y2, r2, a - b), D = p(x1, y1, r1, a - b);
  return [ellD(x1, y1, r1, r1), ellD(x2, y2, r2, r2), `M ${f2(A[0])} ${f2(A[1])} L ${f2(B[0])} ${f2(B[1])} L ${f2(C[0])} ${f2(C[1])} L ${f2(D[0])} ${f2(D[1])} Z`];
}
// Primitive: ['e', cx, cy, rx, ry, rot?] | ['c', x1, y1, r1, x2, y2, r2] | ['p', 'M ... Z']
const primD = q => q[0] === 'e' ? [ellD(...q.slice(1))] : q[0] === 'c' ? capD(...q.slice(1)) : [q[1]];

// Create a vector from an SVG path whose coordinates are parent-frame pixels (1024 viewBox).
function vec(parent, name, d) {
  const svg = figma.createNodeFromSvg(`<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#000"/></svg>`);
  const v = svg.children[0]; const x = v.x, y = v.y; parent.appendChild(v); v.x = x; v.y = y; v.name = name; svg.remove(); return v;
}
// Union several primitives into ONE flattened, editable vector (one silhouette = one gradient).
function shape(parent, name, prims, T = ID) {
  const nodes = prims.flatMap(primD).map(d => vec(parent, name, tfPath(d, T)));
  if (nodes.length === 1) return nodes[0];
  const u = figma.union(nodes, parent); const v = figma.flatten([u], parent); v.name = name; return v;
}
// Replace the geometry of an existing vector with a path given in `frame` coordinates, keeping its paints.
function setPath(node, frame, d) {
  const svg = figma.createNodeFromSvg(`<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#000"/></svg>`);
  const v = svg.children[0];
  node.vectorPaths = v.vectorPaths;
  const want = [frame.absoluteTransform[0][2] + v.x, frame.absoluteTransform[1][2] + v.y];
  node.x += want[0] - node.absoluteTransform[0][2]; node.y += want[1] - node.absoluteTransform[1][2];
  svg.remove();
}
// Clip `nodes` (siblings inside `container`) to a copy of `silhouette`, e.g. a mouth that runs
// off the snout. Re-aligns the mask afterwards because grouping can shift a clone.
function clipTo(container, silhouette, nodes, name = 'Clip') {
  const idx = container.children.indexOf(nodes[0]);
  const m = silhouette.clone(); container.insertChild(idx, m);
  m.name = name + ' Mask'; m.effects = []; m.fills = [solid('#FFFFFF')]; m.isMask = true;
  const g = figma.group([m, ...nodes], container, idx); g.name = name;
  const bb = silhouette.absoluteBoundingBox, mb = m.absoluteBoundingBox; m.x += bb.x - mb.x; m.y += bb.y - mb.y;
  return g;
}
async function nodeById(id) { const n = await figma.getNodeByIdAsync(id); if (!n) throw new Error('node ' + id + ' not found'); return n; }
// Figma URLs use 1560-2328; the API wants 1560:2328.
const nid = s => String(s).replace('-', ':');
