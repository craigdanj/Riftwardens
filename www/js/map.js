// The arena: two bases in opposite corners, joined by three lanes, with woods between them and a river across the middle.
// It is worked out for one quarter and mirrored, so that both sides and both outer lanes are equal.
(function (K) {
  const N = K.N, L = N - 1;
  function hash(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  K.hash = hash;
  K.noise = function (x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const hyp = Math.hypot;
  const toLine = (x, y, l) => { // distance to a line of points
    let best = 1e9; for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); best = Math.min(best, hyp(x - ax - dx * t, y - ay - dy * t)); } return best;
  };
  const flip = ([x, y]) => [L - y, L - x], turn = ([x, y]) => [L - x, L - y]; // to the other outer lane, and to the other side

  const CORE = [9, 62], TOP = [[11, 54], [11, 17], [13, 13], [17, 11], [54, 11]], MID = [[14, 57], [57, 14]], BOT = TOP.map(flip);
  // As seen by side 0. For side 1 everything is turned half way round.
  const HOME = {
    core: CORE, fountain: [4.5, 66.5],
    top: { path: TOP, barracks: [8, 50], towers: [[7, 21], [7, 32], [7, 43]] },
    mid: { path: MID, barracks: [16.5, 54.5], towers: [[32.6, 42.2], [27.6, 47.2], [22.6, 52.2]] },
    bot: { path: BOT, barracks: flip([8, 50]), towers: [[7, 21], [7, 32], [7, 43]].map(flip) },
  };
  const DEF = { name: 'The Three Lanes', seed: 63, ground: [[104, 148, 56], [142, 180, 70]], tint: [150, 118, 74], rock: [122, 116, 118], top: [128, 170, 74], water: [58, 138, 158] };
  const TRAILS = [[[11, 38], [18, 42], [26, 44]], [[11, 26], [20, 30], [31, 39]], [[20, 30], [18, 42]], [[17, 17], [20, 30]]]; // paths through the woods

  K.makeMap = function () {
    const s = DEF.seed, wall = new Uint8Array(N * N), rock = new Uint8Array(N * N), lane = new Float32Array(N * N), water = new Float32Array(N * N);
    const quarter = (x, y) => { if (x > y) [x, y] = turn([x, y]); if (x + y > L) [x, y] = flip([x, y]); return [x, y]; };
    K.landAt = (px, py) => { // how much road and river there is at a point, in tiles; 1 is full
      const [x, y] = quarter(px, py), n = (K.noise(px * 0.55, py * 0.55, s + 9) - 0.5) * 1.6, d = Math.min(toLine(x, y, TOP), toLine(x, y, MID)), c = (v) => Math.max(0, Math.min(1, v)), base = hyp(x - CORE[0], y - CORE[1]);
      return { road: c((2.5 + n - d) / 0.9) * c((base - 4) / 4), river: c((2.4 + n * 0.8 - Math.abs(x - y) / 1.414) / 0.7) };
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, [a, b] = quarter(x, y), d = Math.min(toLine(a, b, TOP), toLine(a, b, MID)), base = hyp(a - CORE[0], b - CORE[1]), rough = (K.noise(a * 0.5, b * 0.5, s) - 0.5) * 2;
      const river = Math.abs(a - b) / 1.414, trail = Math.min(...TRAILS.map((l) => toLine(a, b, l)));
      if (Math.abs(base - 18.5) < 1.1 && d > 4.2) { rock[i] = wall[i] = 1; continue; } // the wall round each base, open where the lanes leave
      if (base < 18.5) { if (a < 1 || b > L - 1) wall[i] = 2; continue; }
      if (d < 4.4 + rough * 0.7 || river < 3 + rough * 0.6 || trail < 1.7 + rough * 0.4) { if (a < 1 && river > 3) wall[i] = 2; continue; }
      if (a < 2 || K.noise(a * 0.28, b * 0.28, s + 3) > 0.27) wall[i] = 2; // woods
    }
    const sides = [0, 1].map((side) => {
      const at = side ? turn : (p) => p, H = HOME, spot = (p, w, h) => { const [cx, cy] = at(p), tx = Math.round(cx + 0.5 - w / 2), ty = Math.round(cy + 0.5 - h / 2); return { tx, ty, w, h, x: (tx + w / 2) * K.TILE, y: (ty + h / 2) * K.TILE }; };
      // Lanes keep their names on the screen: side 1's top lane is side 0's bottom lane turned round.
      const lanes = {}; for (const l of K.LANES) { const from = H[side ? { top: 'bot', mid: 'mid', bot: 'top' }[l] : l]; lanes[l] = { path: from.path.map(at).map(([x, y]) => ({ x: (x + 0.5) * K.TILE, y: (y + 0.5) * K.TILE })), barracks: spot(from.barracks, 3, 3), towers: from.towers.map((p) => spot(p, 2, 2)) }; }
      const f = at(H.fountain); return { core: spot(H.core, 4, 3), fountain: { x: (f[0] + 0.5) * K.TILE, y: (f[1] + 0.5) * K.TILE }, lanes };
    });
    for (const sd of sides) for (const b of [sd.core, ...K.LANES.flatMap((l) => [sd.lanes[l].barracks, ...sd.lanes[l].towers])]) for (let y = b.ty - 1; y <= b.ty + b.h; y++) for (let x = b.tx - 1; x <= b.tx + b.w; x++) if (x >= 0 && y >= 0 && x < N && y < N) wall[y * N + x] = rock[y * N + x] = 0;
    return { id: 'arena', def: DEF, wall, rock, sides };
  };
})(globalThis.K);
