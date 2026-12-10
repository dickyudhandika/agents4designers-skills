// B — Prompt, not Terminal: pearl speech bubble + brand-blue cursor, warm near-black.
const sec = await a4dSection();
const tag = '[B]';
const icon = a4dFrame(sec, 1, 'B · Prompt, not Terminal', tag, {
  top: '#1A1815', bottom: '#0D0C0A',
  glows: [[520, 300, 560, '#3A352C', 0.55]],
  rim: ['#A39C8E', 0.85], rim2: ['#FFFFFF', 0.12],
});
// Bubble: circle + pointed tail at lower-left (concave sides), one silhouette.
const C = [488, 456], R = 296;
const tailD = 'M 268 630 C 262 712 232 768 182 808 C 262 812 346 792 410 738 Z';
const bubble = shape(icon, 'Bubble', [['e', C[0], C[1], R, R], ['p', tailD]]);
const bb = boxOf(bubble);
bubble.fills = [
  radAbs(bb, [548, 262], 560, [[0, '#FFFFFF'], [0.16, '#EFEDE8'], [0.42, '#ACA9A3'], [0.72, '#6C6A66'], [1, '#4A4845']]),
  { ...linAbs(bb, [200, 180], [800, 780], [[0, '#FFD6EC', 0.55], [0.5, '#CFE8FF', 0.5], [1, '#FFF1CC', 0.45]]), blendMode: 'SOFT_LIGHT' },
];
bubble.effects = [
  sh('DROP_SHADOW', '#000000', 0.6, 0, 28, 56),
  sh('INNER_SHADOW', '#FFFFFF', 0.6, 0, -18, 30),
  sh('INNER_SHADOW', '#FFFFFF', 0.5, 0, 0, 3),
];
// Speculars: soft top gloss + two edge glints (like the reference bubble).
const gloss = vec(icon, 'Gloss', ellD(512, 236, 170, 58, -6)); gloss.fills = [solid('#FFFFFF', 0.55)]; gloss.effects = [blur(26)];
const g1 = vec(icon, 'Glint L', ellD(228, 430, 16, 54, 12)); g1.fills = [solid('#FFFFFF', 0.85)]; g1.effects = [blur(9)];
const g2 = vec(icon, 'Glint R', ellD(752, 388, 14, 46, -16)); g2.fills = [solid('#FFFFFF', 0.8)]; g2.effects = [blur(9)];
const hl = clipTo(icon, bubble, [gloss, g1, g2], 'Highlights');
const bubbleG = figma.group([bubble, hl], icon); bubbleG.name = 'Bubble';
// Cursor: classic arrow, tip at (586,520), scaled.
const k = 1.02, tip = [600, 500];
const cur = [[0, 0], [0, 268], [64, 208], [106, 300], [152, 280], [110, 190], [196, 190]].map(([x, y]) => [tip[0] + x * k, tip[1] + y * k]);
const cursor = vec(icon, 'Cursor', poly(cur)); cursor.cornerRadius = 10;
const cb = boxOf(cursor);
cursor.fills = [linAbs(cb, [cb.x + cb.w, cb.y], [cb.x, cb.y + cb.h], [[0, '#7FA6FF'], [0.45, '#2F6BFF'], [1, '#1A4FE0']])];
cursor.strokes = [solid('#FFFFFF')]; cursor.strokeWeight = 20; cursor.strokeAlign = 'OUTSIDE'; cursor.strokeJoin = 'ROUND';
cursor.effects = [sh('DROP_SHADOW', '#000000', 0.55, 0, 22, 40), sh('INNER_SHADOW', '#FFFFFF', 0.45, 0, 8, 10), sh('INNER_SHADOW', '#0A2C99', 0.5, 0, -10, 14)];
await a4dLabel(sec, icon, tag, 'B · Prompt, not Terminal');
return icon.id;
