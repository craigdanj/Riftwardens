// Prints the map as text: # rock, t trees, . road, ~ river, 0-2 towers, B barracks, C core, F fountain.
const K = require('./load.js'), N = K.N, m = K.makeMap(), g = [];
for (let y = 0; y < N; y++) { g.push([]); for (let x = 0; x < N; x++) { const l = K.landAt(x, y), w = m.wall[y * N + x]; g[y].push(w === 1 ? '#' : w ? 't' : l.river > 0.5 ? '~' : l.road > 0.5 ? '.' : ' '); } }
const put = (b, c) => { for (let y = b.ty; y < b.ty + b.h; y++) for (let x = b.tx; x < b.tx + b.w; x++) g[y][x] = c; };
for (const s of m.sides) { put(s.core, 'C'); g[s.fountain.y / K.TILE | 0][s.fountain.x / K.TILE | 0] = 'F'; for (const l of K.LANES) { put(s.lanes[l].barracks, 'B'); s.lanes[l].towers.forEach((t, i) => put(t, i)); } }
console.log(g.map((r) => r.join('')).join('\n'));
