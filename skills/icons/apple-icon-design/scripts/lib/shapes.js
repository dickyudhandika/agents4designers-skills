// ---------- shapes.js: centre-line geometry for tubes, ribbons, rings and woven marks ----------
// Needs core.js. All coordinates are icon-frame pixels on the 1024 canvas.
//
// Why this exists: Figma's node.outlineStroke() returns geometry in the wrong coordinate space and drops
// round caps on open paths. Building the tube outline ourselves (offset both sides of a sampled centre-line,
// add round end caps, union) is reliable and stays editable. See references/glass-and-abstract-marks.md.

const poly = pts => 'M ' + pts.map(p => f2(p[0]) + ' ' + f2(p[1])).join(' L ') + ' Z';
// Point transform: rotate by deg around c (for use with tfPath or .map()).
const rot = (c, deg) => { const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a); return p => [c[0] + (p[0] - c[0]) * cs - (p[1] - c[1]) * sn, c[1] + (p[0] - c[0]) * sn + (p[1] - c[1]) * cs]; };

// Sample an absolute SVG centre-line (M/L/C/Z only) into points, `per` samples per segment.
function samplePath(d, per = 40) {
  const t = d.match(/[MLCZ]|-?[\d.]+/g); let i = 0, cur = null, start = null, cmd; const pts = []; const num = () => +t[i++];
  while (i < t.length) {
    if (/[MLCZ]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M') { cur = [num(), num()]; start = cur; pts.push(cur); cmd = 'L'; }
    else if (cmd === 'L') { const p = [num(), num()]; for (let k = 1; k <= per; k++) pts.push([cur[0] + (p[0] - cur[0]) * k / per, cur[1] + (p[1] - cur[1]) * k / per]); cur = p; }
    else if (cmd === 'C') { const a = [num(), num()], b = [num(), num()], p = [num(), num()];
      for (let k = 1; k <= per; k++) { const u = k / per, v = 1 - u; pts.push([v*v*v*cur[0] + 3*v*v*u*a[0] + 3*v*u*u*b[0] + u*u*u*p[0], v*v*v*cur[1] + 3*v*v*u*a[1] + 3*v*u*u*b[1] + u*u*u*p[1]]); } cur = p; }
    else if (cmd === 'Z') { pts.push(start); cur = start; }
  }
  return pts.filter((p, k) => k === 0 || Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) > 0.01);
}
// Primitives for a round-capped tube of width w along centre-line points — pass to shape().
// Works for closed loops too (start == end; the caps overlap invisibly). Keep the curve radius > w/2.
function tubePrims(pts, w) {
  const r = w / 2, n = pts.length, L = [], R = [];
  for (let k = 0; k < n; k++) {
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    L.push([pts[k][0] - dy * r, pts[k][1] + dx * r]); R.push([pts[k][0] + dy * r, pts[k][1] - dx * r]);
  }
  return [['p', poly([...L, ...R.reverse()])], ['e', pts[0][0], pts[0][1], r, r], ['e', pts[n - 1][0], pts[n - 1][1], r, r]];
}
// One editable vector: a round-capped tube along an SVG centre-line (e.g. a monoline letter).
function tube(parent, name, d, w) { return shape(parent, name, tubePrims(samplePath(d), w)); }

// Closed smooth curve through points (Catmull-Rom -> cubic Bezier), as an SVG path.
function closedCurve(pts) {
  const n = pts.length, q = p => f2(p[0]) + ' ' + f2(p[1]); let d = `M ${q(pts[0])}`;
  for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${q([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${q([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${q(p2)}`; }
  return d + ' Z';
}
// Four-point spark. q is the pinch: 0.12 is needle-thin (vanishes at 120 px), 0.3 survives small sizes.
const fatStar = (cx, cy, r, q = 0.3) => `M ${cx} ${cy - r} C ${cx + r * q} ${cy - r * q} ${cx + r * q} ${cy - r * q} ${cx + r} ${cy} C ${cx + r * q} ${cy + r * q} ${cx + r * q} ${cy + r * q} ${cx} ${cy + r} C ${cx - r * q} ${cy + r * q} ${cx - r * q} ${cy + r * q} ${cx - r} ${cy} C ${cx - r * q} ${cy - r * q} ${cx - r * q} ${cy - r * q} ${cx} ${cy - r} Z`;

// Woven ring strand: radius R0 + sgn*A0*sin(N*t). Two strands (sgn +1/-1) cross 2N times at t = k*PI/N.
// Max centre-line separation between the strands is 2*A0, so strand width W must stay below 2*A0.
function waveRing(C0, R0, A0, N, sgn, steps = 360) {
  const pts = []; for (let i = 0; i <= steps; i++) { const t = i / steps * 2 * Math.PI, r = R0 + sgn * A0 * Math.sin(N * t);
    pts.push([C0[0] + r * Math.cos(t - Math.PI / 2), C0[1] + r * Math.sin(t - Math.PI / 2)]); } return pts;
}
// Pie wedges around every other crossing of a waveRing pair (even=true -> crossings 0,2,4…). Wedge edges fall
// midway between crossings, where the strands are furthest apart, so cuts made with them never leave notches.
function crossWedges(C0, N, even, reach = 520) {
  const ws = []; for (let k = even ? 0 : 1; k < 2 * N; k += 2) { const tk = k * Math.PI / N - Math.PI / 2, h = Math.PI / (2 * N), pts = [C0];
    for (let i = 0; i <= 12; i++) { const a = tk - h + 2 * h * i / 12; pts.push([C0[0] + reach * Math.cos(a), C0[1] + reach * Math.sin(a)]); } ws.push(['p', poly(pts)]); }
  return ws;
}

// node.clone() can land in page coordinates instead of the parent's: always re-parent and restore x/y.
const dup = (node, parent = node.parent) => { const c = node.clone(); parent.appendChild(c); c.x = node.x; c.y = node.y; return c; };
// Move a node into another 1024 frame that shares the same origin (layer frames of Apple's template).
const moveTo = (node, frame) => { const x = node.x, y = node.y; frame.appendChild(node); node.x = x; node.y = y; return node; };
