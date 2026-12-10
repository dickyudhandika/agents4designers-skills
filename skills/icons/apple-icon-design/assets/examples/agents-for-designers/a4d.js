// ---------- a4d.js: shared helpers for the Agents for Designers icon directions ----------
const SEC_NAME = 'Agents for Designers — icon directions';
const COLW = 1184, X0 = 160, Y0 = 300;

async function a4dSection() {
  const insp = await figma.getNodeByIdAsync('230:37');
  const sec = ensureSection(SEC_NAME, insp.x, insp.y + insp.height + 400);
  if (sec.width < 4800) sec.resizeWithoutConstraints(X0 * 2 + 4 * COLW - (COLW - S), Math.max(sec.height, 1800));
  return sec;
}

// Icon base: squircle + vertical base gradient + glows + the lit inner rim seen in every reference.
// bg = { top, bottom, glows: [[x,y,r,'#hex',a]], rim: ['#hex', a], rim2? }
function a4dFrame(sec, col, name, tag, bg) {
  for (const n of sec.children.filter(n => n.name.includes(tag))) n.remove();
  const f = figma.createFrame(); sec.appendChild(f); f.name = `${name} ${tag}`; f.resize(S, S);
  f.x = X0 + col * COLW; f.y = Y0; f.cornerRadius = 229; f.cornerSmoothing = 0.6; f.clipsContent = true;
  const b = { x: 0, y: 0, w: S, h: S };
  f.fills = [linAbs(b, [512, 0], [512, S], [[0, bg.top], [1, bg.bottom]]),
    ...(bg.glows || []).map(([x, y, r, c, a]) => radAbs(b, [x, y], r, [[0, c, a], [1, c, 0]]))];
  f.effects = [sh('INNER_SHADOW', bg.rim[0], bg.rim[1], 0, 0, 30), ...(bg.rim2 ? [sh('INNER_SHADOW', bg.rim2[0], bg.rim2[1], 0, 3, 4)] : [])];
  return f;
}

async function a4dLabel(sec, icon, tag, text, color = '#6B6880') {
  const font = { family: 'Inter', style: 'Medium' }; await figma.loadFontAsync(font);
  const t = figma.createText(); sec.appendChild(t); t.fontName = font; t.fontSize = 44; t.characters = text;
  t.name = `Label ${tag}`; t.fills = [solid(color)]; t.x = icon.x + (S - t.width) / 2; t.y = icon.y + S + 48;
  return t;
}

// Geometry helpers (samplePath, tubePrims, tube, closedCurve, rot, poly, fatStar, dup, moveTo) now live in the
// apple-icon-design skill: scripts/lib/shapes.js (prepended automatically by run.sh).
