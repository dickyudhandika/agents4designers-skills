// Second copy of Apple's template carrying the baked Dark Clear glass, split into the numbered layers.
const T = await figma.getNodeByIdAsync('231:3213');
const SRC = await figma.getNodeByIdAsync('231:3856'); // C · Glass · Dark Clear
const host = T.parent;
for (const n of host.children.filter(n => n.name === 'App Icon Template · Glass')) n.remove();
const T2 = T.clone(); host.appendChild(T2); T2.name = 'App Icon Template · Glass'; T2.x = T.x + S + 240; T2.y = T.y;
const byPrefix = p => T2.children.find(c => c.name.startsWith(p));
const BG = byPrefix('BG'), L = [byPrefix('1 –'), byPrefix('2 –'), byPrefix('3 –'), byPrefix('4 –')];
for (const f of L) for (const c of [...f.children]) c.remove();
for (const c of [...BG.children]) c.remove();
// Work from a clone of the approved icon so the original stays untouched.
const work = SRC.clone(); figma.currentPage.appendChild(work); work.x = SRC.x; work.y = SRC.y + 3000;
const BGlocked = BG.locked; BG.locked = false;
BG.fills = work.fills; // base gradient + glow (preview only — set the gradient in Icon Composer)
const weave = work.children.find(c => c.name === 'Weave');
const items = [...work.children.filter(c => c.name.startsWith('Backdrop')), ...weave.children, ...work.children.filter(c => c.name === 'Spark')];
// Weave children sit in icon-frame coordinates (groups have no own coordinate space), same as the 1024 layer frames.
for (const n of items) {
  const nm = n.name;
  if (nm.startsWith('Backdrop')) moveTo(n, BG);
  else if (nm === 'Spark') moveTo(n, L[3]);
  else if (nm.includes('(under)')) moveTo(n, L[0]);
  else if (nm.includes('Designer')) moveTo(n, L[1]);
  else if (nm.includes('Agent')) moveTo(n, L[2]);
}
work.remove();
BG.locked = BGlocked;
return JSON.stringify({ id: T2.id, BG: BG.children.length, layers: L.map(f => f.name + ': ' + f.children.map(c => c.name).join(', ')) });
