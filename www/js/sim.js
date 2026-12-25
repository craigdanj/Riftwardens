// The match itself. No drawing or input here: the player and the bots both act only through cmd().
(function (K) {
  const N = K.N, T = K.TILE, DT = K.DT, W = N * T, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FIRST = 10, GAP = 26, FOUNTAIN = 5.5 * T, RECALL = 5; // seconds before the first wave, between waves; reach of the fountain; seconds to recall
  const rectDist = K.rectDist = (e, x, y) => hyp(Math.max(e.tx * T - x, 0, x - (e.tx + e.w) * T), Math.max(e.ty * T - y, 0, y - (e.ty + e.h) * T));
  const at = (pair, n) => (Array.isArray(pair) ? pair[0] + pair[1] * n : pair || 0);

  K.Sim = class {
    // teams: two lists of { hero, name, bot }. races: whose buildings each side has.
    constructor({ teams, races, seed = 1 }) {
      this.map = K.makeMap(); this.nav = new K.Nav(this.map.wall); this.tick = 0; this.time = 0; this.seed = seed; this.nextId = 1; this.winner = null;
      this.ents = new Map(); this.units = []; this.blds = []; this.shots = []; this.bolts = []; this.zones = []; this.events = []; this.heroes = []; this.wave = 0; this.nextWave = FIRST;
      this.players = [0, 1].map((id) => ({ id, race: races[id], vis: new Uint8Array(N * N), kills: 0, towers: 0, home: this.map.sides[id] }));
      for (const p of this.players) {
        const r = K.RACES[p.race]; p.core = this.addBld(p.id, r.core, p.home.core, {});
        for (const l of K.LANES) { this.addBld(p.id, r.barracks, p.home.lanes[l].barracks, { lane: l, tier: 3 }); p.home.lanes[l].towers.forEach((s, i) => this.addBld(p.id, r.tower, s, { lane: l, tier: i })); }
      }
      teams.forEach((l, side) => l.forEach((h, i) => this.addHero(side, h, i, l.length))); this.updVision();
    }
    rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
    get(id) { return this.ents.get(id); }
    ev(e, d) { this.events.push({ e, ...d }); }

    // ---- creating and removing things ----
    addBld(side, type, s, extra) {
      const d = K.BUILDINGS[type], b = { id: this.nextId++, kind: 'bld', type, def: d, owner: side, ...s, hp: d.hp, max: d.hp, armor: d.armor, ward: d.ward, sh: 0, done: true, cd: 0, aim: side ? Math.PI * 0.75 : -Math.PI / 4, scan: 0, target: 0, heat: 0, lastHit: -99, r: Math.min(d.w, d.h) * T / 2, ...extra };
      this.ents.set(b.id, b); this.blds.push(b); this.nav.block(b, 1); return b;
    }
    base(def, side, x, y) {
      return { id: this.nextId++, kind: 'unit', type: def.art, def, owner: side, x, y, px: x, py: y, r: def.r, dir: side ? 2.4 : -0.8, aim: side ? 2.4 : -0.8, cd: 0, target: 0, scan: this.rnd() * 0.3, moving: false, lastHit: -99, shotT: -9, wp: null, wpT: 0, stuck: 0,
        sh: 0, shields: [], buffs: [], stunT: 0, rootT: 0, slowT: 0, slowK: 0, burnT: 0, burnD: 0, burnBy: 0, poisT: 0, poisN: 0, poisD: 0, poisBy: 0, weakT: 0, hideT: 0, foundT: 0, found: true };
    }
    addMinion(side, type, x, y, k = 1, extra = {}) {
      const d = K.UNITS[type], m = this.time / 60, u = this.base(d, side, x, y); u.max = u.hp = Math.round(d.hp * (1 + 0.085 * m + (m > 12 ? (m - 12) * 0.15 : 0)) * k); u.ad = d.w.dmg * (1 + 0.075 * m + (m > 12 ? (m - 12) * 0.15 : 0)) * k; u.armor = d.armor + m; u.ward = d.ward + m; u.step = 0;
      Object.assign(u, extra); this.ents.set(u.id, u); this.units.push(u); return u;
    }
    addHero(side, { hero, name, bot, gold = 1 }, i, of) {
      const d = K.HEROES[hero], f = this.players[side].home.fountain, a = i / of * 6.28, h = this.base(d, side, f.x + Math.cos(a) * 34, f.y + Math.sin(a) * 34);
      Object.assign(h, { hero: true, name: name || d.name, bot: !!bot, seat: i, lvl: 1, xp: 0, gold: 500, earned: 0, rate: gold, ranks: [0, 0, 0], pts: 1, cds: [0, 0, 0], cdm: [1, 1, 1], items: [], k: 0, d: 0, a: 0, cs: 0, dealt: 0, streak: 0, dead: false, back: 0, recall: 0, hurtBy: new Map(), harass: -9, way: null, order: null, atk: false, hits: 0, echo: false, lock: 0, dash: null });
      this.calc(h); h.hp = h.max; h.mp = h.mpMax; this.ents.set(h.id, h); this.units.push(h); this.heroes.push(h); return h;
    }
    // Work out a hero's numbers from the level and the items.
    calc(h) {
      const d = h.def, n = h.lvl - 1, st = { hp: 0, mp: 0, ad: 0, ap: 0, armor: 0, ward: 0, regen: 0, mregen: 0, aspd: 1 + n * 0.022, leech: 0, cdr: 0, speed: d.speed };
      for (const k of ['hp', 'mp', 'ad', 'armor', 'ward', 'regen', 'mregen']) st[k] = at(d[k], n);
      for (const id of h.items) for (const [k, v] of Object.entries(K.ITEMS[id].st)) st[k] += v;
      st.cdr = Math.min(0.4, st.cdr); const was = h.max, wasM = h.mpMax; h.st = st; h.max = Math.round(st.hp); h.mpMax = Math.round(st.mp); h.armor = st.armor; h.ward = st.ward; h.ad = st.ad;
      if (was && !h.dead) { h.hp = Math.min(h.max, h.hp + Math.max(0, h.max - was)); h.mp = Math.min(h.mpMax, h.mp + Math.max(0, h.mpMax - wasM)); }
    }
    buff(u, k, v, t) { if (!v) return; const was = u.buffs.find((b) => b.k === k && b.v === v); if (was) was.t = Math.max(was.t, t); else u.buffs.push({ k, v, t }); }
    sum(u, k) { let n = 0; for (const b of u.buffs) if (b.k === k) n += b.v; return n; }
    speed(u) { return (u.hero ? u.st.speed : u.def.speed) * (1 + this.sum(u, 'haste')) * (u.scent ? 1.15 : 1) * (u.slowT > 0 ? 1 - u.slowK : 1); }
    aspd(u) { return u.hero ? u.st.aspd + this.sum(u, 'aspd') : 1; }
    shield(u, v, t) { u.shields.push({ v, t }); u.sh += v; }
    heal(u, v) { if (u.dead) return; const n = Math.min(v, u.max - u.hp); u.hp += n; if (v > 12 && u.hero) this.ev('heal', { x: u.x, y: u.y, n: Math.round(v), id: u.id }); }

    // ---- questions ----
    cell(x, y) { return clamp(Math.floor(y / T), 0, N - 1) * N + clamp(Math.floor(x / T), 0, N - 1); }
    // Buildings can always be seen. Units only when somebody of that side is near.
    // A hero in hiding is seen only from close by, by towers, or for a moment after being hurt.
    hidden(side, e) { return e.hideT > 0 && !e.found && e.owner !== side; }
    canSee(side, e) { return e.owner === side || !this.hidden(side, e) && ( e.kind === 'bld' || !!this.players[side].vis[this.cell(e.x, e.y)]); }
    gap(u, t) { return (t.kind === 'unit' ? hyp(t.x - u.x, t.y - u.y) - t.r : rectDist(t, u.x, u.y)) - (u.kind === 'unit' ? u.r : 0); }
    // Buildings fall in order: a tower once the one before it is gone, the barracks after the last tower, the core after any barracks.
    open(b) { return b.role === 'core' || b.tier === undefined ? !!this.players[b.owner].cracked : !this.blds.some((q) => q.owner === b.owner && q.lane === b.lane && q.tier < b.tier); }
    range(u) { return (u.kind === 'bld' ? u.def.w1 : u.def.w).range * T; }
    foes(side, x, y, r, f) { const out = []; for (const u of this.units) if (u.owner !== side && !(f && !f(u)) && hyp(u.x - x, u.y - y) - u.r <= r) out.push(u); return out; }
    friends(side, x, y, r) { return this.heroes.filter((h) => h.owner === side && !h.dead && hyp(h.x - x, h.y - y) <= r); }
    atHome(h) { const f = this.players[h.owner].home.fountain; return hyp(h.x - f.x, h.y - f.y) < FOUNTAIN; }
    ready(h, i) { return h.ranks[i] > 0 && h.cds[i] <= 0 && h.mp >= this.cost(h, i); }
    cost(h, i) { return at(h.def.abilities[i].cost, Math.max(0, h.ranks[i] - 1)); }
    // An ability can be raised if a point is left: the first two up to 5, the big one to 2, from levels 5 and 10.
    canRank(h, i) { return h.pts > 0 && (i < 2 ? h.ranks[i] < Math.min(5, Math.ceil(h.lvl / 2)) : h.ranks[2] < (h.lvl >= 10 ? 2 : h.lvl >= 5 ? 1 : 0)); }

    // ---- commands ----
    // c.c is what to do: dir (walk in direction x, y; none to stop), move, attack, atk (hold the attack button), cast, rank, buy, sell, recall, stop.
    cmd(id, c) {
      const h = this.heroes.find((q) => q.id === id); if (!h || (h.dead && !['rank', 'buy', 'sell'].includes(c.c))) return false; // the fallen can still shop and improve abilities
      switch (c.c) {
        case 'dir': h.way = c.x || c.y ? { x: c.x, y: c.y } : null; if (h.way) { h.order = null; h.recall = 0; } return true;
        case 'move': h.order = { t: 'move', x: clamp(c.x, 16, W - 16), y: clamp(c.y, 16, W - 16) }; h.target = 0; h.wpT = 0; h.recall = 0; return true;
        case 'attack': h.order = { t: 'attack', id: c.id }; h.target = c.id; h.recall = 0; return true;
        case 'atk': if (c.on && !h.atk) { h.scan = 0; h.recall = 0; if (h.order && h.order.t === 'move') h.order = null; } h.atk = !!c.on; return true;
        case 'stop': h.order = null; h.way = null; h.target = 0; return true;
        case 'cast': return this.cast(h, c.i, c.x, c.y, c.aimed);
        case 'rank': if (!this.canRank(h, c.i)) return false; h.ranks[c.i]++; h.pts--; this.ev('rank', { id, i: c.i }); return true;
        case 'buy': {
          const d = K.ITEMS[c.item]; if (!d || !(h.dead || this.atHome(h)) || h.gold < d.cost || h.items.length >= K.SLOTS || (d.one && h.items.includes(c.item))) return false;
          h.gold -= d.cost; h.items.push(c.item); this.calc(h); this.ev('buy', { id, item: c.item }); return true;
        }
        case 'sell': { const it = h.items[c.i]; if (!it || !(h.dead || this.atHome(h))) return false; h.items.splice(c.i, 1); h.gold += Math.round(K.ITEMS[it].cost * 0.6); this.calc(h); h.hp = Math.min(h.hp, h.max); h.mp = Math.min(h.mp, h.mpMax); return true; }
        case 'recall': if (h.dead || h.stunT > 0 || h.dash) return false; if (h.recall > 0) { h.recall = 0; return true; } h.way = h.order = null; h.atk = false; h.target = 0; h.recall = RECALL; this.ev('recall', { id, x: h.x, y: h.y }); return true;
      }
      return false;
    }

    // ---- abilities ----
    // What an ability does right now for this hero, as plain numbers.
    value(h, i, rank = h.ranks[i]) {
      const a = h.def.abilities[i], n = Math.max(0, rank - 1), v = { cd: at(a.cd, n) * (1 - h.st.cdr), cost: at(a.cost, n) };
      if (a.hit) { const q = a.hit; v.hit = { ...q, dmg: at(q.dmg, n) + (q.ad || 0) * h.st.ad + (q.ap || 0) * h.st.ap }; if (q.burn) v.hit.burn = [q.burn[0] + q.burn[0] * 0.4 * n + h.st.ap * 0.08, q.burn[1]]; if (q.poison) v.hit.poison = [q.poison[0] * (1 + 0.35 * n) + h.st.ap * 0.03, q.poison[1], q.poison[2]]; }
      if (a.self) { const s = a.self; v.self = { ...s, aspd: at(s.aspd, n), stealth: at(s.stealth, n), sh: s.sh ? at(s.sh, n) + (s.shHp || 0) * h.max + h.st.ap * 0.4 : 0, hot: s.hot ? at(s.hot, n) + (s.hotMissing || 0) * (h.max - h.hp) + h.st.ap * 0.4 : 0 }; }
      if (a.ally) { const s = a.ally, p = (s.ap || 0) * h.st.ap; v.ally = { ...s, sh: s.sh ? at(s.sh, n) + p : 0, heal: s.heal ? at(s.heal, n) + p : 0 }; }
      if (a.count) v.count = at(a.count, n); if (a.bounce) v.bounce = 1 + Math.floor(n / 2); return v;
    }
    // Abilities can't be fired at buildings, except helpers that are called up to fight them. True when a building is what this
    // would hit, and no enemy hero or helper in sight is in its way. Leaps and long shots are refused only when pointed right at one.
    atWall(h, a, dir, tx, ty, aimed) {
      if (!a.hit || a.follow || a.kind === 'summon') return false; const c = Math.cos(dir), s = Math.sin(dir), R = (a.range || 0) * T, r = (a.radius || 0) * T, spot = a.kind === 'dash' || (a.stops === 'hero' && aimed);
      const foe = this.units.some((u) => {
        if (u.owner === h.owner || !this.canSee(h.owner, u)) return false; const dx = u.x - h.x, dy = u.y - h.y, k = dx * c + dy * s, off = Math.abs(dx * s - dy * c), near = u.r + T; // a tile to spare: the aim may lead a walking target
        if (a.kind === 'nova') return hyp(dx, dy) - u.r <= r; if (a.kind === 'zone' || a.kind === 'dash') return hyp(u.x - tx, u.y - ty) <= r + near; if (a.kind === 'cone') return hyp(dx, dy) - u.r <= R && Math.abs(Math.atan2(-dx * s + dy * c, k)) < a.arc / 2 + 0.3; return k > 0 && k <= R + near && off <= a.width * T / 2 + near;
      }); if (foe) return false;
      return this.blds.some((b) => { if (b.owner === h.owner) return false; if (spot) return rectDist(b, tx, ty) <= T * 0.5; if (a.kind === 'nova') return rectDist(b, h.x, h.y) <= r; if (a.kind === 'zone') return rectDist(b, tx, ty) <= r; for (let d = 0; d <= Math.min(R, 10 * T); d += 12) if (rectDist(b, h.x + c * d, h.y + s * d) <= (a.width || 0.5) * T / 2) return true; return false; });
    }
    cast(h, i, x, y, aimed) {
      const a = h.def.abilities[i]; if (!a || h.dead || h.stunT > 0 || h.dash || !this.ready(h, i) || (h.rootT > 0 && (a.kind === 'dash' || a.kind === 'blink'))) return false;
      if (x === undefined) { x = h.x + Math.cos(h.dir) * 100; y = h.y + Math.sin(h.dir) * 100; }
      const v = this.value(h, i), dx = x - h.x, dy = y - h.y, d = hyp(dx, dy), dir = d > 1 ? Math.atan2(dy, dx) : h.dir, reach = Math.min(d, (a.range || 0) * T), tx = h.x + Math.cos(dir) * reach, ty = h.y + Math.sin(dir) * reach; let to = null; if (this.atWall(h, a, dir, tx, ty, aimed)) { this.ev('wall', { id: h.id }); return false; }
      if (a.kind === 'ally') {
        const l = this.friends(h.owner, h.x, h.y, a.range * T); // the friend pointed at, or else the most hurt one
        to = l.sort((p, q) => (aimed ? hyp(p.x - x, p.y - y) - hyp(q.x - x, q.y - y) : p.hp / p.max - q.hp / q.max))[0]; if (!to) return false;
      }
      h.mp -= v.cost; h.cds[i] = h.cdm[i] = v.cd; h.recall = 0; h.echo = true; h.hideT = 0; if (a.kind !== 'self' && !a.follow && a.kind !== 'ally') { h.dir = h.aim = dir; h.lock = 0.18; } h.shotT = this.time;
      this.ev('cast', { id: h.id, i, kind: a.kind, fx: a.fx, x: h.x, y: h.y, tx, ty, a: dir, owner: h.owner, big: i === 2, arc: a.arc, range: (a.range || 0) * T, r: (a.radius || 0) * T, to: to && to.id });
      if (v.self) this.give(h, v.self);
      switch (a.kind) {
        case 'line': for (const o of a.twin ? [-a.twin, a.twin] : [0]) this.bolts.push({ x: h.x, y: h.y, px: h.x, py: h.y, dx: Math.cos(dir + o), dy: Math.sin(dir + o), v: a.v, bounce: v.bounce || 0, left: a.range * T, w: a.width * T / 2, hit: v.hit, src: h.id, owner: h.owner, fx: a.fx, stops: a.stops, splash: a.splash, shake: a.shake, done: new Set() }); break;
        case 'zone': this.zones.push({ x: a.follow ? h.x : tx, y: a.follow ? h.y : ty, r: a.radius * T, wait: a.delay, delay: a.delay, dur: a.dur || 0, left: a.dur || 0, every: a.every, tickT: 0, hit: v.hit, src: h.id, owner: h.owner, fx: a.fx, follow: a.follow, shake: a.shake }); break;
        case 'nova': this.nova(h, h.x, h.y, a.radius * T, v.hit, v.ally, a.fx, a.shake); break;
        case 'cone': for (const t of this.foes(h.owner, h.x, h.y, a.range * T)) { const q = Math.atan2(t.y - h.y, t.x - h.x) - dir; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < a.arc / 2 + t.r / Math.max(20, hyp(t.x - h.x, t.y - h.y))) this.strike(t, v.hit, h); } break;
        case 'dash': { const p = this.nav.reachable(h.x, h.y, tx, ty); h.dash = { x: p.x, y: p.y, x0: h.x, y0: h.y, d0: Math.max(1, hyp(p.x - h.x, p.y - h.y)), v: a.v, r: a.radius * T, hit: v.hit, fx: a.fx, shake: a.shake }; h.order = null; break; }
        case 'blink': { const p = this.nav.reachable(h.x, h.y, tx, ty); this.ev('blink', { x: h.x, y: h.y, tx: p.x, ty: p.y, owner: h.owner }); h.x = h.px = p.x; h.y = h.py = p.y; h.order = null; h.wpT = 0; break; }
        case 'ally': this.give(to, v.ally); this.ev('aid', { x: h.x, y: h.y, tx: to.x, ty: to.y, heal: !!v.ally.heal, owner: h.owner }); break;
        case 'summon': this.nova(h, h.x, h.y, a.radius * T, v.hit, null, a.fx, a.shake);
          for (let k = 0; k < v.count; k++) { const q = k / v.count * 6.28, p = this.nav.nearestFree(h.x + Math.cos(q) * 44, h.y + Math.sin(q) * 44); this.addMinion(h.owner, 'mite', p.x, p.y, 1 + h.lvl * 0.07 + h.st.ap * 0.003, { life: a.life, boss: h.id }); } break;
      }
      return true;
    }
    give(u, s) { if (s.stealth) { u.hideT = s.stealth; u.found = false; u.foundT = 0; } if (s.sh) this.shield(u, s.sh, s.dur); if (s.heal) this.heal(u, s.heal); if (s.hot) u.buffs.push({ k: 'hot', v: s.hot / s.dur, t: s.dur }); for (const k of ['haste', 'aspd', 'leech']) this.buff(u, k, s[k], s.dur); }
    nova(h, x, y, r, hit, ally, fx, shake) {
      this.ev('nova', { x, y, r, fx, owner: h.owner, shake }); if (hit) for (const t of this.foes(h.owner, x, y, r)) this.strike(t, hit, h); if (ally) for (const f of this.friends(h.owner, x, y, r)) this.give(f, ally);
    }
    // An ability's effect on one enemy.
    strike(t, q, src) {
      if (t.dead) return; const n = this.hurt(t, q.dmg + (q.missing ? q.missing * (t.max - t.hp) : 0), q.type, src, 'ability'); if (q.drain && !src.dead) src.hp = Math.min(src.max, src.hp + n * q.drain * (t.hero ? 1 : 0.4)); if (t.dead) return;
      if (q.poison) this.poison(t, q.poison, src); if (src.def.passive.id === 'dazzle' && t.kind === 'unit') t.weakT = 3;
      if (q.slow) this.slow(t, q.slow[0], q.slow[1]); if (q.root) t.rootT = Math.max(t.rootT, q.root); if (q.burn) this.burn(t, q.burn[0], q.burn[1], src);
      if (q.stun) { t.stunT = Math.max(t.stunT, q.stun); if (t.hero) t.recall = 0; }
    }
    slow(t, k, s) { if (t.kind !== 'unit') return; t.slowK = t.slowT > 0 ? Math.max(t.slowK, k) : k; t.slowT = Math.max(t.slowT, s); }
    poison(t, [d, s, k], src) { if (t.kind !== 'unit') return; const on = t.poisT > 0; t.poisN = Math.min(5, (on ? t.poisN : 0) + k); t.poisD = on ? Math.max(t.poisD, d) : d; t.poisT = Math.max(on ? t.poisT : 0, s); t.poisBy = src.id; }
    burn(t, d, s, src) { if (t.kind !== 'unit') return; t.burnD = t.burnT > 0 ? Math.max(t.burnD, d) : d; t.burnT = Math.max(t.burnT, s); t.burnBy = src.id; }

    // ---- damage ----
    hurt(t, n, type, src, how) {
      if (t.dead || this.winner !== null || !(n > 0)) return 0;
      if (t.kind === 'bld' && !this.open(t)) return 0;
      const def = type === 'magic' ? t.ward : type === 'phys' ? t.armor : 0; if (src && src.weakT > 0) n *= 0.85; if (t.hideT > 0) t.foundT = 1; let d = n * 100 / (100 + Math.max(0, def)); const total = d;
      for (const s of t.shields || []) { const q = Math.min(s.v, d); s.v -= q; d -= q; t.sh -= q; if (d <= 0) break; }
      t.hp -= d; t.lastHit = this.time;
      if (src && src.hero) {
        src.dealt += t.hero ? total : 0; if (t.hero) { t.hurtBy.set(src.id, this.time); src.harass = this.time; } const l = how === 'attack' ? src.st.leech + this.sum(src, 'leech') : 0; if (l) src.hp = Math.min(src.max, src.hp + total * l);
      }
      if (t.hero) { t.recall = 0; t.hitBy = src ? src.id : 0; }
      if (how !== 'burn' || t.hero) this.ev('dmg', { x: t.x, y: t.y, n: Math.round(total), type, id: t.id, src: src ? src.id : 0 });
      if (t.hp <= 0) this.kill(t, src); return total;
    }
    earn(h, gold, why) { gold = Math.round(gold * h.rate); h.gold += gold; h.earned += gold; if (why) this.ev('gold', { id: h.id, n: gold, x: h.x, y: h.y }); }
    learn(h, xp) {
      if (h.lvl >= K.MAX_LEVEL) return; h.xp += xp;
      while (h.lvl < K.MAX_LEVEL && h.xp >= K.xpFor(h.lvl)) { h.xp -= K.xpFor(h.lvl); h.lvl++; h.pts++; this.calc(h); this.ev('level', { id: h.id, x: h.x, y: h.y }); }
      if (h.lvl >= K.MAX_LEVEL) h.xp = 0;
    }
    kill(t, src) {
      t.dead = true; t.hp = 0; this.ents.delete(t.id); const side = 1 - t.owner, near = this.heroes.filter((h) => h.owner === side && !h.dead && hyp(h.x - t.x, h.y - t.y) < 9 * T), share = near.length ? 1 / near.length ** 0.7 : 0;
      for (const h of near) if (h.def.passive.id === 'harvest' && t.kind === 'unit') { h.mp = Math.min(h.mpMax, h.mp + h.mpMax * (t.hero ? 0.2 : 0.015)); h.hp = Math.min(h.max, h.hp + h.max * (t.hero ? 0.15 : 0.01)); }
      if (t.kind === 'bld') {
        this.blds.splice(this.blds.indexOf(t), 1); this.nav.block(t, -1); this.ev('die', { type: t.type, bld: true, x: t.x, y: t.y, r: t.r, w: t.w, h: t.h, owner: t.owner, living: !!t.def.living });
        if (t.def.role === 'core') { this.winner = side; this.ev('over', { winner: side }); return; }
        if (t.def.role === 'barracks') this.players[t.owner].cracked = true; else this.players[side].towers++;
        for (const h of this.heroes) if (h.owner === side) { this.earn(h, 110 + (near.includes(h) ? 90 : 0), true); this.learn(h, 60); }
        this.ev('fell', { owner: t.owner, role: t.def.role, lane: t.lane, x: t.x, y: t.y, by: src && src.hero ? src.id : 0 }); return;
      }
      this.units.splice(this.units.indexOf(t), 1); this.ev('die', { type: t.type, x: t.x, y: t.y, r: t.r, owner: t.owner, living: !!t.def.living, hero: !!t.hero });
      if (!t.hero) { if (src && src.hero && src.owner === side) { this.earn(src, t.def.gold, true); src.cs++; } else for (const h of near) this.earn(h, t.def.gold * 0.3); for (const h of near) this.learn(h, t.def.xp * (1 + this.time / 1500) * share); return; }
      // A hero: whoever hurt them lately gets the credit.
      const lately = [...t.hurtBy].filter(([, s]) => this.time - s < 9).sort((a, b) => b[1] - a[1]).map(([id]) => this.heroes.find((h) => h.id === id)).filter(Boolean), by = src && src.hero && src.owner === side ? src : lately[0] || null, help = lately.filter((h) => h !== by);
      t.d++; this.players[side].kills++; t.recall = 0; t.dash = null; t.order = t.way = null; t.atk = false; t.target = 0; t.shields = []; t.sh = 0; t.buffs = []; t.stunT = t.rootT = t.slowT = t.burnT = t.poisT = t.weakT = t.hideT = 0; t.hurtBy.clear(); t.back = 5 + t.lvl * 1.9 + Math.min(12, this.time / 60); t.backAll = t.back;
      const first = !this.blood; if (by) { this.blood = true; by.k++; by.streak++; this.earn(by, 210 + 12 * t.lvl + Math.min(240, t.streak * 45) + (first ? 100 : 0), true); for (const h of help) { h.a++; this.earn(h, 110, true); } }
      for (const h of near) this.learn(h, (80 + 42 * t.lvl) * (near.length > 1 ? 1.25 / near.length : 1));
      this.ev('slain', { id: t.id, by: by ? by.id : 0, help: help.map((h) => h.id), first: first && !!by, streak: by ? by.streak : 0, ended: t.streak, x: t.x, y: t.y }); t.streak = 0;
    }

    // ---- moving ----
    turn(u, a, rate = 12) { let d = a - u.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); u.dir += clamp(d, -rate * DT, rate * DT); }
    // One step towards (x, y). rect is set when the goal is a solid thing. Returns true on arrival.
    steer(u, x, y, stop = 3, rect = null) {
      const d = rect ? rectDist(rect, u.x, u.y) - u.r : hyp(x - u.x, y - u.y); if (d <= stop) { u.stuck = 0; return true; } if (u.rootT > 0) return false;
      u.wpT -= DT;
      if (u.wpT <= 0 || !u.wp || hyp(u.wp.x - u.x, u.wp.y - u.y) < 5) {
        u.wpT = 0.2 + this.rnd() * 0.1; let ex = x, ey = y;
        if (rect) { ex = clamp(u.x, rect.tx * T + 4, (rect.tx + rect.w) * T - 4); ey = clamp(u.y, rect.ty * T + 4, (rect.ty + rect.h) * T - 4); }
        if (hyp(ex - u.x, ey - u.y) < 900 && this.nav.clear(u.x, u.y, ex, ey, rect)) u.wp = { x: ex, y: ey };
        else { let r = rect; if (!r) { const g = this.nav.reachable(u.x, u.y, x, y); r = { tx: Math.floor(g.x / T), ty: Math.floor(g.y / T), w: 1, h: 1 }; if (hyp(g.x - u.x, g.y - u.y) < 6) return true; } u.wp = this.nav.next(u.x, u.y, r); }
      }
      if (!u.wp) { u.stuck += DT; return u.stuck > 1.5; }
      const dx = u.wp.x - u.x, dy = u.wp.y - u.y, l = hyp(dx, dy) || 1, s = Math.min(this.speed(u) * DT, l); u.x += dx / l * s; u.y += dy / l * s; u.moving = true; this.turn(u, Math.atan2(dy, dx)); return false;
    }
    // Walk in a direction, sliding along whatever is in the way.
    stride(u, a) {
      if (u.rootT > 0) { this.turn(u, a, 16); return; } const s = this.speed(u) * DT;
      for (const o of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35]) { const c = Math.cos(a + o), q = Math.sin(a + o), k = s * Math.max(0.35, Math.cos(o)), nx = u.x + c * k, ny = u.y + q * k; if (!this.nav.freeAt(nx + c * 8, ny + q * 8) || !this.nav.freeAt(nx, ny)) continue; u.x = nx; u.y = ny; u.moving = true; break; }
      this.turn(u, a, 16);
    }

    // ---- attacking ----
    // The best target within range pixels. Minions prefer minions, towers too.
    acquire(e, range) {
      let best = null, bs = 1e9; const vis = this.players[e.owner].vis;
      for (const t of this.units) {
        if (t.owner === e.owner || Math.abs(t.x - e.x) > range + 40 || Math.abs(t.y - e.y) > range + 40 || !vis[this.cell(t.x, t.y)] || this.hidden(e.owner, t)) continue;
        const d = this.gap(e, t); if (d > range || (t.hero && e.kind === 'unit' && d > 4.5 * T)) continue; const s = d + (t.hero ? (e.kind === 'bld' ? 400 : 70) : 0) + (t.def.siege && e.kind === 'bld' ? -60 : 0); if (s < bs) { bs = s; best = t; }
      }
      if (e.kind === 'unit') for (const t of this.blds) { if (t.owner === e.owner || !this.open(t)) continue; const d = this.gap(e, t); if (d > range) continue; const s = d + 60; if (s < bs) { bs = s; best = t; } }
      return best;
    }
    // Can this be attacked at all?
    fair(e, t) { return t && !t.dead && t.owner !== e.owner && (t.kind === 'bld' ? this.open(t) : this.canSee(e.owner, t)); }
    fire(e, t) {
      const w = e.kind === 'bld' ? e.def.w1 : e.def.w, a = Math.atan2(t.y - e.y, t.x - e.x), m = e.kind === 'bld' ? 8 : e.r + 4, x = e.x + Math.cos(a) * m, y = e.y + Math.sin(a) * m; let dmg = e.kind === 'bld' ? w.dmg * (1 + Math.min(1, this.time / 900) * 0.8) : e.ad; const bonus = [];
      e.cd = w.cd / this.aspd(e); e.shotT = this.time; e.aim = a;
      if (e.kind === 'bld') { if (t.hero) { dmg *= 1 + e.heat * 0.4; e.heat = Math.min(4, e.heat + 1); } else { e.heat = 0; dmg = Math.max(dmg, t.max * (t.def.siege ? 0.2 : 0.4)); } }
      else if (w.vsBld && t.kind === 'bld') dmg *= w.vsBld;
      if (e.hero) {
        const p = e.def.passive.id; e.hits++;
        if (p === 'echo' && e.echo && t.kind === 'unit') { bonus.push({ n: 18 + 7 * e.lvl + 0.35 * e.st.ap, type: 'magic' }); e.echo = false; } if (p === 'hunger' && t.kind === 'unit' && t.hp < t.max * 0.5) dmg *= 1.2; if (p === 'wrecker' && t.kind === 'bld') dmg *= 1.25;
        if (p === 'ambush' && e.hideT > 0 && t.kind === 'unit') bonus.push({ n: 35 + 11 * e.lvl + 0.5 * e.ad, type: 'phys' }); e.hideT = 0;
      }
      const s = { x, y, px: x, py: y, tx: t.x, ty: t.y, target: t.id, v: w.proj, dmg, bonus, w, src: e.id, owner: e.owner, z0: e.kind === 'bld' ? e.def.z : 11 };
      this.ev('shot', { fx: w.fx, x, y, tx: t.x, ty: t.y, a, owner: e.owner, tr: t.r, z: s.z0, hero: !!e.hero, bld: e.kind === 'bld' }); if (w.proj) this.shots.push(s); else this.land(s, t, e);
    }
    land(s, t, e) {
      const who = e && e.kind === 'unit' ? e : null; this.hurt(t, s.dmg, 'phys', e, 'attack'); for (const b of s.bonus) this.hurt(t, b.n, b.type, e, 'bonus'); if (!who || !who.hero) return; const p = who.def.passive.id;
      if (p === 'sticky') this.slow(t, 0.2, 1.2); if (p === 'burn' && !t.dead) this.burn(t, 7 + 1.6 * who.lvl + who.st.ap * 0.1, 2, who);
      if (p === 'smash' && who.hits % 4 === 0 && t.kind === 'unit' && !t.dead) { t.stunT = Math.max(t.stunT, 0.5); if (t.hero) t.recall = 0; } if (p === 'venom' && !t.dead) this.poison(t, [3 + 0.55 * who.lvl + who.st.ap * 0.02, 4, 1], who);
      if (p === 'ricochet' && !s.hop && t.kind === 'unit') { const q = this.foes(who.owner, t.x, t.y, 4 * T, (u) => u !== t && this.canSee(who.owner, u)).sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y))[0]; if (q) this.shots.push({ ...s, x: t.x, y: t.y, px: t.x, py: t.y, tx: q.x, ty: q.y, target: q.id, dmg: s.dmg * 0.4, bonus: [], hop: true, gone: false, z0: 11 }); }
      if (p === 'splash' && who.hits % 3 === 0) { this.ev('nova', { x: t.x, y: t.y, r: 1.7 * T, fx: 'sap', owner: who.owner, small: true }); for (const q of this.foes(who.owner, t.x, t.y, 1.7 * T, (u) => u !== t)) this.hurt(q, s.dmg * 0.6, 'phys', who, 'bonus'); }
    }
    // Attack t if in range, else walk closer when chase is on. False when the target is no good.
    engage(u, t, chase) {
      if (!this.fair(u, t)) return false;
      if (this.gap(u, t) <= this.range(u)) { const a = Math.atan2(t.y - u.y, t.x - u.x); u.aim = a; if (!u.def.turret) this.turn(u, a, 18); if (u.cd <= 0) this.fire(u, t); return true; }
      if (!chase) return false; this.steer(u, t.x, t.y, 2, t.kind === 'bld' ? t : null); return true;
    }
    // What a hero's attack button goes for: heroes in reach first, then minions about to fall, then whatever is closest.
    pick(h, extra = 2 * T) {
      const r = this.range(h), vis = this.players[h.owner].vis; let best = null, bs = 1e9;
      for (const t of this.units) { if (t.owner === h.owner || !vis[this.cell(t.x, t.y)] || this.hidden(h.owner, t)) continue; const d = this.gap(h, t); if (d > r + extra) continue; const far = Math.max(0, d - r) * 4, s = t.hero ? far - 500 + t.hp / t.max * 100 : far + d * 0.5 + (t.hp <= h.ad * 100 / (100 + t.armor) ? -250 : 0) + t.hp / t.max * 40; if (s < bs) { bs = s; best = t; } }
      for (const t of this.blds) { if (t.owner === h.owner || !this.open(t)) continue; const d = this.gap(h, t); if (d > r + extra) continue; const s = Math.max(0, d - r) * 4 + 60; if (s < bs) { bs = s; best = t; } }
      return best;
    }

    // ---- per tick ----
    // Things that wear off. Returns false while the unit can't act.
    wear(u) {
      u.px = u.x; u.py = u.y; u.moving = false; u.cd -= DT; u.scan -= DT;
      for (const k of ['stunT', 'rootT', 'slowT', 'weakT', 'hideT', 'foundT']) if (u[k] > 0) u[k] -= DT;
      if (u.shields.length) { for (const s of u.shields) s.t -= DT; u.shields = u.shields.filter((s) => s.t > 0 && s.v > 0.5); u.sh = u.shields.reduce((n, s) => n + s.v, 0); }
      if (u.buffs.length) { for (const b of u.buffs) { b.t -= DT; if (b.k === 'hot') u.hp = Math.min(u.max, u.hp + b.v * DT); } u.buffs = u.buffs.filter((b) => b.t > 0); }
      if (u.burnT > 0) { u.burnT -= DT; u.burnA = (u.burnA || 0) + DT; if (u.burnA >= 0.5) { u.burnA -= 0.5; this.hurt(u, u.burnD * 0.5, 'magic', this.heroes.find((h) => h.id === u.burnBy), 'burn'); if (u.dead) return false; } }
      if (u.poisT > 0) { u.poisT -= DT; u.poisA = (u.poisA || 0) + DT; if (u.poisA >= 0.5) { u.poisA -= 0.5; this.hurt(u, u.poisD * u.poisN * 0.5, 'magic', this.heroes.find((h) => h.id === u.poisBy), 'burn'); if (u.dead) return false; } }
      if (u.life !== undefined && (u.life -= DT) <= 0) { this.kill(u); return false; }
      return u.stunT <= 0;
    }
    updMinion(u) {
      if (!this.wear(u)) return; let t = this.get(u.target);
      if (u.scan <= 0) { u.scan = 0.35; if (!t || t.kind === 'bld' || t.hero || this.gap(u, t) > this.range(u)) { const q = this.acquire(u, Math.max(this.range(u), 5.5 * T)); t = q || t; } }
      if (t && (!this.fair(u, t) || (t.hero && this.gap(u, t) > 5.5 * T))) t = null; u.target = t ? t.id : 0; if (t && this.engage(u, t, true)) return;
      if (u.boss) { const h = this.get(u.boss); if (h && hyp(h.x - u.x, h.y - u.y) > 60) this.steer(u, h.x, h.y, 50); return; }
      const path = this.players[u.owner].home.lanes[u.lane].path, foe = this.players[1 - u.owner].core;
      while (u.step < path.length && hyp(path[u.step].x - u.x, path[u.step].y - u.y) < 3 * T) u.step++;
      if (u.step < path.length) this.steer(u, path[u.step].x + u.off, path[u.step].y + u.off, 8); else this.steer(u, foe.x, foe.y, 2, foe);
    }
    updHero(h) {
      if (h.dead) { h.back -= DT; if (h.back <= 0) this.revive(h); return; }
      const p = this.players[h.owner], able = this.wear(h); if (h.dead) return; for (let i = 0; i < 3; i++) if (h.cds[i] > 0) h.cds[i] -= DT; h.lock -= DT;
      const calm = this.time - h.lastHit, id = h.def.passive.id; let regen = h.st.regen;
      if (id === 'sun' && calm > 5) regen += h.max * 0.014; if (id === 'crust' && calm > 7 && !h.shields.some((s) => s.crust)) { h.shields.push({ v: h.max * 0.1, t: 1e9, crust: true }); h.sh += h.max * 0.1; }
      if (h.hideT > 0) h.found = h.foundT > 0 || this.heroes.some((e) => e.owner !== h.owner && !e.dead && hyp(e.x - h.x, e.y - h.y) < 1.8 * T) || this.blds.some((b) => b.owner !== h.owner && b.def.w1 && this.gap(b, h) < b.def.w1.range * T);
      if (id === 'scent') h.scent = this.heroes.some((e) => e.owner !== h.owner && !e.dead && e.hp < e.max * 0.5 && hyp(e.x - h.x, e.y - h.y) < 10 * T && this.canSee(h.owner, e));
      if (this.atHome(h)) { regen += h.max * 0.14; h.mp = Math.min(h.mpMax, h.mp + h.mpMax * 0.14 * DT); } h.hp = Math.min(h.max, h.hp + regen * DT); h.mp = Math.min(h.mpMax, h.mp + h.st.mregen * DT);
      if (id === 'care' && this.tick % 30 === 0) for (const f of this.friends(h.owner, h.x, h.y, 6 * T)) f.hp = Math.min(f.max, f.hp + 3 + h.lvl * 1.1 + h.st.ap * 0.04);
      if (this.time > 15) h.gold += 1.9 * h.rate * DT;
      const o = this.players[1 - h.owner].home.fountain; if (hyp(h.x - o.x, h.y - o.y) < FOUNTAIN) { this.hurt(h, h.max * 0.5 * DT, 'true', null, 'burn'); if (h.dead) return; } // nobody sits in the other side's fountain
      if (h.dash) { this.updDash(h); return; } if (!able) return;
      if (h.recall > 0) { h.recall -= DT; if (h.recall <= 0) { h.recall = 0; const f = p.home.fountain, q = this.nav.nearestFree(f.x + (this.rnd() - 0.5) * 60, f.y + (this.rnd() - 0.5) * 60); this.ev('blink', { x: h.x, y: h.y, tx: q.x, ty: q.y, owner: h.owner }); h.x = h.px = q.x; h.y = h.py = q.y; this.ev('home', { id: h.id }); } return; }
      if (h.lock > 0) return;
      let t = this.get(h.target); if (t && !this.fair(h, t)) { t = null; h.target = 0; if (h.order && h.order.t === 'attack') h.order = null; }
      if (h.way) { // walking by hand; the attack button still fires at what is in range
        if (h.atk && h.cd <= 0) { if (!t || this.gap(h, t) > this.range(h)) t = this.pick(h, 0); if (t) { h.target = t.id; this.fire(h, t); h.dir = h.aim; h.lock = 0.1; return; } }
        this.stride(h, Math.atan2(h.way.y, h.way.x)); return;
      }
      if (h.atk) { if (!t || h.scan <= 0) { h.scan = 0.4; const q = this.pick(h, 3 * T); if (q && (!t || !t.hero || this.gap(h, t) > this.range(h))) t = q; h.target = t ? t.id : 0; } if (t) this.engage(h, t, true); return; }
      if (h.order) { if (h.order.t === 'move') { if (this.steer(h, h.order.x, h.order.y, 5)) h.order = null; } else if (!this.engage(h, t, true)) h.order = null; return; }
      // Standing still: hit whatever is in range.
      if (h.bot || this.atHome(h)) return; if ((!t || this.gap(h, t) > this.range(h)) && h.scan <= 0) { h.scan = 0.3; t = this.pick(h, 0); h.target = t ? t.id : 0; } if (t) this.engage(h, t, false);
    }
    updDash(h) {
      const q = h.dash, dx = q.x - h.x, dy = q.y - h.y, d = hyp(dx, dy), s = q.v * DT; h.dir = Math.atan2(dy, dx); if (d > s) { h.x += dx / d * s; h.y += dy / d * s; return; }
      h.x = q.x; h.y = q.y; h.dash = null; h.wpT = 0; if (q.hit) this.nova(h, h.x, h.y, q.r, q.hit, null, q.fx, q.shake);
      if (q.hit && this.foes(h.owner, h.x, h.y, q.r + T).length) { const t = this.pick(h, T); if (t) h.target = t.id; }
    }
    revive(h) { const f = this.players[h.owner].home.fountain, q = this.nav.nearestFree(f.x + (this.rnd() - 0.5) * 70, f.y + (this.rnd() - 0.5) * 70); h.dead = false; h.back = 0; h.hp = h.max; h.mp = h.mpMax; h.x = h.px = q.x; h.y = h.py = q.y; h.lastHit = -99; h.cd = 0; this.ents.set(h.id, h); this.units.push(h); this.ev('respawn', { id: h.id, x: h.x, y: h.y }); }
    updBld(b) {
      if (!b.def.w1) return; b.cd -= DT; b.scan -= DT; const r = b.def.w1.range * T; let t = this.get(b.target); if (t && (t.dead || this.gap(b, t) > r || !this.canSee(b.owner, t))) { t = null; b.heat = 0; }
      if (b.scan <= 0) { b.scan = 0.2; // a hero who hurts one of ours nearby becomes the target
        const bad = !(t && t.hero) && this.heroes.find((h) => h.owner !== b.owner && !h.dead && this.time - h.harass < 1.5 && this.gap(b, h) <= r && this.canSee(b.owner, h)); if (bad) { t = bad; b.heat = 0; } if (!t) t = this.acquire(b, r); }
      b.target = t ? t.id : 0; if (t) { b.aim = Math.atan2(t.y - b.y, t.x - b.x); if (b.cd <= 0) this.fire(b, t); }
    }
    updShots() {
      for (const s of this.shots) {
        s.px = s.x; s.py = s.y; const t = this.get(s.target); if (t) { s.tx = t.x; s.ty = t.y; } const dx = s.tx - s.x, dy = s.ty - s.y, d = hyp(dx, dy), st = s.v * DT;
        if (d > st + 4) { s.x += dx / d * st; s.y += dy / d * st; continue; } s.gone = true; this.ev('hit', { fx: s.w.fx, x: s.tx, y: s.ty }); if (t) this.land(s, t, this.get(s.src) || this.heroes.find((h) => h.id === s.src));
      }
      if (this.shots.length) this.shots = this.shots.filter((s) => !s.gone);
    }
    updBolts() {
      for (const b of this.bolts) {
        let st = Math.min(b.v * DT, b.left); const src = this.heroes.find((h) => h.id === b.src); if (b.seek) { const t = this.get(b.seek); if (!t) { b.gone = true; continue; } const d = hyp(t.x - b.x, t.y - b.y) || 1; b.dx = (t.x - b.x) / d; b.dy = (t.y - b.y) / d; st = Math.min(st, d); } b.px = b.x; b.py = b.y; b.x += b.dx * st; b.y += b.dy * st; b.left -= st; if (b.left <= 0 || b.x < 0 || b.y < 0 || b.x > W || b.y > W) b.gone = true;
        for (const t of this.units) {
          if (t.owner === b.owner || (t.dash && !b.seek) || b.done.has(t.id) || (b.seek && t.id !== b.seek)) continue; const k = clamp((t.x - b.px) * b.dx + (t.y - b.py) * b.dy, 0, st); if (hyp(b.px + b.dx * k - t.x, b.py + b.dy * k - t.y) > t.r + b.w) continue;
          b.done.add(t.id); if (b.stops === 'none') { this.strike(t, b.hit, src); this.ev('nova', { x: t.x, y: t.y, r: 22, fx: b.fx, owner: b.owner, small: true }); continue; } if (b.stops === 'hero' && !t.hero) { this.strike(t, { ...b.hit, dmg: b.hit.dmg * 0.5, stun: 0 }, src); continue; }
          if (b.splash) this.nova(src, t.x, t.y, b.splash * T, b.hit, null, b.fx, b.shake); else { this.strike(t, b.hit, src); this.ev('nova', { x: t.x, y: t.y, r: 22, fx: b.fx, owner: b.owner, small: true }); } b.gone = true;
          if (b.bounce > 0) { const q = this.foes(b.owner, t.x, t.y, 5.5 * T, (u) => !b.done.has(u.id) && this.canSee(b.owner, u)).sort((a, c) => hyp(a.x - t.x, a.y - t.y) - hyp(c.x - t.x, c.y - t.y))[0]; if (q) this.bolts.push({ ...b, x: t.x, y: t.y, px: t.x, py: t.y, seek: q.id, bounce: b.bounce - 1, left: 12 * T, gone: false }); } break;
        }
      }
      if (this.bolts.length) this.bolts = this.bolts.filter((b) => !b.gone);
    }
    updZones() {
      for (const z of this.zones) {
        const src = this.heroes.find((h) => h.id === z.src); if (z.follow) { if (src.dead) { z.gone = true; continue; } z.x = src.x; z.y = src.y; }
        if (z.wait > 0) { z.wait -= DT; if (z.wait > 0) continue; if (!z.dur) { this.nova(src, z.x, z.y, z.r, z.hit, null, z.fx, z.shake); z.gone = true; continue; } }
        z.left -= DT; z.tickT -= DT; if (z.tickT <= 0) { z.tickT += z.every; for (const t of this.foes(z.owner, z.x, z.y, z.r)) this.strike(t, z.hit, src); } if (z.left <= 0) z.gone = true;
      }
      if (this.zones.length) this.zones = this.zones.filter((z) => !z.gone);
    }
    // Push overlapping units apart, then keep them out of walls.
    collide() {
      const S = 48, grid = new Map();
      for (const u of this.units) { if (u.dash) continue; const k = ((u.x / S) | 0) + ((u.y / S) | 0) * 1000, c = grid.get(k); if (c) c.push(u); else grid.set(k, [u]); }
      for (const [k, list] of grid) for (const o of [0, 1, 999, 1000, 1001]) {
        const other = grid.get(k + o); if (!other) continue;
        for (let i = 0; i < list.length; i++) for (let j = o ? 0 : i + 1; j < other.length; j++) {
          const a = list[i], b = other[j], m = (a.r + b.r) * (a.hero || b.hero ? 0.8 : 1); let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue; if (d2 < 0.01) { dx = this.rnd() - 0.5; dy = this.rnd() - 0.5; d2 = dx * dx + dy * dy + 0.001; }
          const d = Math.sqrt(d2), push = (m - d) * 0.45, wa = a.hero !== b.hero ? (a.hero ? 0.1 : 0.9) : a.moving === b.moving ? 0.5 : a.moving ? 0.7 : 0.3; a.x -= dx / d * push * wa * 2; a.y -= dy / d * push * wa * 2; b.x += dx / d * push * (1 - wa) * 2; b.y += dy / d * push * (1 - wa) * 2;
        }
      }
      for (const u of this.units) {
        u.x = clamp(u.x, u.r, W - u.r); u.y = clamp(u.y, u.r, W - u.r); if (u.dash) continue; const cx = Math.floor(u.x / T), cy = Math.floor(u.y / T), r = Math.min(u.r, 9);
        if (!this.nav.free(cx, cy)) { if (this.nav.freeAt(u.px, u.py)) { u.x = u.px; u.y = u.py; } else { const p = this.nav.nearestFree(u.x, u.y), d = hyp(p.x - u.x, p.y - u.y) || 1, s = Math.min(6, d); u.x += (p.x - u.x) / d * s; u.y += (p.y - u.y) / d * s; } continue; }
        if (!this.nav.free(cx - 1, cy)) u.x = Math.max(u.x, cx * T + r); if (!this.nav.free(cx + 1, cy)) u.x = Math.min(u.x, (cx + 1) * T - r); if (!this.nav.free(cx, cy - 1)) u.y = Math.max(u.y, cy * T + r); if (!this.nav.free(cx, cy + 1)) u.y = Math.min(u.y, (cy + 1) * T - r);
      }
    }
    updVision() {
      for (const p of this.players) p.vis.fill(0);
      for (const l of [this.units, this.blds]) for (const e of l) { const v = this.players[e.owner].vis, s = e.def.sight, cx = e.x / T - 0.5, cy = e.y / T - 0.5; for (let y = Math.max(0, Math.ceil(cy - s)); y <= Math.min(N - 1, cy + s); y++) { const w = Math.sqrt(s * s - (y - cy) * (y - cy)); for (let x = Math.max(0, Math.ceil(cx - w)); x <= Math.min(N - 1, cx + w); x++) v[y * N + x] = 1; } }
    }
    sendWave() {
      const n = ++this.wave; for (const p of this.players) for (const l of K.LANES) {
        const broke = !this.blds.some((b) => b.owner !== p.id && b.lane === l && b.def.role === 'barracks'), list = [...K.WAVE], s = p.home.lanes[l].path[0]; if (n % 3 === 0 || broke) list.push('bastion'); // with the enemy barracks gone, a stronger wave
        list.forEach((t, i) => { const q = this.nav.nearestFree(s.x + (i % 3 - 1) * 24, s.y + ((i / 3 | 0) - 0.5) * 24); this.addMinion(p.id, t, q.x, q.y, broke ? 1.3 : 1, { lane: l, off: (i % 3 - 1) * 14 }); });
      }
      if (n === 1) this.ev('wave', {});
    }
    step() {
      if (this.winner !== null) return; this.tick++; this.time += DT; if (this.time >= this.nextWave) { this.nextWave += GAP; this.sendWave(); } if (this.tick % 6 === 0) this.updVision();
      for (const h of this.heroes) this.updHero(h); for (const u of [...this.units]) if (!u.dead && !u.hero) this.updMinion(u); for (const b of [...this.blds]) if (!b.dead) this.updBld(b);
      this.updShots(); this.updBolts(); this.updZones(); this.collide();
    }
  };
})(globalThis.K);
