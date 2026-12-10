// Fill Apple's App Icon Template (Icon Composer) with the Dark Clear glass weave as flat layers.
// Apple guidance: foreground layers are flat vectors (no baked blur/shadow/specular — the system adds Liquid Glass),
// background is set in Icon Composer (BG frame is preview only), square canvas, keep art inside the grid.
const T = await figma.getNodeByIdAsync('231:3213');
const byPrefix = p => T.children.find(c => c.name.startsWith(p));
const BG = byPrefix('BG'), L1 = byPrefix('1 –'), L2 = byPrefix('2 –'), L3 = byPrefix('3 –'), L4 = byPrefix('4 –');
// Clear placeholder content
for (const L of [L1, L2, L3, L4]) for (const c of [...L.children]) c.remove();
L1.name = '1 – Weave Under'; L2.name = '2 – Designer Strand'; L3.name = '3 – Agent Strand'; L4.name = '4 – Spark';
// Background preview (set the same gradient in Icon Composer)
BG.fills = [linAbs({ x: 0, y: 0, w: S, h: S }, [512, 0], [512, S], [[0, '#1E1E1E'], [1, '#000000']])];

const C0 = [512, 512], R0 = 278, A0 = 44, N = 5, W = 76, STEPS = 360;
const strandPts = sgn => { const pts = []; for (let i = 0; i <= STEPS; i++) { const t = i / STEPS * 2 * Math.PI; const r = R0 + sgn * A0 * Math.sin(N * t);
  pts.push([C0[0] + r * Math.cos(t - Math.PI / 2), C0[1] + r * Math.sin(t - Math.PI / 2)]); } return pts; };
const wedges = even => { const ws = []; for (let k = even ? 0 : 1; k < 2 * N; k += 2) { const tk = k * Math.PI / N - Math.PI / 2, h = Math.PI / (2 * N), pts = [C0];
  for (let i = 0; i <= 12; i++) { const a = tk - h + 2 * h * i / 12; pts.push([C0[0] + 520 * Math.cos(a), C0[1] + 520 * Math.sin(a)]); } ws.push(['p', poly(pts)]); } return ws; };
const flat = (node, name) => { try { const v = figma.flatten([node], node.parent); v.name = name; return v; } catch (e) { node.name = name; return node; } };

// Build in layer 1 as a workspace, then move pieces to their layers.
const A = shape(L1, 'A', tubePrims(strandPts(1), W));
const B = shape(L1, 'B', tubePrims(strandPts(-1), W));
const split = (base, other, even, nm) => {
  const wd = shape(L1, 'Wedges', wedges(even)); const ocl = dup(other, L1);
  const cut = figma.intersect([ocl, wd], L1); const cut2 = dup(cut, L1); const bcl = dup(base, L1);
  const top = flat(figma.subtract([base, cut], L1), `${nm}`);
  const und = flat(figma.intersect([bcl, cut2], L1), `${nm} · under`);
  return [top, und];
};
const Bsrc = dup(B, L1);
const [Btop, Bund] = split(B, A, true, 'Agent Strand');
const [Atop, Aund] = split(A, Bsrc, false, 'Designer Strand'); Bsrc.remove();

const DESIGNER = '#F4F4F4', AGENT = '#8C8C8C';
Atop.fills = [solid(DESIGNER)]; Aund.fills = [solid(DESIGNER)];
Btop.fills = [solid(AGENT)]; Bund.fills = [solid(AGENT)];
for (const n of [Atop, Aund, Btop, Bund]) { n.strokes = []; n.effects = []; }
const move = (n, L) => { const x = n.x, y = n.y; L.appendChild(n); n.x = x; n.y = y; };
move(Atop, L2); move(Btop, L3);
const spark = vec(L4, 'Spark', `M 512 404 C 544.4 479.6 544.4 479.6 620 512 C 544.4 544.4 544.4 544.4 512 620 C 479.6 544.4 479.6 544.4 404 512 C 479.6 479.6 479.6 479.6 512 404 Z`);
spark.fills = [solid('#FFFFFF')];
return JSON.stringify({ L1: L1.children.map(c => c.name + ' ' + c.type), L2: L2.children.map(c => c.name + ' ' + c.type), L3: L3.children.map(c => c.name + ' ' + c.type), L4: L4.children.map(c => c.name) });
