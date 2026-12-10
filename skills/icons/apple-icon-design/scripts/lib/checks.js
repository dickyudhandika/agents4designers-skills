// ---------- checks.js: one-call verification sheet ----------
// Needs core.js. buildCheckSheet(ids) lays out, per icon, one row of:
//   1024 (shown at 256) · 120 on light · 120 on dark · 58 on light · 58 on dark · Tinted 120 · Tinted 58
// Light/dark tiles use iOS wallpaper greys (#F2F2F7 / #1C1C1E) so edge contrast shows; "Tinted" is a grayscale
// preview (a #808080 SATURATION-blend layer over the icon) to check the subject separates from its background
// by VALUE, which Apple's Tinted mode needs. Export the sheet at 1x so 120/58 are true pixels.
// Use scripts/check-sheet.sh to build, export and delete it in one go.
async function buildCheckSheet(ids, opts = {}) {
  const font = { family: 'Inter', style: 'Medium' }; await figma.loadFontAsync(font);
  const LIGHT = '#F2F2F7', DARK = '#1C1C1E', PAD = 24;
  const cols = [
    { label: '1024 (at 256)', size: 256, tile: 296, bg: LIGHT },
    { label: '120 · light', size: 120, tile: 168, bg: LIGHT }, { label: '120 · dark', size: 120, tile: 168, bg: DARK },
    { label: '58 · light', size: 58, tile: 104, bg: LIGHT }, { label: '58 · dark', size: 58, tile: 104, bg: DARK },
    { label: 'Tinted 120', size: 120, tile: 168, bg: DARK, tint: true }, { label: 'Tinted 58', size: 58, tile: 104, bg: DARK, tint: true },
  ];
  const W = PAD + cols.reduce((a, c) => a + c.tile + PAD, 0), rowH = 296 + 40;
  const sheet = figma.createFrame(); figma.currentPage.appendChild(sheet); sheet.name = '__check sheet';
  sheet.x = opts.x ?? -30000; sheet.y = opts.y ?? 0; sheet.fills = [solid('#FFFFFF')]; sheet.clipsContent = true;
  const text = (s, x, y, size = 15, c = '#6B6880') => { const t = figma.createText(); sheet.appendChild(t); t.fontName = font; t.fontSize = size; t.characters = s; t.fills = [solid(c)]; t.x = x; t.y = y; return t; };
  let x = PAD; for (const c of cols) { text(c.label, x, PAD); x += c.tile + PAD; }
  let y = PAD + 30;
  for (const id of ids) {
    const node = await figma.getNodeByIdAsync(id); if (!node) throw new Error('node ' + id + ' not found');
    text(node.name, PAD, y, 15, '#1E1E24'); y += 24; x = PAD;
    for (const c of cols) {
      const tile = figma.createFrame(); sheet.appendChild(tile); tile.resize(c.tile, c.tile); tile.x = x; tile.y = y; tile.fills = [solid(c.bg)]; tile.clipsContent = true; tile.name = c.label;
      const k = c.size / node.width, cl = node.clone(); tile.appendChild(cl); cl.rescale(k); cl.x = (c.tile - cl.width) / 2; cl.y = (c.tile - cl.height) / 2;
      if (c.tint) { const r = figma.createRectangle(); tile.appendChild(r); r.resize(cl.width, cl.height); r.x = cl.x; r.y = cl.y;
        r.cornerRadius = ('cornerRadius' in node && typeof node.cornerRadius === 'number') ? node.cornerRadius * k : 0; r.cornerSmoothing = node.cornerSmoothing || 0;
        r.fills = [solid('#808080')]; r.blendMode = 'SATURATION'; }
      x += c.tile + PAD;
    }
    y += rowH - 24;
  }
  sheet.resize(W, y + PAD);
  return { id: sheet.id, width: Math.round(W) };
}
