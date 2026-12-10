// Sample pixel colours from a PNG export — no PIL/ImageMagick needed (pure Node + zlib).
//   node png-sample.mjs <file.png> x,y [x,y ...]        -> "#rrggbb a255" per point
//   node png-sample.mjs <file.png> --row y x0 x1 step   -> a horizontal profile (e.g. across a tube or a rim)
//   node png-sample.mjs <file.png> --col x y0 y1 step   -> a vertical profile (e.g. the squircle rim fade)
// Use it to MEASURE references (gradient stops, rim width, tube cross-section) and to verify your own exports
// (e.g. "inside-ring luminance went from #737373 to #575757") instead of judging contrast by eye.
// Handles 8-bit RGB/RGBA, non-interlaced PNGs — which is what Figma exportAsync produces.
import { readFileSync } from 'node:fs'; import zlib from 'node:zlib';

export function loadPng(path) {
  const b = readFileSync(path); let o = 8, w, h, ct; const idat = [];
  while (o < b.length) { const len = b.readUInt32BE(o), t = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } if (t === 'IDAT') idat.push(d); o += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = ct === 6 ? 4 : 3, st = w * bpp, px = Buffer.alloc(h * st);
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], line = raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1));
    for (let x = 0; x < st; x++) { const a = x >= bpp ? px[y * st + x - bpp] : 0, up = y ? px[(y - 1) * st + x] : 0, c = (x >= bpp && y) ? px[(y - 1) * st + x - bpp] : 0; let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? up : c); }
      px[y * st + x] = v & 255; } }
  const get = (x, y) => { const i = y * st + x * bpp; return '#' + [0, 1, 2].map(k => px[i + k].toString(16).padStart(2, '0')).join('') + (bpp === 4 ? ` a${px[i + 3]}` : ''); };
  return { w, h, get };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [file, ...args] = process.argv.slice(2);
  if (!file) { console.error('usage: node png-sample.mjs file.png x,y ... | --row y x0 x1 step | --col x y0 y1 step'); process.exit(2); }
  const im = loadPng(file); const out = [];
  if (args[0] === '--row') { const [y, x0, x1, s] = args.slice(1).map(Number); for (let x = x0; x <= x1; x += s) out.push(`${x},${y}=${im.get(x, y)}`); }
  else if (args[0] === '--col') { const [x, y0, y1, s] = args.slice(1).map(Number); for (let y = y0; y <= y1; y += s) out.push(`${x},${y}=${im.get(x, y)}`); }
  else for (const p of args) { const [x, y] = p.split(',').map(Number); out.push(`${p}=${im.get(x, y)}`); }
  console.log(`${file.split('/').pop()} (${im.w}x${im.h})\n  ` + out.join('\n  '));
}
