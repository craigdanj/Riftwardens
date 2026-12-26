// Paints the things in art/models/ and packs each file into www/pics/<file>.js.  node tools/paint.js [names or files]
// node tools/paint.js draft <names or files>: one quick picture of them all, build/draft.png, without touching the game.
const { fork } = require('child_process'), os = require('os'), path = require('path'), fs = require('fs'), { MODEL, OWNER, FILES, paint } = require('../art/sculpt.js'), { png } = require('./png.js');
const RACES = FILES, owner = OWNER;
const dirsOf = (u) => u.fix ? 1 : 16, posesOf = (u) => u.poses || (u.act ? 8 : u.fix || u.part || u.air ? 1 : 4), scale = (u) => u.S || (u.fix ? 2.4 : 2.9);
for (const n of Object.keys(MODEL)) if (OWNER[n] === n) { const u = MODEL[n]; MODEL[n + '!'] = { ...u, view: 0.3, flat: 1, wide: [u.rad + 10, u.rad + 14, u.tall + 6, u.rad * 0.55] }; } // the same heroes seen from lower down
if (process.send) process.on('message', ([n, d, p, S, SS]) => { const r = paint(n, d, p, S, SS); process.send({ n, d, p, w: r.w, h: r.h, ox: r.ox, oy: r.oy, b: r.data.toString('base64') }); });
else if (process.argv[2] === 'portraits') { // one large picture of each hero, or of those named after it, seen from lower down: www/pics/portraits.js
  const all = Object.keys(MODEL).filter((n) => OWNER[n] === n), some = process.argv.slice(3), heroes = some.length ? all.filter((n) => some.includes(n)) : all, out = {}, book = path.join(__dirname, '../www/pics/portraits.js'); if (some.length) for (const l of fs.readFileSync(book, 'utf8').split('\n')) { const m = l.match(/^K\.PICS\["face:([^"]+)"\]/); if (m) out[m[1]] = l; } let left = heroes.length;
  for (const n of heroes) { const w = fork(__filename); w.on('message', (r) => { out[n] = pack('face:' + n, [{ ...r, px: Buffer.from(r.b, 'base64') }], { S: 7, n: 1, poses: 1, top: 60 }); w.disconnect(); if (!--left) { fs.writeFileSync(book, '// Made by tools/paint.js portraits.\n' + all.filter((h) => out[h]).map((h) => out[h]).join('\n') + '\n'); console.log(heroes.length + ' portraits'); } }); w.send([n + '!', n === 'weaver' || n === 'shard' ? 0.9 : 1.35, 0, 7, 2]); }
}
else if (process.argv[2] === 'fit') { // is anything cut off at the edge of its picture, in any pose or direction?
  const list = process.argv.slice(3).length ? process.argv.slice(3) : FILES.filter((f) => MODEL[f + '!'] && OWNER[f] === f), jobs = [], bad = {}; for (const n of list) { jobs.push([n + '!', 1.35, 0, 1, 1]); for (let p = 0; p < MODEL[n].poses; p++) for (let d = 0; d < 16; d += 2) jobs.push([n, d, p, 1, 1]); } let left = jobs.length;
  for (let i = 0; i < Math.max(2, os.cpus().length - 2); i++) { const w = fork(__filename), next = () => { const j = jobs.shift(); if (j) w.send(j); else w.disconnect(); }; w.on('message', (r) => { const px = Buffer.from(r.b, 'base64'); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if ((x < 1 || y < 1 || x > r.w - 2 || y > r.h - 2) && px[(y * r.w + x) * 4 + 3] > 120 && Math.max(px[(y * r.w + x) * 4], px[(y * r.w + x) * 4 + 1]) > 40) { const side = y < 1 ? 'top' : y > r.h - 2 ? 'bottom' : x < 1 ? 'left' : 'right'; (bad[r.n] = bad[r.n] || {})[side] = `pose ${r.p} direction ${r.d}`; } if (!--left) console.log(Object.keys(bad).length ? bad : list.length + ' heroes fit'); next(); }); next(); }
}
else if (process.argv[2] === 'look') { // a quick sheet of the large portraits, build/look.png: node tools/paint.js look <heroes>.  LS: size, LD: direction, LP: pose, SS: smoothing, OUT: another file name
  const E = process.env, some = process.argv.slice(3), list = (some.length ? some : FILES.filter((f) => MODEL[f + '!'] && OWNER[f] === f)).flatMap((n) => (E.LP || '0').split(',').map((p) => [n, +p])), got = [], t0 = Date.now(), jobs = list.map((j, i) => [i, ...j]); let left = list.length;
  for (let i = 0; i < Math.min(jobs.length, Math.max(2, os.cpus().length - 2)); i++) { const w = fork(__filename), next = () => { const j = jobs.shift(); if (!j) return w.disconnect(); w.now = j[0]; w.send([j[1] + '!', E.LD ? +E.LD : j[1] === 'weaver' || j[1] === 'shard' ? 0.9 : 1.35, j[2], +E.LS || 5, +E.SS || 1]); }; w.on('message', (r) => { r.px = Buffer.from(r.b, 'base64'); got[w.now] = trim(r); if (!--left) sheet(got); next(); }); next(); }
  function trim(r) { let x0 = r.w, x1 = 0, y0 = r.h, y1 = 0; for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) { const o = (y * r.w + x) * 4; if (r.px[o + 3] > 90 && r.px[o] + r.px[o + 1] + r.px[o + 2] > 70) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } x0 = Math.max(0, x0 - 12); y0 = Math.max(0, y0 - 12); const w = Math.min(r.w, x1 + 13) - x0, h = Math.min(r.h, y1 + 13) - y0, px = Buffer.alloc(w * h * 4); for (let j = 0; j < h; j++) r.px.copy(px, j * w * 4, ((y0 + j) * r.w + x0) * 4, ((y0 + j) * r.w + x0 + w) * 4); return { w, h, px }; }
  function sheet(all) {
    const W = 1600, at = []; let x = 0, y = 0, row = 0; for (const r of all) { if (x + r.w > W) { x = 0; y += row; row = 0; } at.push([x, y]); x += r.w; row = Math.max(row, r.h); } const H = y + row, px = Buffer.alloc(W * H * 4); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { px.set([52, 66, 74, 255], (j * W + i) * 4); }
    all.forEach((r, k) => { for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w && at[k][0] + i < W; i++) { const s = (j * r.w + i) * 4, o = ((at[k][1] + j) * W + at[k][0] + i) * 4, a = r.px[s + 3] / 255; for (let e = 0; e < 3; e++) px[o + e] = px[o + e] * (1 - a) + r.px[s + e] * a; } }); fs.writeFileSync(path.join(__dirname, '../build/' + (E.OUT || 'look') + '.png'), png(W, H, 6, px, 4)); console.log(all.length + ' heroes', W + 'x' + H, ((Date.now() - t0) / 1000 | 0) + ' s');
  }
}
else {
  const args = process.argv.slice(2), draft = args[0] === 'draft', want = draft ? args.slice(1) : args, names = Object.keys(MODEL).filter((n) => owner[n]).filter((n) => !want.length || want.includes(n) || want.includes(owner[n])), jobs = [], got = {}, t0 = Date.now();
  for (const n of names) { const u = MODEL[n]; got[n] = []; if (draft) for (const [d, p] of u.fix ? Array.from({ length: Math.min(posesOf(u), 3) }, (_, i) => [0, i]) : u.part || u.air ? [[2, 0], [5, 0]] : u.poses === 12 ? [[2, 0], [0, 1], [4, 3], [10, 0], [1, 7], [1, 8], [3, 9], [2, 10]] : u.act ? [[2, 0], [0, 1], [4, 3], [10, 0], [1, 5], [1, 6], [3, 7]] : [[2, 0], [4, 1], [10, 0], [1, 3]]) jobs.push([n, d, Math.min(p, posesOf(u) - 1), +process.env.DS || 2, 1]); else for (let p = 0; p < posesOf(u); p++) for (let d = 0; d < dirsOf(u); d++) jobs.push([n, d, p, scale(u), 2]); }
  const books = RACES.filter((q) => names.some((n) => owner[n] === q)), due = {}; for (const j of jobs) due[owner[j[0]]] = (due[owner[j[0]]] || 0) + 1; if (draft) jobs.sort((a, b) => MODEL[b[0]].rad - MODEL[a[0]].rad); else jobs.sort((a, b) => books.indexOf(owner[a[0]]) - books.indexOf(owner[b[0]]) || MODEL[b[0]].rad - MODEL[a[0]].rad); let left = jobs.length;
  for (let i = 0; i < Math.max(2, os.cpus().length - 2); i++) {
    const w = fork(__filename), next = () => { const j = jobs.shift(); if (j) w.send(j); else w.disconnect(); };
    w.on('message', (r) => { r.px = Buffer.from(r.b, 'base64'); delete r.b; got[r.n].push(r); left--; if (draft) { if (!left) finish(); } else if (!--due[owner[r.n]]) save(owner[r.n]); next(); }); next();
  }
  function finish() {
    if (draft) { // left to right, top to bottom
      const W = 1500, all = names.flatMap((n) => got[n].sort((a, b) => a.p - b.p || a.d - b.d)); let x = 0, y = 0, row = 0; const at = all.map((r) => { if (x + r.w > W) { x = 0; y += row; row = 0; } const q = [x, y]; x += r.w; row = Math.max(row, r.h); return q; }), H = y + row, px = Buffer.alloc(W * H * 4);
      for (let i = 0; i < W * H; i++) px.set([112, 132, 78, 255], i * 4); all.forEach((r, k) => { for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { const s = (j * r.w + i) * 4, o = ((at[k][1] + j) * W + at[k][0] + i) * 4, a = r.px[s + 3] / 255; for (let e = 0; e < 3; e++) px[o + e] = px[o + e] * (1 - a) + r.px[s + e] * a; } });
      fs.writeFileSync(path.join(__dirname, '../build/draft.png'), png(W, H, 6, px, 4)); console.log(names.join(' '), W + 'x' + H, ((Date.now() - t0) / 1000 | 0) + ' s');
    }
  }
  function save(race) {
    const dir = path.join(__dirname, '../www/pics'); fs.mkdirSync(dir, { recursive: true });
      const mine = names.filter((n) => owner[n] === race && posesOf(MODEL[n])); if (!mine.length) return; const file = path.join(dir, race + '.js'), old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('K.PICS') && owner[l.match(/\["([^"]+)"\]/)[1]] === race && !mine.includes(l.match(/\["([^"]+)"\]/)[1])) : [];
      fs.writeFileSync(file, ['// Made by tools/paint.js.', ...old, ...mine.map((n) => { const u = MODEL[n]; return pack(n, got[n], { S: scale(u), n: dirsOf(u), poses: posesOf(u), act: u.act, stride: Math.round(u.stride || u.size * (u.poses === 12 ? 2.32 : 1.68)), top: u.top || Math.round(u.tall * 0.86) }); })].join('\n') + '\n'); console.log(race, mine.length + ' things', (fs.statSync(file).size / 1024 | 0) + ' KB', ((Date.now() - t0) / 1000 | 0) + ' s'); for (const n of mine) got[n] = null;
  }
}
// Cut away the empty edges of each picture and fit them together in rows.
function pack(n, list, u) {
    const fs_ = list.sort((a, b) => a.p - b.p || a.d - b.d); for (const r of fs_) { let x0 = r.w, x1 = 0, y0 = r.h, y1 = 0; for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (r.px[(y * r.w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } Object.assign(r, { x0, y0, cw: Math.max(1, x1 - x0 + 1), ch: Math.max(1, y1 - y0 + 1) }); }
    const W = fs_.length === 1 ? fs_[0].cw + 1 : Math.max(...fs_.map((r) => r.cw + 1), Math.min(2048, Math.ceil(Math.sqrt(fs_.reduce((a, r) => a + (r.cw + 1) * (r.ch + 1), 0)) * 1.05))); let x = 0, y = 0, row = 0; for (const r of [...fs_].sort((a, b) => b.ch - a.ch)) { if (x + r.cw + 1 > W) { x = 0; y += row; row = 0; } r.X = x; r.Y = y; x += r.cw + 1; row = Math.max(row, r.ch + 1); }
    const H = y + row, px = Buffer.alloc(W * H * 4); for (const r of fs_) for (let j = 0; j < r.ch; j++) r.px.copy(px, ((r.Y + j) * W + r.X) * 4, ((r.y0 + j) * r.w + r.x0) * 4, ((r.y0 + j) * r.w + r.x0 + r.cw) * 4);
    const f = fs_.flatMap((r) => [r.X, r.Y, r.cw, r.ch, Math.round(r.ox - r.x0), Math.round(r.oy - r.y0)]);
    return `K.PICS[${JSON.stringify(n)}] = { S: ${u.S}, n: ${u.n}, poses: ${u.poses}${u.act ? ', own: 1, stride: ' + u.stride : ''}, top: ${u.top}, f: ${JSON.stringify(f)}, src: 'data:image/png;base64,${indexed(W, H, px).toString('base64')}' };`;
  }// 256 colours with see-through edges, chosen by splitting the busiest box of colours again and again.
function indexed(W, H, px) {
  const pts = [], skip = Math.max(1, Math.round(px.length / 4 / 250000)); for (let i = 0; i < px.length; i += 4 * skip) if (px[i + 3] > 8) pts.push([px[i], px[i + 1], px[i + 2], px[i + 3]]);
  const size = (b) => { let w = 0, k = 0; for (let e = 0; e < 4; e++) { let lo = 255, hi = 0; for (const p of b) { if (p[e] < lo) lo = p[e]; if (p[e] > hi) hi = p[e]; } if (hi - lo > w) { w = hi - lo; k = e; } } return { b, k, v: w * Math.sqrt(b.length) }; }, boxes = [size(pts)];
  while (boxes.length < 255) { boxes.sort((a, b) => b.v - a.v); const { b, k } = boxes.shift(); b.sort((p, q) => p[k] - q[k]); const m = b.length >> 1; boxes.push(size(b.slice(0, m)), size(b.slice(m))); }
  const pal = [[0, 0, 0, 0], ...boxes.map(({ b }) => [0, 1, 2, 3].map((e) => Math.round(b.reduce((a, p) => a + p[e], 0) / Math.max(1, b.length))))], seen = new Map(), out = Buffer.alloc(W * H);
  for (let o = 0; o < W * H; o++) { const i4 = o * 4, r = px[i4], g = px[i4 + 1], b = px[i4 + 2], a = px[i4 + 3]; if (a <= 8) continue; const key = (r >> 2) << 18 | (g >> 2) << 12 | (b >> 2) << 6 | a >> 2; let i = seen.get(key); if (i === undefined) { let best = 1e9; for (let k = 1; k < 256; k++) { const p = pal[k], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 * 1.5 + (p[2] - b) ** 2 + (p[3] - a) ** 2 * 1.5; if (d < best) { best = d; i = k; } } seen.set(key, i); } out[o] = i; }
  return png(W, H, 3, out, 1, pal);
}
