// C colour explorations — the woven ring rebuilt from a theme. Row 2 of the directions section.
const ROW2_Y = Y0 + S + 360;

async function buildWeave(sec, col, label, th) {
  const tag = `[C-${th.key}]`;
  const icon = a4dFrame(sec, col, label, tag, th.bg); icon.y = th.y ?? ROW2_Y;
  if (th.flat) { icon.effects = []; icon.fills = [solid(th.bg.top)]; }
  const C0 = [512, 512], R0 = 278, A0 = 44, N = 5, W = th.flat ? 72 : 70, STEPS = 360;
  const strandPts = sgn => { const pts = []; for (let i = 0; i <= STEPS; i++) { const t = i / STEPS * 2 * Math.PI; const r = R0 + sgn * A0 * Math.sin(N * t);
    pts.push([C0[0] + r * Math.cos(t - Math.PI / 2), C0[1] + r * Math.sin(t - Math.PI / 2)]); } return pts; };
  const look = (node, s) => {
    if (th.flat) {
      node.fills = [solid(s.flat)]; node.strokes = s.line ? [solid(s.line)] : []; if (s.line) { node.strokeWeight = s.lineW || 12; node.strokeAlign = 'INSIDE'; node.strokeJoin = 'ROUND'; } node.effects = []; return;
    }
    node.fills = [linAbs(boxOf(node), [512, 180], [512, 860], s.grad)];
    node.strokes = [solid(s.edge || '#FFFFFF', s.edgeA ?? 0.9)]; node.strokeWeight = 5; node.strokeAlign = 'INSIDE';
    node.effects = [sh('DROP_SHADOW', th.shadow, th.shadowA ?? 0.5, 0, 16, 30), sh('INNER_SHADOW', s.tint, 0.55, 0, -12, 18), sh('INNER_SHADOW', '#FFFFFF', s.topA ?? 0.8, 0, 8, 10)];
  };
  let A = shape(icon, 'Strand · Designer', tubePrims(strandPts(1), W));
  let B = shape(icon, 'Strand · Agent', tubePrims(strandPts(-1), W));
  const overs = [];
  if (th.flat) {
    // Geometric weave: at each crossing, subtract a widened slice of the over-strand from the under-strand.
    const G = 2 * A0 - W; // cut gap = natural gap between strands at their widest, so the outline width is even
    const wedges = even => { const ws = []; for (let k = even ? 0 : 1; k < 2 * N; k += 2) { const tk = k * Math.PI / N - Math.PI / 2, h = Math.PI / (2 * N), pts = [C0];
      for (let i = 0; i <= 12; i++) { const a = tk - h + 2 * h * i / 12; pts.push([C0[0] + 520 * Math.cos(a), C0[1] + 520 * Math.sin(a)]); } ws.push(['p', poly(pts)]); } return ws; };
    const cutter = (sgn, even) => { const thick = shape(icon, 'Gap', tubePrims(strandPts(sgn), W + 2 * G)); const wd = shape(icon, 'Wedges', wedges(even));
      const r = figma.flatten([figma.intersect([thick, wd], icon)], icon); r.name = 'Gap'; return r; };
    const cutB = [cutter(1, true)], cutA = [cutter(-1, false)];
    const cut = (base, cutters, name) => { const r = figma.flatten([figma.subtract([base, ...cutters], icon)], icon); r.name = name; return r; };
    A = cut(A, cutA, 'Strand · Designer'); B = cut(B, cutB, 'Strand · Agent');
    look(A, th.a); look(B, th.b);
  } else {
    look(A, th.a); look(B, th.b);
    for (let k = 0; k < 2 * N; k += 2) {
      const t = k * Math.PI / N - Math.PI / 2; const p = [C0[0] + R0 * Math.cos(t), C0[1] + R0 * Math.sin(t)];
      const m = vec(icon, 'Over Mask', ellD(p[0], p[1], 92, 92));
      m.fills = [radAbs(boxOf(m), p, 92, [[0, '#FFFFFF', 1], [0.6, '#FFFFFF', 1], [1, '#FFFFFF', 0]])]; m.isMask = true; m.maskType = 'ALPHA';
      const cl = A.clone(); icon.appendChild(cl); cl.x = A.x; cl.y = A.y;
      const g = figma.group([m, cl], icon); g.name = `Over ${k / 2 + 1}`;
      const mb = m.absoluteBoundingBox, at = icon.absoluteTransform; m.x += (at[0][2] + p[0] - 92) - mb.x; m.y += (at[1][2] + p[1] - 92) - mb.y;
      overs.push(g);
    }
  }
  const weave = figma.group([A, B, ...overs], icon); weave.name = 'Weave';
  const spark = vec(icon, 'Spark', fatStar(512, 512, 112)); spark.fills = [solid(th.spark)];
  spark.effects = th.flat ? [] : [sh('DROP_SHADOW', th.sparkGlow || th.spark, 0.7, 0, 0, 30), sh('DROP_SHADOW', th.shadow, 0.35, 0, 10, 20)];
  await a4dLabel(sec, icon, tag, label);
  return icon.id;
}

const C_THEMES = {
  black: { key: 'black',
    bg: { top: '#2A2E35', bottom: '#0D0F12', glows: [[860, 120, 600, '#948979', 0.22], [140, 960, 560, '#000000', 0.6]], rim: ['#948979', 0.75], rim2: ['#FFFFFF', 0.12] },
    a: { grad: [[0, '#FFFBF2'], [0.5, '#DFD0B8'], [1, '#B3A38A']], tint: '#7A6A52' },
    b: { grad: [[0, '#C2B8A8'], [0.55, '#948979'], [1, '#685F54']], tint: '#3A342C', edgeA: 0.55, topA: 0.45 },
    shadow: '#000000', shadowA: 0.65, spark: '#DFD0B8', sparkGlow: '#DFD0B8' },
  flat: { key: 'flat', flat: true,
    bg: { top: '#25343F', bottom: '#25343F', rim: ['#000000', 0] },
    a: { flat: '#EAEFEF' }, b: { flat: '#FF9B51' }, spark: '#BFC9D1' },
  fun: { key: 'fun',
    bg: { top: '#FF8DC0', bottom: '#F2589A', glows: [[860, 120, 600, '#FFD0E4', 0.6], [140, 960, 560, '#DB3F82', 0.6]], rim: ['#FFD3E6', 0.9], rim2: ['#FFFFFF', 0.35] },
    a: { grad: [[0, '#FFFBE6'], [0.5, '#FFDF82'], [1, '#F7B944']], tint: '#E08A1E' },
    b: { grad: [[0, '#EEF5FF'], [0.5, '#99C2FF'], [1, '#6C98F2']], tint: '#3F63D4' },
    shadow: '#A82763', shadowA: 0.45, spark: '#FFEFE3', sparkGlow: '#FFFFFF' },
};

const ROW3_Y = ROW2_Y + S + 360;
const BW_THEMES = {
  chrome: { key: 'bw-chrome', y: ROW3_Y,
    bg: { top: '#232323', bottom: '#000000', glows: [[860, 120, 600, '#FFFFFF', 0.10], [140, 960, 560, '#000000', 0.6]], rim: ['#8C8C8C', 0.8], rim2: ['#FFFFFF', 0.12] },
    a: { grad: [[0, '#FFFFFF'], [0.55, '#ECECEC'], [1, '#B4B4B4']], tint: '#6E6E6E' },
    b: { grad: [[0, '#9A9A9A'], [0.5, '#5A5A5A'], [1, '#2E2E2E']], tint: '#111111', edgeA: 0.5, topA: 0.4 },
    shadow: '#000000', shadowA: 0.7, spark: '#FFFFFF', sparkGlow: '#FFFFFF' },
  flat: { key: 'bw-flat', y: ROW3_Y, flat: true,
    bg: { top: '#111111', bottom: '#111111', rim: ['#000000', 0] },
    a: { flat: '#FFFFFF' }, b: { flat: '#7A7A7A' }, spark: '#FFFFFF' },
  line: { key: 'bw-line', y: ROW3_Y, flat: true,
    bg: { top: '#111111', bottom: '#111111', rim: ['#000000', 0] },
    a: { flat: '#FFFFFF' }, b: { flat: '#111111', line: '#FFFFFF', lineW: 12 }, spark: '#FFFFFF' },
  inverse: { key: 'bw-inverse', y: ROW3_Y,
    bg: { top: '#FFFFFF', bottom: '#E6E6E6', glows: [[860, 120, 600, '#FFFFFF', 0.9], [140, 960, 560, '#D4D4D4', 0.6]], rim: ['#FFFFFF', 1], rim2: ['#BDBDBD', 0.5] },
    a: { grad: [[0, '#5A5A5A'], [0.5, '#262626'], [1, '#0A0A0A']], tint: '#000000', edgeA: 0.35, topA: 0.35 },
    b: { grad: [[0, '#D6D6D6'], [0.5, '#A8A8A8'], [1, '#7C7C7C']], tint: '#4A4A4A', edge: '#FFFFFF', edgeA: 0.7, topA: 0.6 },
    shadow: '#000000', shadowA: 0.3, spark: '#111111', sparkGlow: '#FFFFFF' },
};
