// Decides what stands where. Everything on the map that nobody can walk through is covered by something to look at:
// woods, ruined walls, hills, ponds and the big landmarks. Small flowers and tufts grow in the open.
// Low things stand where open ground lies behind them, so that trees do not hide the fighting.
(function (K) {
  const N = K.N, T = K.TILE, H = K.hash, TAU = Math.PI * 2;
  const pick = (l, h) => l[Math.floor(h * l.length)];
  const GREAT = ['circle', 'tower', 'sleeper', 'dragon', 'arch', 'circle', 'dragon', 'sleeper'], TALL = ['elder', 'sword', 'hillfir', 'arch', 'glowcaps', 'runestone', 'hill2', 'elder', 'hillelm', 'sword', 'glowcaps', 'crystal', 'hillfir', 'elder', 'runestone', 'hill2'];
  const FIRS = ['fir', 'fir2', 'fir4', 'fir3', 'fir'], ROUND = ['elm', 'elm2', 'elm', 'maple', 'gold'], LOW = ['bush', 'boulder', 'bush2', 'boulder', 'boulder2', 'bush', 'boulder2', 'bush', 'stump', 'log', 'bush2', 'boulder'];
  K.scatter = function (map) {
    const out = [], full = new Uint8Array(N * N), wall = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 2 : map.wall[y * N + x]), s = 500;
    const put = (type, x, y, k = 1, pose = 0, low = 0) => { if (type === 'ruin') pose = (pose & 24) | ((pose + 6) & 7); out.push({ type, x: x * T, y: y * T, k, pose, low }); }; // x, y in tiles. Walls are given their way along the map; the pictures are an eighth of a turn off
    // landmarks, each with a rim of smaller things
    let g = 0, t = 0;
    for (const { x: X, y: Y, r: R, kind, k } of map.spots) {
      const x = X / T, y = Y / T, r = R / T; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - y) < r + 0.3) full[j * N + i] = 1;
      const rim = (n, q, f) => { for (let i = 0; i < n; i++) { const a = (i + H(i, k, 31) * 0.6) / n * TAU, d = q * (0.92 + H(i, k, 32) * 0.16); f(x + Math.cos(a) * d, y + Math.sin(a) * d, i, a, H(i, k + Math.round(x), 33)); } };
      if (kind === 'pond') { rim(11, r - 0.1, (a, b, i, _, h) => put(h < 0.3 ? 'boulder' : h < 0.5 ? 'boulder2' : h < 0.75 ? 'reeds' : h < 0.9 ? 'fern' : 'bush', a, b, 0.75 + h * 0.3, 0, 1)); put('lilies', x - 0.35, y + 0.25); put('lilies', x + 0.5, y - 0.4, 0.8); put(k % 2 ? 'crystal' : 'crystal3', x - r * 0.75, y - r * 0.55, 0.9); continue; }
      const type = kind === 'great' ? GREAT[g++ % GREAT.length] : TALL[t++ % TALL.length], size = { circle: 1, tower: 1.1, sleeper: 1.25, dragon: 1.3, arch: 1.15, elder: 1.3, sword: 1.15, hillfir: 1.35, hillelm: 1.35, hill2: 1.35, glowcaps: 1.3, runestone: 1.2, crystal: 1.5 }[type] || 1;
      put(type, x, y, size); rim(kind === 'great' ? 17 : 13, r - 0.1, (a, b, i, w, h) => { const back = Math.sin(w) < -0.35; put(back && h < 0.6 ? pick(FIRS, h / 0.6) : pick(['bush', 'boulder', 'boulder2', 'bush2', 'boulder', 'bush', 'ruin', 'crystal2'], H(i, k, 34)), a, b, 0.85 + h * 0.3, back ? 0 : (((Math.round((w + Math.PI / 2) / Math.PI * 8) % 8) + 8) % 8) + 16, back ? 0 : 1); });
    }
    // the old wall round each base
    for (const sd of map.sides) {
      const cx = sd === map.sides[0] ? 9.5 : N - 9.5, cy = sd === map.sides[0] ? 62.5 : N - 62.5, R = 18.5, n = Math.round(TAU * R / 2.02);
      for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, i0 = Math.floor(x), j0 = Math.floor(y); if (i0 < 0 || j0 < 0 || i0 >= N || j0 >= N || wall(i0, j0) !== 1) continue; const h = H(i, 5, s); put('ruin', x, y, 1.05, (i % 3 === 0 ? 24 : h < 0.55 ? 0 : h < 0.82 ? 8 : 16) + (((Math.round((a + Math.PI / 2) / Math.PI * 8) % 8) + 8) % 8)); }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (wall(x, y) === 1) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); full[y * N + x] = 1; if (Math.hypot(x - cx, y - cy) < 26 && Math.abs(d - R) > 0.45) put(pick(['bush', 'boulder', 'fern', 'boulder2', 'bush2', 'grass'], H(x, y, s + 2)), x + 0.5, y + 0.5, 0.7 + H(x, y, s + 3) * 0.3, 0, 1); }
    }
    // hills deep in the woods
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { let ok = H(x, y, s + 4) < 0.1; for (let j = -1; ok && j <= 1; j++) for (let i = -1; i <= 1; i++) if (wall(x + i, y + j) !== 2 || full[(y + j) * N + x + i]) { ok = false; break; } if (!ok) continue; put(pick(['hill', 'hillfir', 'hill2', 'hillelm', 'hillfir'], H(x, y, s + 5)), x + 0.5, y + 0.5, 1.3); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) full[(y + j) * N + x + i] = 1; }
    // woods, thick to the edge of the map and beyond it
    const E = 11, V = 17; // more above and below, because the view is flattened that way
    for (let y = -V; y < N + V; y++) for (let x = -E; x < N + E; x++) {
      const inside = x >= 0 && y >= 0 && x < N && y < N, h = (k) => H(x + 50, y + 50, s + k), px = x + 0.5 + (h(10) - 0.5) * 0.6, py = y + 0.5 + (h(11) - 0.5) * 0.6; if (!inside && K.landAt(x, y).river > -0.8) { if (h(12) < 0.1) put(h(13) < 0.5 ? 'boulder' : 'reeds', px, py); continue; }
      if (inside && full[y * N + x]) continue; const w = wall(x, y);
      if (!w) { // open ground: only things that nobody would bump into
        const l = K.landAt(x, y), near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => wall(x + i, y + j)); if (l.road > -0.6 || l.river > -0.6 || l.core < 7 || l.trail > 0) { if (l.river > 0.2 && l.river < 0.9 && l.road < -1 && h(12) < 0.06) put('lilies', px, py, 0.8); else if (l.river < 0 && l.river > -0.8 && l.road < -0.6 && h(12) < 0.12) put('reeds', px, py, 0.8); continue; }
        if (h(12) < (near ? 0.42 : 0.2)) put(pick(near ? ['fern', 'grass', 'grass2', 'flowers', 'grass', 'fern', 'flowers2', 'grass2', 'pebbles'] : ['grass', 'grass2', 'flowers', 'grass', 'flowers2', 'grass2', 'flowers3', 'pebbles'], h(13)), px, py, 0.75 + h(14) * 0.35, 0, 1); continue;
      }
      const behind = !wall(x, y - 1) || !wall(x - 1, y - 1) || !wall(x + 1, y - 1), behind2 = !wall(x, y - 2) || !wall(x - 1, y - 2) || !wall(x + 1, y - 2), front = !wall(x, y + 1) || !wall(x - 1, y + 1) || !wall(x + 1, y + 1);
      if (behind) { const v = h(12); if (v < 0.2) put('ruin', px, py, 0.8, 16 + (h(13) < 0.5 ? 0 : 4), 1); else if (v < 0.26) put(h(13) < 0.5 ? 'fencex' : 'fencez', px, py, 1, 0, 1); else if (v < 0.29) put('crystal2', px, py, 1, 0, 1); else { put(pick(LOW, h(13)), px, py, 1.05 + h(14) * 0.3, 0, 1); if (h(15) < 0.7) put(pick(['bush', 'fern', 'boulder2', 'bush2', 'pebbles', 'toadstools'], h(16)), x + h(17), y + h(18), 0.75, 0, 1); } continue; }
      const kind = K.noise(x * 0.16, y * 0.16, s + 20), autumn = K.noise(x * 0.21, y * 0.21, s + 21); let type = kind > 0.33 ? pick(FIRS, h(13)) : pick(ROUND, h(13) * (autumn > 0.55 ? 1 : 0.62)); if (h(15) < 0.035) type = 'deadtree'; if (front && h(16) < 0.07) type = pick(['crystal', 'runestone', 'post', 'brokenpost', 'crystal3', 'runestone2', 'lantern'], h(17));
      put(type, px, py, (behind2 ? 0.85 : 1.08) + h(14) * 0.3); if (front && h(18) < 0.45) put(pick(['bush', 'boulder', 'boulder2', 'bush2', 'bush', 'toadstools'], h(19)), x + 0.2 + h(20) * 0.6, y + 0.95, 0.7, 0, 1);
    }
    // whatever is still bare gets a bush or a rock
    const wide = { circle: 3, tower: 2.4, sleeper: 2.4, dragon: 3, arch: 2.6, hill: 2, hill2: 2, hillfir: 2, hillelm: 2, elder: 2 };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = wall(x, y); if (w && w !== 4 && !out.some((p) => Math.hypot(p.x / T - x - 0.5, p.y / T - y - 0.5) < (wide[p.type] || 1))) put(pick(['bush', 'boulder', 'bush2'], H(x, y, s + 40)), x + 0.5, y + 0.5, 1, 0, 1); }
    return out.sort((a, b) => a.y - b.y);
  };
})(globalThis.K);
