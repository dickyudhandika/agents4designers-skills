// A — The Handoff Loop: lowercase "a" as one frosted-glass tube on brand blue.
const sec = await a4dSection();
const tag = '[A]';
const icon = a4dFrame(sec, 0, 'A · Handoff Loop', tag, {
  top: '#23B5F5', bottom: '#1A5EFF',
  glows: [[880, 120, 620, '#8EE2FF', 0.55], [120, 980, 600, '#1446E0', 0.7]],
  rim: ['#B4F0FF', 0.9], rim2: ['#FFFFFF', 0.35],
});
const T = p => [p[0] - 62, p[1] + 2];
const bowl = 'M 676 410 C 650 348 590 318 508 318 C 398 318 318 408 318 518 C 318 630 398 714 500 714 C 590 714 654 662 676 590';
const stem = 'M 676 330 L 676 616 C 676 716 760 752 850 676';
const W = 104;
const g1 = tube(icon, 'Bowl', tfPath(bowl, T), W);
const g2 = tube(icon, 'Stem', tfPath(stem, T), W);
const a = figma.flatten([figma.union([g1, g2], icon)], icon); a.name = 'Letter a';
const b = boxOf(a);
a.fills = [linAbs(b, [b.x, b.y], [b.x + b.w * 0.35, b.y + b.h], [[0, '#F7FCFF'], [0.5, '#DDF0FF'], [1, '#BCDDFF']])];
a.effects = [
  sh('DROP_SHADOW', '#0A3BB8', 0.5, 0, 22, 44),
  sh('DROP_SHADOW', '#0E5FE0', 0.35, 0, 6, 10),
  sh('INNER_SHADOW', '#6FB4FF', 0.55, 0, -14, 22),
  sh('INNER_SHADOW', '#FFFFFF', 1, 0, 0, 4),
];
a.effects = a.effects.map(e => e.type === 'INNER_SHADOW' && e.radius === 4 ? { ...e, spread: 3 } : e);
// soft specular streak along the top of the bowl
a.strokes = [solid('#FFFFFF', 0.95)]; a.strokeWeight = 6; a.strokeAlign = 'INSIDE';
const sp = vec(icon, 'Specular', tfPath(ellD(470, 352, 110, 16, -8), T));
sp.fills = [solid('#FFFFFF', 0.85)]; sp.effects = [blur(10)];
const grp = figma.group([a, sp], icon); grp.name = 'Mark';
await a4dLabel(sec, icon, tag, 'A · Handoff Loop');
return icon.id;
