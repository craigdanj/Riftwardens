// Both sides of the arena must be the same, every lane must be open, and nothing walkable may be cut off.
const K = require('./load.js'), assert = require('assert'), N = K.N, m = K.makeMap(), L = N - 1; let n = 0;
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!!m.wall[y * N + x] !== !!m.wall[(L - y) * N + L - x]) n++;
assert(n === 0, n + ' tiles differ between the sides');
const W = N * K.TILE, swap = { top: 'bot', mid: 'mid', bot: 'top' }, [p0, p1] = m.sides, same = (a, b, what) => assert(Math.abs(a.x + b.x - W) < 0.01 && Math.abs(a.y + b.y - W) < 0.01, what + ' is not in the same place for both sides');
same(p0.core, p1.core, 'core'); same(p0.fountain, p1.fountain, 'fountain'); for (const l of K.LANES) { same(p0.lanes[l].barracks, p1.lanes[swap[l]].barracks, l + ' barracks'); p0.lanes[l].towers.forEach((t, i) => same(t, p1.lanes[swap[l]].towers[i], l + ' tower ' + i)); }
for (const s of m.sides) for (const l of K.LANES) { const p = s.lanes[l].path; for (let i = 1; i < p.length; i++) for (let t = 0; t <= 1; t += 0.01) { const x = p[i - 1].x + (p[i].x - p[i - 1].x) * t, y = p[i - 1].y + (p[i].y - p[i - 1].y) * t; assert(!m.wall[(y / K.TILE | 0) * N + (x / K.TILE | 0)], `${l} lane is blocked at ${x / K.TILE | 0},${y / K.TILE | 0}`); } }
console.log('Map: same for both sides, all lanes open,', m.wall.filter(Boolean).length, 'of', N * N, 'tiles blocked');
// Every blocked tile must have something standing on it or right beside it: nobody should be stopped by nothing.
const P = K.scatter(m), BIG = { circle: 3, tower: 2.4, sleeper: 2.4, dragon: 3, arch: 2.6, hill: 2, hill2: 2, hillfir: 2, hillelm: 2, elder: 2 }, bare = [];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = m.wall[y * N + x]; if (w && w !== 4 && !P.some((p) => Math.hypot(p.x / K.TILE - x - 0.5, p.y / K.TILE - y - 0.5) < Math.max(1.05, BIG[p.type] || 0))) bare.push([x, y]); }
assert(!bare.length, 'nothing stands on ' + bare.length + ' blocked tiles: ' + bare.slice(0, 20).join(' '));
console.log('Scenery:', P.length, 'things, no bare blocked tiles');
