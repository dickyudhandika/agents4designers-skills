// C — Two Readers: two glass strands woven into a ring (designer + agent), a spark at the centre.
const sec = await a4dSection();
const tag = '[C]';
const icon = a4dFrame(sec, 2, 'C · Two Readers', tag, {
  top: '#6B63FF', bottom: '#2412BE',
  glows: [[860, 120, 600, '#9AA8FF', 0.5], [140, 960, 560, '#1A0590', 0.6]],
  rim: ['#B9C2FF', 0.85], rim2: ['#FFFFFF', 0.3],
});
const C0 = [512, 512], R0 = 278, A0 = 44, N = 5, W = 70, STEPS = 360;
const strandPts = sgn => { const pts = []; for (let i = 0; i <= STEPS; i++) { const t = i / STEPS * 2 * Math.PI; const r = R0 + sgn * A0 * Math.sin(N * t);
  pts.push([C0[0] + r * Math.cos(t - Math.PI / 2), C0[1] + r * Math.sin(t - Math.PI / 2)]); } return pts; };
const look = (node, grad, tintC) => {
  const b = boxOf(node);
  node.fills = [linAbs(b, [512, 180], [512, 860], grad)];
  node.strokes = [solid('#FFFFFF', 0.9)]; node.strokeWeight = 5; node.strokeAlign = 'INSIDE';
  node.effects = [sh('DROP_SHADOW', '#14067A', 0.5, 0, 16, 30), sh('INNER_SHADOW', tintC, 0.55, 0, -12, 18), sh('INNER_SHADOW', '#FFFFFF', 0.8, 0, 8, 10)];
};
const A = shape(icon, 'Strand · Designer', tubePrims(strandPts(1), W));
look(A, [[0, '#FFFFFF'], [0.6, '#EEEAFF'], [1, '#CFC6FF']], '#8C7CFF');
const B = shape(icon, 'Strand · Agent', tubePrims(strandPts(-1), W));
look(B, [[0, '#E8FBFF'], [0.55, '#B8EEFF'], [1, '#86CFFF']], '#4A7BFF');
// Weave: at every other crossing, lay a feathered copy of the Designer strand over the Agent strand.
const overs = [];
for (let k = 0; k < 2 * N; k += 2) {
  const t = k * Math.PI / N - Math.PI / 2; const p = [C0[0] + R0 * Math.cos(t), C0[1] + R0 * Math.sin(t)];
  const m = vec(icon, 'Over Mask', ellD(p[0], p[1], 92, 92));
  m.fills = [radAbs(boxOf(m), p, 92, [[0, '#FFFFFF', 1], [0.6, '#FFFFFF', 1], [1, '#FFFFFF', 0]])]; m.isMask = true; m.maskType = 'ALPHA';
  const cl = A.clone(); icon.appendChild(cl); cl.x = A.x; cl.y = A.y;
  const g = figma.group([m, cl], icon); g.name = `Over ${k / 2 + 1}`;
  const mb = m.absoluteBoundingBox; // re-align in case grouping shifted the mask
  const want = icon.absoluteTransform; m.x += (want[0][2] + p[0] - 92) - mb.x; m.y += (want[1][2] + p[1] - 92) - mb.y;
  overs.push(g);
}
const weave = figma.group([A, B, ...overs], icon); weave.name = 'Weave';
// Agent spark in the centre.
const spark = vec(icon, 'Spark', fatStar(512, 512, 112)); spark.fills = [solid('#FFFFFF')];
spark.effects = [sh('DROP_SHADOW', '#FFFFFF', 0.7, 0, 0, 30), sh('DROP_SHADOW', '#14067A', 0.35, 0, 10, 20)];
await a4dLabel(sec, icon, tag, 'C · Two Readers');
return icon.id;
