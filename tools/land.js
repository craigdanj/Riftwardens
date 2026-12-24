// Paints the ground of the arena, seen the way the game sees it, and cuts it into squares: www/land/<x>-<y>.jpg.
// node tools/land.js          everything (a minute or two)
// node tools/land.js look X Y one piece of ground round tile X,Y into build/land.png
const { fork, execFileSync } = require('child_process'), os = require('os'), fs = require('fs'), path = require('path');
const K = require('../test/load.js'), { png } = require('./png.js'), map = K.makeMap(), N = K.N, T = K.TILE;
const A = Math.SQRT1_2, KY = A * 0.577, S = 1.8, SZ = 1024, EDGE = 330; // S: pixels per plane unit, EDGE: how much of the wild wood is painted round the map
const X0 = -N * T * A - EDGE, Y0 = -EDGE, NX = Math.ceil((2 * N * T * A + 2 * EDGE) * S / SZ), NY = Math.ceil((2 * N * T * KY + 2 * EDGE) * S / SZ);
const hyp = Math.hypot, { floor, abs, min, max, sin, cos } = Math, TAU = Math.PI * 2, H = K.hash, noise = K.noise, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const fbm = (x, y, s) => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;
const col = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const GRASS = [col('#46562a'), col('#66792f'), col('#87933c'), col('#a0a048')], ROAD = [col('#7d5c39'), col('#a67f4e'), col('#c39c66')], MUD = col('#5e4a31'), FLOOR = [col('#2f3a24'), col('#4a4a2a')], DEEP = col('#17506b'), SHOAL = col('#4f9c97'), BED = col('#8b8156'), STONE = [col('#85837a'), col('#a09c8d'), col('#75757a')], WILD = col('#0e1a1c');
const ramp = (l, t) => { t = clamp(t) * (l.length - 1); const i = min(l.length - 2, floor(t)); return [0, 1, 2].map((k) => mix(l[i][k], l[i + 1][k], t - i)); };

// How closed in a place is: 0 in the open, 1 deep in the woods. From the blocked tiles, smoothed.
const M = 14, G = N + 2 * M, shut = new Float32Array(G * G); { const at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? (K.landAt(x, y).river > 0 ? 0 : 1) : map.wall[y * N + x] === 4 ? 0.2 : map.wall[y * N + x] ? 1 : 0); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { let v = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const w = i || j ? 1 : 2; v += at(x - M + i, y - M + j) * w; n += w; } shut[y * G + x] = v / n; } }
const woods = (x, y) => { const a = clamp(x + M - 0.5, 0, G - 1.01), b = clamp(y + M - 0.5, 0, G - 1.01), i = a | 0, j = b | 0, u = a - i, v = b - j, o = j * G + i; return (shut[o] * (1 - u) + shut[o + 1] * u) * (1 - v) + (shut[o + G] * (1 - u) + shut[o + G + 1] * u) * v; };
const pads = map.sides.flatMap((s) => [[s.core, 1.6], ...K.LANES.flatMap((l) => [[s.lanes[l].barracks, 0.8], ...s.lanes[l].towers.map((t) => [t, 0.75])])]).map(([b, e]) => ({ x: b.x / T, y: b.y / T, w: b.w / 2 + e, h: b.h / 2 + e }));
const yards = map.sides.flatMap((s) => [{ x: s.fountain.x / T, y: s.fountain.y / T, r: 3.1 }]);

// Flat stones: the nearest one, how far inside its edge the point is, and which way that edge faces.
function flags(x, y, size, s, gap) {
  const X = x / size, Y = y / size, i = floor(X), j = floor(Y); let d1 = 9, d2 = 9, a, b, id = 0; const P = [];
  for (let q = j - 1; q <= j + 1; q++) for (let p = i - 1; p <= i + 1; p++) { const u = p + 0.18 + H(p, q, s) * 0.64, v = q + 0.18 + H(p, q, s + 1) * 0.64, d = hyp(X - u, Y - v); P.push([u, v, d, p, q]); }
  P.sort((p, q) => p[2] - q[2]); [a] = P; let e = 9, nx = 0, ny = 0; for (let k = 1; k < 6; k++) { b = P[k]; const ux = b[0] - a[0], uy = b[1] - a[1], l = hyp(ux, uy), d = ((a[0] + b[0]) / 2 - X) * ux / l + ((a[1] + b[1]) / 2 - Y) * uy / l; if (d < e) { e = d; nx = ux / l; ny = uy / l; } }
  return { e: e * size - gap + (noise(x * 5, y * 5, s + 4) - 0.5) * 0.09, nx, ny, id: H(a[3], a[4], s + 2), id2: H(a[3], a[4], s + 3), cx: a[0] * size, cy: a[1] * size };
}
const LX = -0.75, LY = 0.1; // where the light comes from, along the map (from the left of the screen)
// A stone's colour at a point: worn top, bright edge towards the light, dark edge away from it, cracks and moss.
const slab = (f, x, y, wet = 0) => { const edge = clamp(1 - f.e / 0.11), l = f.nx * LX + f.ny * LY, v = 0.98 + f.id * 0.3 + (fbm(x * 2.2, y * 2.2, 61) - 0.5) * 0.36 + edge * (l > 0 ? 0.3 : -0.42) * min(1, abs(l) + 0.35), c = ramp(STONE, f.id2), m = step(0.5, 0.68, fbm(x * 1.4, y * 1.4, 66) + edge * 0.08) * 0.5, crack = f.id > 0.55 && abs(noise(x * 1.7, y * 1.7, 68) - 0.5) < 0.014 ? 0.72 : 1; return c.map((k, i) => mix(k, [98, 112, 52][i], m) * v * crack * (1 - wet * 0.25)); };

// The colour of the bare ground at a point of the map (in tiles). X, Y: the same point on the screen, for brush marks that stand upright.
function ground(x, y, X, Y) {
  const wx = x + (fbm(x * 1.3, y * 1.3, 71) - 0.5) * 0.9, wy = y + (fbm(x * 1.3, y * 1.3, 75) - 0.5) * 0.9, l = K.landAt(wx - 0.5, wy - 0.5), w = woods(x, y), big = fbm(x * 0.16, y * 0.16, 31), mid = fbm(x * 0.6, y * 0.6, 35), dab = noise(X * 0.55, Y * 0.2, 41), dab2 = noise(X * 0.09 + Y * 0.03, Y * 0.13, 42);
  const river = max(l.river, l.pond), rough = (fbm(x * 3.1, y * 3.1, 45) - 0.5);
  // grass, darker and browner under the trees
  let c = ramp(GRASS, 0.1 + big * 0.5 + (mid - 0.5) * 0.7 + (dab - 0.5) * 0.22 + (dab2 - 0.5) * 0.28); const f = ramp(FLOOR, fbm(x * 0.9, y * 0.9, 47) + (dab - 0.5) * 0.3), deep = step(0.35, 1, w + rough * 0.3); c = c.map((v, i) => mix(v, f[i], deep * 0.85)); let grass = 1 - deep * 0.6, stone = 0;
  const dirt = (d, k) => { // d: how far inside the bare earth, k: how bare it is
    const t = step(-0.05, 0.12, d) * k; if (!t) return; const wear = noise(x * 0.9, y * 0.9, 51), e = ramp(ROAD, 0.16 + clamp(d * 0.42) * 0.5 + (fbm(x * 1.1, y * 1.1, 52) - 0.5) * 0.7 + (dab2 - 0.5) * 0.34 + (noise(X * 0.16, Y * 0.5, 55) - 0.5) * 0.16 + wear * 0.12), lip = 1 - 0.42 * step(0.34, 0, d) * k; c = c.map((v, i) => mix(v, e[i] * lip, t)); grass *= 1 - t;
  };
  dirt(l.trail + rough * 0.9, 0.62 * (1 - step(0.5, 0.9, w))); dirt(min(l.road, l.core - 5.4) + rough * 0.55, 1);
  if (river > -0.75) { // a muddy bank, then the shallows, then deep water
    const b = step(-0.6, -0.1, river + rough * 0.5); c = c.map((v, i) => mix(v, MUD[i] * (0.85 + dab * 0.4), b * 0.85)); grass *= 1 - b;
    const d = river + rough * 0.16; if (d > 0) {
      const z = clamp(d / (l.pond > l.river ? 1.3 : 1.9)), n = noise(X * 0.035 + Y * 0.05, Y * 0.11, 81) + (noise(X * 0.09, Y * 0.24, 82) - 0.5) * 0.5, glint = step(0.055, 0.0, abs(n - 0.5)) * 0.5, foam = step(0.07, 0, abs(d - 0.12 - (noise(x * 2, y * 2, 84) - 0.5) * 0.12)) * 0.65 + step(0.03, 0, abs(d - 0.42 - (noise(x * 1.7, y * 1.7, 85) - 0.5) * 0.3)) * 0.3;
      const bed = BED.map((v) => v * (0.6 + fbm(x * 4, y * 4, 86) * 0.6)), a = SHOAL.map((v, i) => mix(bed[i], v, clamp(0.45 + z * 1.6))), q = DEEP.map((v) => v * (0.85 + big * 0.4)); c = a.map((v, i) => mix(mix(v, q[i], step(0.1, 0.85, z)), [178, 228, 222][i], glint * (0.18 + z * 0.4))); c = c.map((v, i) => mix(v, [214, 240, 232][i], foam)); c = c.map((v) => v * (1 - 0.35 * step(0.16, 0, d))); grass = 0;
    }
  }
  // paving: round the buildings, in the yard of each base, over the river where the lanes cross it, and here and there in the road
  let pave = -9; for (const p of pads) if (abs(x - p.x) < p.w + 1 && abs(y - p.y) < p.h + 1) pave = max(pave, min(p.w - abs(x - p.x), p.h - abs(y - p.y))); for (const p of yards) pave = max(pave, p.r - hyp(x - p.x, y - p.y)); pave = max(pave, 6.6 - l.core); 
  const ford = river > -0.8 && l.river > l.pond ? min(l.road + 0.1, 9) : -9, lane = min(l.road, l.core - 5.4);
  const lay = (f, wet, worn = 0) => { if (f.e > 0) { const k = slab(f, x, y, wet); c = k.map((v, i) => mix(v, c[i] * (0.8 + f.id * 0.4), worn)); grass = 0; stone = 1; } else if (f.e > -0.08) { c = c.map((v) => v * (worn ? 0.82 : 0.6)); grass *= 0.4; } else if (f.nx * LX + f.ny * LY < 0 && f.e > -0.18) c = c.map((v) => v * (worn ? 0.88 : 0.78)); };
  if (pave > -0.6) { const g = flags(x, y, 0.92, 101, 0.05), p = pave + (H(floor(g.cx * 9), floor(g.cy * 9), 7) - 0.5) * 1.1; if (p > 0) lay(g, 0); }
  else if (ford > 0) { const g = flags(x, y, 1.25, 111, 0.14); if (H(floor(g.cx * 9), floor(g.cy * 9), 8) < clamp(ford * 1.3) * 0.95) lay(g, river > 0 ? 0.6 : 0); }
  else if (lane > -0.7 || l.trail > -0.5) { // whole stones only: the middle of the stone says whether it lies in the road
    const size = noise(x * 0.12, y * 0.12, 129) > 0.5 ? 0.8 : 0.62, g = flags(x, y, size, 121, 0.13), n = H(floor(g.cx * 9), floor(g.cy * 9), 9); if (n < 0.24) { const k = K.landAt(g.cx - 0.5, g.cy - 0.5), r = min(k.road, k.core - 5.4), many = noise(g.cx * 0.3, g.cy * 0.3, 127); if (n < (r > 0.2 ? (r > 1.4 ? 0.08 : 0.15) : k.trail > 0.2 ? 0.09 : 0) * (0.3 + many * 1.6)) lay(g, 0, 0.32); }
  }
  for (const p of yards) { const r = hyp(x - p.x, y - p.y); if (abs(r - 2.35) < 0.09 || abs(r - 1.7) < 0.05 || (r < 2.35 && r > 1.7 && abs(((Math.atan2(y - p.y, x - p.x) / TAU * 16) % 1 + 1) % 1 - 0.5) < 0.05)) c = [120, 208, 224]; }
  // light: patches of sun, shade under the trees, and the dark of the wild wood outside the map
  const out = max(-x, -y, x - N, y - N, 0), sun = 0.9 + (fbm(x * 0.22, y * 0.22, 91) - 0.5) * 0.4 - w * 0.16, dark = step(0, 9, out) * 0.94; c = c.map((v, i) => mix(v * sun * [1.03, 1, 0.94][i], WILD[i], dark)); return { c, grass: grass * (1 - dark), road: lane, river, w, dark, stone, sun };
}

function paint(cx, cy, W, Hh) { // plane coordinates of the top left corner
  const px = new Float32Array(W * Hh * 3), toWorld = (X, Y) => [(X / A + Y / KY) / 2 / T, (Y / KY - X / A) / 2 / T];
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const X = cx + (i + 0.5) / S, Y = cy + (j + 0.5) / S, [x, y] = toWorld(X, Y), { c } = ground(x, y, X, Y); px.set(c, (j * W + i) * 3); }
  const dot = (x, y, r, c, a, sq = 1) => { for (let j = max(0, floor(y - r - 1)); j <= min(Hh - 1, y + r + 1); j++) for (let i = max(0, floor(x - r / sq - 1)); i <= min(W - 1, x + r / sq + 1); i++) { const k = clamp(r - hyp((i + 0.5 - x) * sq, j + 0.5 - y) + 0.5) * a; if (k) { const o = (j * W + i) * 3; for (let e = 0; e < 3; e++) px[o + e] = mix(px[o + e], c[e], k); } } };
  const blade = (x, y, dx, dy, w, c) => { const n = Math.ceil(hyp(dx, dy) / 0.9); for (let i = 0; i <= n; i++) { const t = i / n, l = 0.72 + t * 0.55; dot(x + dx * t * (0.4 + t * 0.6), y + dy * t, w * (1 - t * 0.75), c.map((v) => v * l), 0.85); } };
  // everything small, found square by square so that neighbouring pictures agree
  const C = 0.25, corners = [[cx, cy], [cx + W / S, cy], [cx, cy + Hh / S], [cx + W / S, cy + Hh / S]].map(([a, b]) => toWorld(a, b)), xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]), list = [];
  for (let q = floor((min(...ys) - 1) / C); q <= (max(...ys) + 1) / C; q++) for (let p = floor((min(...xs) - 1) / C); p <= (max(...xs) + 1) / C; p++) { const x = (p + H(p, q, 1)) * C, y = (q + H(p, q, 2)) * C, X = (x - y) * T * A, Y = (x + y) * T * KY, i = (X - cx) * S, j = (Y - cy) * S; if (i < -16 || j < -4 || i > W + 16 || j > Hh + 26) continue; list.push([i, j, x, y, X, Y, p, q]); }
  list.sort((a, b) => a[1] - b[1]);
  for (const [i, j, x, y, X, Y, p, q] of list) {
    const g = ground(x, y, X, Y), h = (k) => H(p, q, k); if (g.dark > 0.9) continue;
    if (g.grass > 0.45) { // a tuft
      const thick = fbm(x * 0.5, y * 0.5, 37), n = 2 + floor(h(3) * 3 + thick * 3), tall = (3 + h(4) * 5) * (0.55 + thick) * S * 0.72, near = g.road > -0.5 ? 1.25 : 1; if (h(5) < 0.25 + thick * 0.9) for (let k = 0; k < n; k++) { const s = (k - (n - 1) / 2) / n, v = 0.74 + h(10 + k) * 0.62; blade(i + s * 5 * S, j + abs(s) * 2, s * 5 * S + (h(20 + k) - 0.5) * 3, -tall * near * (0.7 + h(30 + k) * 0.5), 0.8 * S * 0.62, [g.c[0] * v * 1.04 + 6, g.c[1] * v + 9, g.c[2] * v * 0.9]); }
      const bed = noise(x * 0.35, y * 0.35, 131); if (bed > 0.62 && h(6) < 0.1 && g.w < 0.5) { const c = [[246, 208, 74], [240, 150, 60], [250, 244, 226], [246, 208, 74], [214, 160, 236]][floor(noise(x * 0.2, y * 0.2, 133) * 4.99)]; for (let k = 0; k < 3; k++) { const a = i + (h(40 + k) - 0.5) * 12, b = j - 3 - h(50 + k) * 7; dot(a + 0.8, b + 1.2, 1.3 * S * 0.6, [40, 46, 20], 0.5); for (let e = 0; e < 5; e++) dot(a + cos(e * 1.257) * 1.1 * S * 0.6, b + sin(e * 1.257) * 0.8 * S * 0.6, 0.9 * S * 0.6, c.map((v) => v * g.sun), 0.95); dot(a, b, 0.7 * S * 0.6, [226, 140, 40], 1); } }
      if (g.w > 0.4 && h(7) < 0.5 * noise(x * 0.7, y * 0.7, 137)) { const c = [[132, 76, 36], [150, 104, 44], [96, 62, 38]][floor(h(8) * 3)]; for (let k = 0; k < 3; k++) dot(i + (h(60 + k) - 0.5) * 14, j + (h(70 + k) - 0.5) * 9, 1.5, c, 0.8, 0.7); }
    } else if (!g.stone && g.river < 0 && h(3) < (g.road > 0 ? 0.13 : 0.12 * (1 - g.w))) { // pebbles
      const r = (0.8 + h(4) ** 2 * 2.4) * S * 0.6, c = ramp(STONE, h(5)).map((v, e) => mix(v, ROAD[2][e], 0.3) * (0.85 + h(6) * 0.3)); dot(i + r * 0.6, j + r * 0.35, r * 1.05, [52, 36, 24], 0.55, 0.75); dot(i, j, r, c.map((v) => v * 0.8), 1, 0.75); dot(i - r * 0.22, j - r * 0.22, r * 0.68, c.map((v) => v * 1.12), 1, 0.75);
    } else if (g.river > 0.05 && g.river < 0.9 && !g.stone && h(3) < 0.1) { const r = (1 + h(4) * 2.4) * S * 0.6; dot(i, j, r, g.c.map((v) => v * 0.72), 0.7, 0.7); dot(i - r * 0.2, j - r * 0.25, r * 0.6, g.c.map((v) => v * 1.15), 0.6, 0.7); }
  }
  const out = Buffer.alloc(W * Hh * 3); for (let i = 0; i < out.length; i++) out[i] = clamp(px[i], 0, 255); return out;
}
module.exports = { S, SZ, X0, Y0, NX, NY };
if (process.send && process.argv[2] === 'work') process.on('message', ([a, b]) => { const f = path.join(__dirname, `../build/land/${a}-${b}`); fs.writeFileSync(f + '.png', png(SZ, SZ, 2, paint(X0 + a * SZ / S, Y0 + b * SZ / S, SZ, SZ), 3)); execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', f + '.png', '--out', path.join(__dirname, `../www/land/${a}-${b}.jpg`)], { stdio: 'ignore' }); process.send([a, b]); });
else if (require.main === module) {
  const t0 = Date.now(), dir = (d) => fs.mkdirSync(path.join(__dirname, '..', d), { recursive: true }); dir('build/land'); dir('www/land');
  if (process.argv[2] === 'look') { const x = +process.argv[3] * T, y = +process.argv[4] * T, W = 1400, h = 900; fs.writeFileSync(path.join(__dirname, '../build/land.png'), png(W, h, 2, paint((x - y) * A - W / 2 / S, (x + y) * KY - h / 2 / S, W, h), 3)); console.log((Date.now() - t0) / 1000 + ' s'); }
  else {
    const jobs = []; for (let b = 0; b < NY; b++) for (let a = 0; a < NX; a++) jobs.push([a, b]); let left = jobs.length;
    for (let i = 0; i < Math.max(2, os.cpus().length - 2); i++) { const w = fork(__filename, ['work']), next = () => { const j = jobs.shift(); if (j) w.send(j); else w.disconnect(); }; w.on('message', () => { if (!--left) { fs.writeFileSync(path.join(__dirname, '../www/land/land.js'), `// Made by tools/land.js: how the pictures of the ground fit together.\nK.GROUND = ${JSON.stringify({ S, SZ, X0, Y0, NX, NY })};\n`); console.log(NX * NY + ' pictures, ' + ((Date.now() - t0) / 1000 | 0) + ' s'); } next(); }); next(); }
  }
}
