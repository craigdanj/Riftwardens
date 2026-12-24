// Plays whole matches between computer players and reports how they went.
// node test/match.js [matches] [players a side] [level of side 0] [level of side 1]
const { fork } = require('child_process'), os = require('os'), K = require('./load.js');
function play([seed, size, a, b]) {
  const ids = Object.keys(K.HEROES), rnd = (() => { let s = seed * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), deck = [...ids, ...ids].sort(() => rnd() - 0.5), pick = (n) => { const l = []; while (l.length < size) { const h = deck.shift(); if (!l.includes(h)) l.push(h); else deck.push(h); } return l; };
  const teams = [pick(), pick()], S = new K.Sim({ teams: teams.map((l, s) => l.map((hero) => ({ hero, bot: true, gold: K.LEVELS[s ? b : a].gold }))), races: ['lumen', 'vanguard'], seed }), B = new K.Bots(S, [a, b]), casts = {}, t0 = Date.now(); let bad = null;
  while (S.winner === null && S.time < 1800) { S.step(); B.step(); for (const e of S.events) if (e.e === 'cast') { const h = S.heroes.find((q) => q.id === e.id); casts[h.def.id + e.i] = (casts[h.def.id + e.i] || 0) + 1; } S.events = []; if (S.tick % 300 === 0) for (const u of S.units) if (!isFinite(u.x + u.y + u.hp)) bad = u.type + ' has a broken number'; if (bad) break; }
  return { seed, bad, min: S.time / 60, winner: S.winner, kills: S.players.map((p) => p.kills), towers: S.players.map((p) => p.towers), ms: Date.now() - t0, casts, heroes: S.heroes.map((h) => ({ id: h.def.id, side: h.owner, k: h.k, d: h.d, a: h.a, cs: h.cs, lvl: h.lvl, dealt: Math.round(h.dealt), gold: h.earned })) };
}
if (process.send) process.on('message', (j) => process.send(play(j)));
else {
  const n = +process.argv[2] || 24, size = +process.argv[3] || 3, a = process.argv[4] || 'normal', b = process.argv[5] || 'normal', limit = +process.env.LIMIT || 55, jobs = Array.from({ length: n }, (_, i) => [i + 1, size, a, b]), out = [];
  const done = () => {
    const f = (v, d = 1) => v.toFixed(d), mean = (l) => l.reduce((p, q) => p + q, 0) / Math.max(1, l.length), fin = out.filter((r) => r.winner !== null), broken = out.filter((r) => r.bad); console.log(`${n} matches ${size} v ${size}, ${a} against ${b}: side 0 won ${fin.filter((r) => r.winner === 0).length}, side 1 won ${fin.filter((r) => r.winner === 1).length}, unfinished ${n - fin.length}, broken ${broken.length}`);
    console.log(`length ${f(Math.min(...out.map((r) => r.min)))} to ${f(Math.max(...out.map((r) => r.min)))} minutes, ${f(mean(out.map((r) => r.min)))} on average; ${f(mean(out.map((r) => r.kills[0] + r.kills[1])))} kills; ${f(mean(out.map((r) => r.ms / r.min)))} ms a minute`);
    const by = {}, casts = {}; for (const r of out) { for (const [k, v] of Object.entries(r.casts)) casts[k] = (casts[k] || 0) + v; for (const h of r.heroes) { const q = by[h.id] = by[h.id] || { n: 0, w: 0, k: 0, d: 0, a: 0, cs: 0, lvl: 0, dealt: 0, gold: 0 }; q.n++; if (r.winner === h.side) q.w++; for (const k of ['k', 'd', 'a', 'cs', 'lvl', 'dealt', 'gold']) q[k] += h[k]; } }
    console.log('hero      games  won  kills deaths assists minions level  damage  gold  casts a game'); for (const [id, q] of Object.entries(by).sort((p, r) => r[1].w / r[1].n - p[1].w / p[1].n)) console.log(id.padEnd(9), String(q.n).padStart(5), (f(q.w / q.n * 100, 0) + '%').padStart(5), ...['k', 'd', 'a', 'cs', 'lvl', 'dealt', 'gold'].map((k) => f(q[k] / q.n, k === 'dealt' || k === 'gold' ? 0 : 1).padStart(7)), ' ', [0, 1, 2].map((i) => f((casts[id + i] || 0) / q.n, 0)).join(' / '));
    if (broken.length) { console.log(broken.map((r) => r.bad)); process.exitCode = 1; }
  };
  setTimeout(() => { console.log(`Stopped after ${limit} seconds with ${out.length} of ${n} matches played.`); if (out.length) done(); process.exit(1); }, limit * 1000).unref();
  for (let i = 0; i < Math.min(jobs.length, Math.max(2, os.cpus().length - 4)); i++) { const w = fork(__filename), next = () => { const j = jobs.shift(); if (j) w.send(j); else w.disconnect(); }; w.on('message', (r) => { out.push(r); if (out.length === n) done(); next(); }); w.on('exit', (c) => { if (c) { console.log('a match crashed'); process.exit(1); } }); next(); }
}
