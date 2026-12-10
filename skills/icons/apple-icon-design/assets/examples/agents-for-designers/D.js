// D — Quiet Ship: a folded paper plane pointing up (reads as an "A" / up-arrow), matte brand blue on warm off-white.
const sec = await a4dSection();
const tag = '[D]';
const icon = a4dFrame(sec, 3, 'D · Quiet Ship', tag, {
  top: '#FFFEFB', bottom: '#F1ECE1',
  glows: [[880, 110, 600, '#FFFFFF', 0.9], [120, 980, 560, '#E7DFCD', 0.7]],
  rim: ['#FFFFFF', 1],
});
icon.effects = [sh('INNER_SHADOW', '#FFFFFF', 1, 0, 0, 30), sh('INNER_SHADOW', '#C9BFA9', 0.55, 0, -4, 10), sh('INNER_SHADOW', '#FFFFFF', 1, 0, 4, 4)];
const Rt = rot([512, 520], 0);
const Tp = [512, 176], L = [222, 736], Rr = [802, 736], Cf = [512, 628], K = [548, 872], Tk = [512, 380];
const P = pts => poly(pts.map(Rt));
// Ground shadow (bg-tinted, not black).
const gs = vec(icon, 'Ground Shadow', ellD(520, 900, 210, 22)); gs.fills = [solid('#1A5EFF', 0.16)]; gs.effects = [blur(30)];
const keel = vec(icon, 'Keel', P([[490, 560], [580, 600], [534, 846]]));
const left = vec(icon, 'Wing Left', P([Tp, L, Cf]));
const right = vec(icon, 'Wing Right', P([Tp, Cf, Rr]));
const paint = (n, c0, c1, a, b, cr = 24) => { const bx = boxOf(n); n.fills = [linAbs(bx, a, b, [[0, c0], [1, c1]])]; n.cornerRadius = cr; };
paint(keel, '#0F3FB8', '#0A2D8A', Rt([520, 620]), Rt([534, 846]), 14);
paint(left, '#2E6CFF', '#1449D8', Rt([512, 176]), Rt([222, 736]));
paint(right, '#7FA8FF', '#3D76FF', Rt([512, 176]), Rt([802, 736]));
left.effects = [sh('INNER_SHADOW', '#FFFFFF', 0.25, 0, 6, 10)];
right.effects = [sh('INNER_SHADOW', '#FFFFFF', 0.45, 0, 6, 10), sh('DROP_SHADOW', '#0A2D8A', 0.25, -6, 4, 10)];
const plane = figma.group([keel, left, right], icon); plane.name = 'Plane';
plane.effects = [sh('DROP_SHADOW', '#1A5EFF', 0.22, 0, 26, 50)];
await a4dLabel(sec, icon, tag, 'D · Quiet Ship');
return icon.id;
