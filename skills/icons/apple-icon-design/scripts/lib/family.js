// ---------- family.js: lay out a row of icon variants for one character ----------
// Needs core.js + character.js.
// The default 3 variants form a family that reads as one set:
//   close-up  : head fills the icon (+ optional badge)       — best at small sizes
//   chibi     : whole body, k=0.9, soft ground shadow         — shows the silhouette
//   happy     : mirrored, closed happy eyes, leaf or sparkles  — playful alt icon
const DEFAULT_VARIANTS = spec => {
  const [hx, hy] = spec.head;
  return [
    { lab: 'close-up', badge: true, k: spec.k1 ?? 1.7, T: k => p => [(p[0] - hx) * k + 512, (p[1] - hy) * k + 350] },
    { lab: 'chibi', ground: true, k: 0.9, T: k => p => [(p[0] - 500) * k + 512, (p[1] - 560) * k + 578] },
    { lab: spec.herb ? 'happy munch' : 'happy sparkle', mirror: true, happy: true, prop: spec.herb ? 'leaf' : 'sparkle', k: 1.25, T: k => p => [-(p[0] - hx) * k + 560, (p[1] - hy) * k + 400] },
  ];
};

// Find or create a SECTION by name on the current page.
function ensureSection(name, x = 0, y = 0) {
  let sec = figma.currentPage.children.find(n => n.type === 'SECTION' && n.name === name);
  if (!sec) { sec = figma.createSection(); sec.name = name; sec.x = x; sec.y = y; sec.resizeWithoutConstraints(4000, 2000); }
  return sec;
}

// Rebuilds row `row` of `sec` for `spec`. Re-running replaces that row's nodes (tagged "[label]").
// opts: { theme, badge: 'BETA'|null, variants, colW=1184, rowH=1500, x0=160, y0=260 }
async function buildFamilyRow(sec, spec, row, opts = {}) {
  const th = opts.theme || THEMES.bubblegum;
  const COLW = opts.colW ?? 1184, ROWH = opts.rowH ?? 1500, X0 = opts.x0 ?? 160, Y0 = opts.y0 ?? 260;
  const labelFont = { family: 'Inter', style: 'Medium' }, titleFont = { family: 'Inter', style: 'Bold' };
  await figma.loadFontAsync(labelFont); await figma.loadFontAsync(titleFont);
  const y = Y0 + row * ROWH, tag = `[${spec.label}]`;
  for (const n of sec.children.filter(n => n.name.includes(tag))) n.remove();
  const title = figma.createText(); sec.appendChild(title); title.fontName = titleFont; title.fontSize = 72; title.characters = spec.label;
  title.name = `Title ${tag}`; title.fills = [solid(th.ink)]; title.x = X0; title.y = y - 130;
  const ids = [];
  const V = opts.variants || DEFAULT_VARIANTS(spec);
  for (let c = 0; c < V.length; c++) {
    const v = V[c];
    const icon = iconFrame(sec, `${spec.label} — ${v.lab} ${tag}`, th, X0 + c * COLW, y);
    buildCharacter(icon, spec, { T: v.T(v.k), k: v.k, theme: th, ground: v.ground, mirror: v.mirror, happy: v.happy, prop: v.prop });
    if (v.badge && opts.badge !== null) await addBadge(icon, opts.badge || 'BETA', th);
    const lb = figma.createText(); sec.appendChild(lb); lb.fontName = labelFont; lb.fontSize = 44; lb.characters = `${spec.label} · ${v.lab}`;
    lb.name = `Label ${tag}`; lb.fills = [solid(th.label)]; lb.x = icon.x + (S - lb.width) / 2; lb.y = icon.y + S + 48;
    ids.push(icon.id);
  }
  sec.resizeWithoutConstraints(Math.max(sec.width, X0 * 2 + V.length * COLW - (COLW - S)), Math.max(sec.height, y + ROWH - 100));
  return ids;
}
