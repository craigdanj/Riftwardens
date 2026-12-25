// The computer players. They see only what their side can see and act only through cmd(), like a person.
(function (K) {
  const T = K.TILE, hyp = Math.hypot, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  // A lane as a line that can be measured: how far along a point is, and where a distance along it lies.
  function road(path) {
    const at = [0]; for (let i = 1; i < path.length; i++) at.push(at[i - 1] + hyp(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y)); const len = at[at.length - 1];
    return {
      len,
      along(x, y) { let best = 1e9, s = 0; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], dx = b.x - a.x, dy = b.y - a.y, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)), d = hyp(x - a.x - dx * t, y - a.y - dy * t); if (d < best) { best = d; s = at[i - 1] + t * (at[i] - at[i - 1]); } } this.off = best; return s; },
      point(s) { s = clamp(s, 0, len); let i = 1; while (i < path.length - 1 && at[i] < s) i++; const t = (s - at[i - 1]) / (at[i] - at[i - 1]); return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * t, y: path[i - 1].y + (path[i].y - path[i - 1].y) * t }; },
    };
  }
  const SEATS = [['mid', 'top', 'bot', 'bot', 'top'], ['mid', 'bot', 'top', 'bot', 'top']]; // who starts where; a person takes the first seat

  K.Bots = class {
    // levels: how good the bots of each side are.
    constructor(sim, levels) {
      this.sim = sim; this.roads = [0, 1].map((s) => Object.fromEntries(K.LANES.map((l) => [l, road(sim.players[s].home.lanes[l].path)]))); this.plan = [{ t: 0, lane: null }, { t: 0, lane: null }]; this.fronts = [{}, {}]; this.minds = new Map();
      for (const h of sim.heroes) if (h.bot) { const n = sim.heroes.filter((q) => q.owner === h.owner).length; this.minds.set(h.id, { lv: K.LEVELS[levels[h.owner]], lane: n === 1 ? 'mid' : SEATS[h.owner][h.seat], next: sim.rnd() * 0.5, home: false, side: sim.rnd() < 0.5 ? -1 : 1, shop: 0, jit: sim.rnd() }); }
      this.survey();
    }
    step() {
      const S = this.sim; if (S.winner !== null) return; if (S.tick % 10 === 0) this.survey();
      for (const h of S.heroes) { const m = this.minds.get(h.id); if (!m) continue; if (S.time < m.next) continue; m.next = S.time + m.lv.think * (0.75 + S.rnd() * 0.5); this.think(h, m); }
    }
    // Where the lines are in each lane, as distances from each side's own base.
    survey() {
      const S = this.sim; for (const s of [0, 1]) for (const l of K.LANES) this.fronts[s][l] = { s: 0, n: 0 };
      for (const u of S.units) if (!u.hero && u.lane) { const f = this.fronts[u.owner][u.lane], q = this.roads[u.owner][u.lane].along(u.x, u.y); f.n++; if (q > f.s) f.s = q; }
      for (const s of [0, 1]) for (const l of K.LANES) { const r = this.roads[s][l], safe = S.blds.filter((b) => b.owner === s && b.lane === l).map((b) => r.along(b.x, b.y)); this.fronts[s][l].safe = safe.length ? Math.max(...safe) : 3 * T; }
      for (const s of [0, 1]) this.lead(s);
    }
    // Later on a side moves together. Every so often it picks the lane that looks best, or the one that needs saving.
    lead(s) {
      const S = this.sim, p = this.plan[s]; if (S.time < p.t) return; p.t = S.time + 14; const left = (l) => S.blds.filter((b) => b.owner !== s && b.lane === l).length, total = K.LANES.reduce((n, l) => n + left(l), 0);
      p.lane = null; if (S.time < 400 && total > 9) return; const mine = this.fronts[s], foe = this.fronts[1 - s], danger = K.LANES.filter((l) => foe[l].n > 2 && foe[l].s > this.roads[s][l].len - Math.max(9 * T, mine[l].safe)).sort((a, b) => foe[b].s - foe[a].s)[0];
      p.save = danger || null; p.lane = danger || [...K.LANES].sort((a, b) => (left(a) * 14 * T - mine[a].s) - (left(b) * 14 * T - mine[b].s))[0];
    }

    // ---- one decision ----
    think(h, m) {
      const S = this.sim, D = h.def; while (h.pts > 0) { const i = [2, D.first, 1 - D.first].find((k) => S.canRank(h, k)); if (i === undefined || !S.cmd(h.id, { c: 'rank', i })) break; }
      if (h.dead) { this.shop(h, m); m.home = false; return; } if (S.atHome(h)) this.shop(h, m); if (h.dash || h.stunT > 0) return;
      const see = S.players[h.owner].vis, near = (t, r) => hyp(t.x - h.x, t.y - h.y) < r * T, foes = S.heroes.filter((e) => e.owner !== h.owner && !e.dead && S.canSee(h.owner, e) && near(e, 11)), pals = S.heroes.filter((e) => e.owner === h.owner && !e.dead && near(e, 9)), hp = h.hp / h.max, reach = D.w.range * T;
      const tower = S.blds.find((b) => b.owner !== h.owner && b.def.w1 && S.gap(b, h) < b.def.w1.range * T + 18), shielded = tower && S.units.some((u) => !u.hero && u.owner === h.owner && S.gap(tower, u) < tower.def.w1.range * T - 20), hot = tower && (tower.target === h.id || !shielded);
      const might = (l) => l.reduce((n, e) => n + (e.hp + e.sh) / e.max * (1 + e.lvl * 0.16 + e.items.length * 0.1), 0), odds = might(pals) / Math.max(0.01, might(foes.filter((e) => near(e, 9)))) * m.lv.nerve * (tower ? 0.62 : 1), close = foes.filter((e) => S.gap(h, e) < Math.max(reach, 4 * T));
      if (h.recall > 0) { if (foes.some((e) => near(e, 7))) S.cmd(h.id, { c: 'recall' }); else return; }
      if (this.dodge(h, m)) return;
      // go home when hurt, or with a full purse when it is quiet
      const next = this.wants(h), rich = next && h.gold >= Math.max(900, K.ITEMS[next].cost) && hp < 0.62 && !foes.length, low = hp < (foes.length ? 0.27 : 0.33) || (hp < 0.45 && foes.length > pals.length) || (h.mp < h.mpMax * 0.12 && hp < 0.5);
      const doomed = low && close.length && close.every((e) => e.hp < h.hp * 0.9); if ((low && !doomed) || rich) m.home = true; if (m.home && S.atHome(h) && hp > 0.93 && h.mp > h.mpMax * 0.8) m.home = false;
      if (m.home) { this.flee(h, m, foes); return; } if (S.atHome(h) && (hp < 0.93 || h.mp < h.mpMax * 0.7) && !this.plan[h.owner].save) return;
      if (hot && !(tower && tower.hp < tower.max * 0.12)) { const prey = close.find((e) => e.hp < h.ad * 2.5 && hp > 0.5); if (!prey) { this.back(h, 3); return; } }
      this.help(h, m, foes, pals);
      // a fight, if it looks winnable
      const prey = foes.filter((e) => S.gap(h, e) < reach + (D.w.range < 3 ? 4.5 : 2.6) * T).sort((a, b) => (a.hp + a.sh) * (1 + S.gap(h, a) / (6 * T)) - (b.hp + b.sh) * (1 + S.gap(h, b) / (6 * T)))[0];
      if (prey) {
        const deep = S.blds.some((b) => b.owner !== h.owner && b.def.w1 && S.gap(b, prey) < b.def.w1.range * T), kill = prey.hp + prey.sh < h.ad * 3 + (S.ready(h, 0) ? 90 : 0) && hp > 0.3; this.spells(h, m, prey, foes, odds, pals);
        if (h.dash) return; if ((odds > 0.92 || kill) && (!deep || (kill && hp > 0.45) || pals.length > foes.length + 1)) { this.duel(h, m, prey, reach, foes); return; }
        if (S.gap(h, prey) <= reach + 4 && (hp > 0.5 || odds > 0.7)) { this.duel(h, m, prey, reach, foes); return; } if (odds < 0.6 && S.gap(h, prey) < (prey.def.w.range + 1.6) * T) { this.back(h, 4); return; }
      }
      this.march(h, m, foes, reach, see);
    }
    // Ranged heroes keep their distance between shots, the others stick to their prey.
    duel(h, m, t, reach, foes) {
      const S = this.sim, d = S.gap(h, t); if (h.def.w.range > 3 && h.cd > 0.35 && d < reach * 0.62 && S.rnd() < m.lv.skill) { const a = Math.atan2(h.y - t.y, h.x - t.x) + m.side * 0.7; S.cmd(h.id, { c: 'move', x: h.x + Math.cos(a) * 60, y: h.y + Math.sin(a) * 60 }); return; } S.cmd(h.id, { c: 'attack', id: t.id });
    }
    lane(h, m) { const p = this.plan[h.owner]; return p.lane || m.lane; }
    back(h, tiles) { const l = this.lane(h, this.minds.get(h.id)), r = this.roads[h.owner][l], s = r.along(h.x, h.y); if (r.off > 7 * T) { const f = this.sim.players[h.owner].home.fountain, d = hyp(f.x - h.x, f.y - h.y) || 1; this.go(h, h.x + (f.x - h.x) / d * tiles * T, h.y + (f.y - h.y) / d * tiles * T); return; } const p = r.point(s - tiles * T); this.go(h, p.x, p.y); }
    go(h, x, y) { this.sim.cmd(h.id, { c: 'move', x: (Math.floor(x / T) + 0.5) * T, y: (Math.floor(y / T) + 0.5) * T }); }
    flee(h, m, foes) {
      const S = this.sim, f = S.players[h.owner].home.fountain, near = foes.filter((e) => hyp(e.x - h.x, e.y - h.y) < 8.5 * T); if (S.atHome(h)) { S.cmd(h.id, { c: 'stop' }); return; }
      if (near.length) { const d = hyp(f.x - h.x, f.y - h.y), tx = h.x + (f.x - h.x) / d * 200, ty = h.y + (f.y - h.y) / d * 200; h.def.abilities.forEach((a, i) => { if (!S.ready(h, i) || S.rnd() > m.lv.skill) return; if (a.kind === 'blink' || (a.kind === 'dash' && !a.hit)) S.cmd(h.id, { c: 'cast', i, x: tx, y: ty }); else if (a.kind === 'self' && (a.self.sh || a.self.hot || a.self.haste)) S.cmd(h.id, { c: 'cast', i }); else if (a.kind === 'ally') S.cmd(h.id, { c: 'cast', i }); else if (i < 2 && (a.kind === 'line' || (a.kind === 'zone' && !a.follow)) && a.hit && (a.hit.slow || a.hit.stun || a.hit.root) && hyp(near[0].x - h.x, near[0].y - h.y) < a.range * T) this.throwAt(h, m, i, a, near[0]); }); }
      const far = hyp(f.x - h.x, f.y - h.y) > 13 * T, quiet = !near.length && S.time - h.lastHit > 1.5 && !S.blds.some((b) => b.owner !== h.owner && b.def.w1 && S.gap(b, h) < 9 * T) && !S.units.some((u) => u.owner !== h.owner && hyp(u.x - h.x, u.y - h.y) < 6 * T); if (far && quiet) { S.cmd(h.id, { c: 'recall' }); return; }
      const l = this.lane(h, m), r = this.roads[h.owner][l], s = r.along(h.x, h.y); if (r.off < 6 * T && s > 7 * T) this.back(h, 6); else this.go(h, f.x, f.y);
    }
    // Step out of a circle that is about to go off.
    dodge(h, m) {
      const S = this.sim; for (const z of S.zones) { if (z.owner === h.owner) continue; const d = hyp(z.x - h.x, z.y - h.y); if (d > z.r + h.r || (z.wait <= 0 && z.left < 0.4)) continue; if (m.seen === z) { if (!m.quick) continue; } else { m.seen = z; m.quick = S.rnd() < m.lv.skill * 0.75; if (!m.quick) continue; } const a = d < 4 ? m.side : Math.atan2(h.y - z.y, h.x - z.x); S.cmd(h.id, { c: 'move', x: z.x + Math.cos(a) * (z.r + 34), y: z.y + Math.sin(a) * (z.r + 34) }); return true; } return false;
    }
    // Shields and healing for whoever needs them.
    help(h, m, foes, pals) {
      const S = this.sim; h.def.abilities.forEach((a, i) => { if (!a.ally || !S.ready(h, i) || S.rnd() > m.lv.skill + 0.2) return; const r = (a.range || a.radius) * T, l = pals.filter((p) => hyp(p.x - h.x, p.y - h.y) < r), worst = Math.min(...l.map((p) => p.hp / p.max)); if (a.ally.aspd ? foes.some((e) => S.gap(h, e) < 6 * T) && pals.length >= foes.length && (foes.length > 1 || foes[0].hp < foes[0].max * 0.7) : a.kind === 'nova' ? worst < 0.4 || l.filter((p) => p.hp < p.max * 0.6).length > 1 : a.ally.sh ? foes.length && l.some((p) => S.time - p.lastHit < 1.2 && p.hp < p.max * 0.85) : worst < 0.68) S.cmd(h.id, { c: 'cast', i }); });
    }
    throwAt(h, m, i, a, t) {
      const S = this.sim, d = hyp(t.x - h.x, t.y - h.y), wait = (a.v ? d / a.v : 0) + (a.delay || 0), e = m.lv.aim * T, vx = (t.x - t.px) / K.DT, vy = (t.y - t.py) / K.DT, k = m.lv.skill; return S.cmd(h.id, { c: 'cast', i, x: t.x + vx * wait * k + (S.rnd() - 0.5) * e * 2, y: t.y + vy * wait * k + (S.rnd() - 0.5) * e * 2 });
    }
    // Which abilities to use on an enemy hero.
    spells(h, m, t, foes, odds, pals) {
      const S = this.sim, d = hyp(t.x - h.x, t.y - h.y), gap = S.gap(h, t); if (S.rnd() > 0.45 + m.lv.skill * 0.55) return;
      for (const i of [2, 0, 1]) {
        const a = h.def.abilities[i]; if (!S.ready(h, i) || h.dash) continue; const v = S.value(h, i), dmg = v.hit ? v.hit.dmg * 100 / (100 + Math.max(0, v.hit.type === 'magic' ? t.ward : t.armor)) : 0, big = i === 2, worth = !big || t.hp < dmg * 1.5 || (t.hp < t.max * 0.62 && odds > 0.8) || (foes.length > 1 && pals.length > 1 && t.hp < t.max * 0.8); if (!worth) continue;
        switch (a.kind) {
          case 'line': if (d < Math.min(a.range, 13) * T * 0.92 && (a.stops !== 'any' || !this.blocked(h, t, a))) this.throwAt(h, m, i, a, t); break;
          case 'zone': if (a.follow ? gap < a.radius * T * 0.9 : d < a.range * T) this.throwAt(h, m, i, a, t); break;
          case 'cone': if (d < a.range * T * 0.88) this.throwAt(h, m, i, a, t); break;
          case 'nova': if (a.hit && d < a.radius * T * 0.92) S.cmd(h.id, { c: 'cast', i }); break;
          case 'summon': if (d < a.radius * T * 1.3) S.cmd(h.id, { c: 'cast', i }); break;
          case 'dash': if (a.hit && h.hp > h.max * 0.3 && d < (a.range + a.radius * 0.6) * T && d > (big ? 0 : h.def.w.range * T * 0.6) && (odds > 0.85 || t.hp < dmg * 1.4) && !S.blds.some((b) => b.owner !== h.owner && b.def.w1 && S.gap(b, t) < b.def.w1.range * T && t.hp > dmg)) this.throwAt(h, m, i, a, t); break;
          case 'self': if (a.self.stealth) { if (gap > 1.5 * T && gap < 7 * T && odds > 0.8) S.cmd(h.id, { c: 'cast', i }); break; } if (gap < h.def.w.range * T + (a.self.sh ? 2 : 0.5) * T && (!a.self.hot || h.hp < h.max * 0.62)) S.cmd(h.id, { c: 'cast', i }); break;
        }
      }
    }
    blocked(h, t, a) { const dx = t.x - h.x, dy = t.y - h.y, l = hyp(dx, dy) || 1; return this.sim.units.some((u) => { if (u.owner === h.owner || u === t) return false; const k = ((u.x - h.x) * dx + (u.y - h.y) * dy) / l; return k > 0 && k < l - 10 && Math.abs((u.x - h.x) * dy - (u.y - h.y) * dx) / l < u.r + a.width * T / 2; }); }

    // ---- in the lane ----
    march(h, m, foes, reach, see) {
      const S = this.sim, l = this.lane(h, m), r = this.roads[h.owner][l], mine = this.fronts[h.owner][l], foe = this.fronts[1 - h.owner][l], s = r.along(h.x, h.y), off = r.off, line = mine.n ? mine.s : 0, theirs = foe.n ? r.len - foe.s : r.len, hp = h.hp / h.max;
      if (off > 9 * T || Math.abs(line - s) > 16 * T) { const goal = Math.min(Math.max(line, mine.safe) - 2 * T, theirs - reach), p = r.point(off > 9 * T ? clamp(goal, 0, r.len) : s + clamp(goal - s, -9 * T, 9 * T)); this.go(h, p.x, p.y); return; }
      // something to hit: a building under siege, a minion about to fall, or any minion when there is time
      const b = S.blds.filter((q) => q.owner !== h.owner && S.open(q) && S.gap(h, q) < reach + 5 * T)[0], safe = b && (!b.def.w1 || S.units.filter((u) => !u.hero && u.owner === h.owner && S.gap(b, u) < b.def.w1.range * T).length >= (b.hp < b.max * 0.15 ? 0 : 1)) && b.target !== h.id;
      const near = S.units.filter((u) => u.owner !== h.owner && !u.hero && see[S.cell(u.x, u.y)] && S.gap(h, u) < reach + 3 * T), blow = (u) => h.ad * 100 / (100 + u.armor), ripe = near.filter((u) => u.hp <= blow(u) * 1.05).sort((a, q) => q.def.gold - a.def.gold)[0], soon = near.some((u) => u.hp <= blow(u) * 2.1);
      if (near.length >= 3 && h.mp > h.mpMax * 0.55) this.sweep(h, m, near);
      if (h.dash) return; if (ripe && !this.risky(h, ripe)) { S.cmd(h.id, { c: 'attack', id: ripe.id }); return; }
      if (safe && hp > 0.35) { S.cmd(h.id, { c: 'attack', id: b.id }); const i = h.def.abilities.findIndex((a, k) => a.kind === 'summon' && S.ready(h, k)); if (i >= 0 && this.plan[h.owner].lane) S.cmd(h.id, { c: 'cast', i }); return; }
      const push = this.plan[h.owner].lane || S.time > 300 || !foes.length; if (near.length && (push || !soon || S.rnd() > m.lv.last)) { const t = near.sort((a, q) => S.gap(h, a) + a.hp * 0.15 - S.gap(h, q) - q.hp * 0.15)[0]; if (!this.risky(h, t)) { S.cmd(h.id, { c: 'attack', id: t.id }); return; } }
      // otherwise stand a little behind the front
      let goal = Math.min(line - (h.def.w.range > 3 ? 1.6 : 0.5) * T, theirs - reach * 0.85); if (!mine.n) goal = mine.safe - T; const t = S.blds.find((q) => q.owner !== h.owner && q.def.w1 && S.gap(q, r.point(goal)) < (q.def.w1.range + 0.8) * T && !S.units.some((u) => !u.hero && u.owner === h.owner && S.gap(q, u) < q.def.w1.range * T)); if (t) goal -= 3.5 * T;
      const p = r.point(goal), w = (m.jit - 0.5) * 3 * T + Math.sin(S.time * 0.6 + m.jit * 9) * 18; this.go(h, p.x + w * 0.7 * m.side, p.y - w * 0.7 * m.side);
    }
    // Would going for this one mean walking under a tower that is free to shoot?
    risky(h, u) { const S = this.sim; return S.blds.some((b) => b.owner !== h.owner && b.def.w1 && S.gap(b, u) < b.def.w1.range * T + 10 && (h.def.w.range < 3 || S.gap(b, h) < b.def.w1.range * T + 20) && S.units.filter((q) => !q.hero && q.owner === h.owner && S.gap(b, q) < b.def.w1.range * T).length < 2); }
    sweep(h, m, near) {
      const S = this.sim; for (const i of [0, 1]) { const a = h.def.abilities[i]; if (!a.hit || !S.ready(h, i) || S.rnd() > 0.5) continue; const c = near.reduce((p, u) => ({ x: p.x + u.x / near.length, y: p.y + u.y / near.length }), { x: 0, y: 0 }), d = hyp(c.x - h.x, c.y - h.y); if (((a.kind === 'zone' && !a.follow) || (a.kind === 'line' && (a.stops === 'none' || a.bounce))) && d < a.range * T) S.cmd(h.id, { c: 'cast', i, x: c.x, y: c.y }); else if (a.kind === 'cone' && d < a.range * T * 0.8) S.cmd(h.id, { c: 'cast', i, x: c.x, y: c.y }); else if ((a.kind === 'nova' || a.follow) && d < a.radius * T * 0.7) S.cmd(h.id, { c: 'cast', i }); }
    }

    // ---- shopping ----
    wants(h) { if (h.items.length >= K.SLOTS) return null; const have = [...h.items]; for (const id of h.def.build) { const i = have.indexOf(id); if (i >= 0) have.splice(i, 1); else return id; } return null; }
    shop(h, m) { for (let n = 0; n < 6; n++) { const id = this.wants(h); if (!id || !this.sim.cmd(h.id, { c: 'buy', item: id })) return; } }
  };
})(globalThis.K);
