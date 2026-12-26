// Draws the match. The ground is one big painting, cut into squares. Everything with height is a picture that stands on it,
// drawn from the back to the front. Spells and rings on the ground are drawn flat and tilted by the canvas.
(function (K) {
  const T = K.TILE, N = K.N, W = N * T, TAU = Math.PI * 2, hyp = Math.hypot, I = K.ISO, OUT = 14, F = N + 2 * OUT, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const SIDE = ['#4f9bff', '#ff5a5f'], SOFT = ['90,170,255', '255,96,96'];
  // How each kind of magic looks: colours from bright to deep, and what flies about.
  const LOOK = {
    rock: { c: ['#ffe6b8', '#c9a276', '#8a6a4c'], bit: 'stone' }, rune: { c: ['#e9ffff', '#6fe6ff', '#2f86ff'], bit: 'spark' }, storm: { c: ['#f3fbff', '#8ad4ff', '#7a6bff'], bit: 'spark' }, shard: { c: ['#f4e9ff', '#c69bff', '#7f55e0'], bit: 'shard' },
    root: { c: ['#e3ffb0', '#86c23f', '#6a4a26'], bit: 'leaf' }, web: { c: ['#ffffff', '#e6f3dc', '#a9cf8c'], bit: 'mote' }, sap: { c: ['#fff3b0', '#f2b83a', '#c9761f'], bit: 'drop' }, spit: { c: ['#f6ffb0', '#b9e04a', '#6f9c25'], bit: 'drop' },
    shell: { c: ['#fff1c4', '#ffb14a', '#e0601f'], bit: 'spark' }, big: { c: ['#fff6d8', '#ffb14a', '#e0481f'], bit: 'spark' }, slug: { c: ['#fff1c4', '#ffb14a', '#d9601f'], bit: 'spark' }, smoke: { c: ['#ffffff', '#d5d8dd', '#9aa0a8'], bit: 'puff' },
    toast: { c: ['#ffedb0', '#ff9b36', '#d8461c'], bit: 'spark' }, fire: { c: ['#fff0b0', '#ff9330', '#e03a18'], bit: 'flame' }, flame: { c: ['#fff0b0', '#ff9330', '#e03a18'], bit: 'flame' }, zap: { c: ['#ffffff', '#9df4ff', '#38a6ff'], bit: 'spark' }, heal: { c: ['#f2ffe0', '#8df28a', '#35b86a'], bit: 'plus' },
    bolt: { c: ['#ffffff', '#8fe4ff', '#2f86ff'], bit: 'spark' }, arc: { c: ['#ffffff', '#a6e8ff', '#5a8cff'], bit: 'spark' }, cut: { c: ['#ffffff', '#e8eef4', '#b9c4d0'] }, claw: { c: ['#ffffff', '#e2f0c4', '#a8cc6a'] }, blade: { c: ['#ffffff', '#fff0cc', '#e8c37a'] },
    steel: { c: ['#ffffff', '#c9e6ff', '#6fb4ff'], bit: 'spark' }, dagger: { c: ['#ffffff', '#c8fff0', '#46cfae'], bit: 'spark' }, moon: { c: ['#ffffff', '#cfe0ff', '#7fa0ff'], bit: 'spark' }, axe: { c: ['#ffffff', '#ffd9a8', '#c8643a'], bit: 'stone' }, howl: { c: ['#ffe9c8', '#ff9a5a', '#d0402a'], bit: 'mote' },
    stampede: { c: ['#efe0c0', '#cdb48a', '#8a6a4c'], bit: 'puff' }, light: { c: ['#ffffff', '#fff0a0', '#ffc23a'], bit: 'spark' }, dark: { c: ['#f0c8ff', '#b45cf0', '#4a1f70'], bit: 'mote' }, venom: { c: ['#f0ffb0', '#a8e832', '#4f8f1e'], bit: 'drop' },
  };
  const look = (f) => LOOK[f] || LOOK.bolt, hash = (a, b) => K.hash(a | 0, b | 0, 7);
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  // Soft round glows, made once per colour.
  const glows = new Map(), glow = (c) => { let q = glows.get(c); if (!q) { q = K.canvas(64, 64); const g = q.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgba(c, 1)); r.addColorStop(0.35, rgba(c, 0.55)); r.addColorStop(1, rgba(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glows.set(c, q); } return q; };

  K.Renderer = class {
    constructor(cv) { this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.cam = { x: 0, y: 0, z: 1.2 }; this.shake = 0; this.t = 0; this.squares = new Map(); this.fogC = K.canvas(F, F); this.fogG = this.fogC.getContext('2d'); this.fogI = this.fogG.createImageData(F, F); this.resize(); }
    resize() { this.dpr = Math.min(2, window.devicePixelRatio || 1); this.w = window.innerWidth; this.h = window.innerHeight; this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr); this.base = clamp(Math.min(this.w / 740, this.h / 375), 0.8, 2.2); this.vig = null; }
    load(sim, side = 0) { this.sim = sim; this.side = side; this.props = K.scatter(sim.map); for (const p of this.props) { p.X = I.x(p.x, p.y); p.Y = I.y(p.x, p.y); p.d = p.y; p.a = 1; } this.parts = []; this.fx = []; this.words = []; this.marks = []; this.fogA = new Float32Array(N * N).fill(1); this.see = new Map(); }

    // ---- camera ----
    look(x, y, k = 1) { const c = this.cam, X = I.x(x, y) - this.w / 2 / c.z, Y = I.y(x, y) - (this.h * 0.52) / c.z; c.x += (X - c.x) * k; c.y += (Y - c.y) * k; }
    toWorld(sx, sy) { return I.world(this.cam.x + sx / this.cam.z, this.cam.y + sy / this.cam.z); }
    toScreen(x, y, z = 0) { return { x: (I.x(x, y) - this.cam.x) * this.cam.z, y: (I.y(x, y, z) - this.cam.y) * this.cam.z }; }

    // ---- things that happen ----
    part(x, y, z, o) { if (this.parts.length < 700) this.parts.push({ x, y, z, vx: 0, vy: 0, vz: 0, g: 0, t: 0, life: 0.6, r: 3, c: '#fff', kind: 'dot', ...o }); }
    burst(x, y, z, n, l, k = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (30 + Math.random() * 90) * k; this.part(x, y, z, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 30 + Math.random() * 110 * k, g: l.bit === 'flame' || l.bit === 'mote' || l.bit === 'plus' ? -20 : l.bit === 'puff' ? 0 : 260, drag: l.bit === 'puff' ? 3 : 1, life: 0.35 + Math.random() * 0.45, r: (l.bit === 'puff' ? 7 : 2 + Math.random() * 2.5) * Math.sqrt(k), c: l.c[Math.floor(Math.random() * 3)], kind: l.bit || 'dot', spin: Math.random() * 6 }); } }
    seen(x, y, owner) { return owner === this.side || !!this.sim.players[this.side].vis[this.sim.cell(x, y)]; }
    word(x, y, s, o) { this.words.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14, z: 44, s, t: 0, life: 0.9, c: '#fff', size: 13, ...o }); if (this.words.length > 60) this.words.shift(); }
    event(e, me) {
      const S = this.sim, l = look(e.fx); if (e.x !== undefined && !['fell', 'over', 'gold', 'slain'].includes(e.e) && !this.seen(e.x, e.y, e.owner) && !(e.tx !== undefined && this.seen(e.tx, e.ty, e.owner))) return;
      switch (e.e) {
        case 'shot': {
          if (e.fx === 'cut' || e.fx === 'claw' || e.fx === 'blade') this.fx.push({ k: 'slash', x: e.x + Math.cos(e.a) * 9, y: e.y + Math.sin(e.a) * 9, a: e.a, t: 0, life: 0.2, l, big: e.hero ? 1.5 : 1 });
          else if (e.fx === 'arc') { this.fx.push({ k: 'arc', x: e.x, y: e.y, z: e.z, tx: e.tx, ty: e.ty, t: 0, life: 0.24, l }); this.burst(e.tx, e.ty, 12, 6, l, 0.7); }
          else if (e.fx === 'flame') for (let i = 0; i < 9; i++) { const q = e.a + (Math.random() - 0.5) * 0.5, v = 150 + Math.random() * 130; this.part(e.x, e.y, 16, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, vz: 8, drag: 2, life: 0.3 + Math.random() * 0.2, r: 5 + Math.random() * 4, c: l.c[i % 3], kind: 'flame' }); }
          else this.burst(e.x, e.y, e.z, 3, l, 0.4); break;
        }
        case 'hit': this.burst(e.x, e.y, 13, e.fx === 'shell' ? 9 : 4, l, 0.6); if (e.fx === 'shell') this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 26, t: 0, life: 0.3, l }); break;
        case 'nova': this.fx.push({ k: 'nova', x: e.x, y: e.y, r: e.r, t: 0, life: e.small ? 0.3 : 0.6, l, fx: e.fx, seed: Math.random() * 99 | 0, small: e.small }); this.burst(e.x, e.y, 8, e.small ? 6 : Math.min(40, 10 + e.r / 5), l, e.small ? 0.6 : 1.1 + e.r / 160); if (!e.small) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; this.part(e.x + Math.cos(a) * e.r * 0.5, e.y + Math.sin(a) * e.r * 0.5, 4, { vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, vz: 12, drag: 3, life: 0.6, r: 9, c: '#cdbfa2', kind: 'puff' }); } if (e.shake) this.shake = Math.max(this.shake, e.shake); break;
        case 'cast': {
          if (e.kind === 'cone') { this.fx.push({ k: 'cone', x: e.x, y: e.y, a: e.a, arc: e.arc, r: e.range, t: 0, life: 0.42, l }); for (let i = 0; i < (e.big ? 46 : 26); i++) { const q = e.a + (Math.random() - 0.5) * e.arc, v = e.range * (1.4 + Math.random() * 1.8); this.part(e.x, e.y, 14, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, vz: 10 + Math.random() * 30, drag: 2, life: 0.3 + Math.random() * 0.25, r: 4 + Math.random() * 6, c: l.c[i % 3], kind: l.bit === 'flame' ? 'flame' : 'spark' }); } if (e.big) this.shake = Math.max(this.shake, 5); }
          else if (e.kind === 'self') { this.fx.push({ k: 'rise', id: e.id, x: e.x, y: e.y, t: 0, life: 0.7, l: look(e.fx || 'heal') }); this.burst(e.x, e.y, 10, 12, look(e.fx || 'rune'), 0.6); }
          else if (e.kind === 'dash') this.burst(e.x, e.y, 4, 10, LOOK.smoke, 0.7); break;
        }
        case 'blink': for (const [x, y] of [[e.x, e.y], [e.tx, e.ty]]) { this.fx.push({ k: 'pillar', x, y, t: 0, life: 0.5, l: LOOK.rune }); this.burst(x, y, 12, 14, LOOK.rune, 0.7); } break;
        case 'aid': this.fx.push({ k: 'beam', x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, life: 0.4, l: e.heal ? LOOK.heal : LOOK.web }); this.burst(e.tx, e.ty, 14, 12, e.heal ? LOOK.heal : LOOK.web, 0.5); break;
        case 'heal': if (e.n > 15) this.word(e.x, e.y, '+' + e.n, { c: '#8dff8a', size: 14 }); break;
        case 'dmg': if (me && (e.id === me.id || e.src === me.id)) this.word(e.x, e.y, String(e.n), { c: e.id === me.id ? '#ff7a6b' : e.type === 'magic' ? '#a9d8ff' : e.type === 'true' ? '#fff' : '#ffd99a', size: clamp(11 + e.n / 26, 12, 24) }); break;
        case 'gold': if (me && e.id === me.id) this.word(e.x, e.y, '+' + e.n, { c: '#ffd84a', size: 14, z: 60, coin: true, life: 1.1 }); break;
        case 'level': this.fx.push({ k: 'pillar', x: e.x, y: e.y, t: 0, life: 0.9, l: LOOK.sap, tall: 1.4 }); this.burst(e.x, e.y, 14, 18, LOOK.sap, 0.8); break;
        case 'die': { const L = e.bld ? LOOK.shell : e.living ? LOOK.root : LOOK.rock; this.burst(e.x, e.y, 12, e.bld ? 70 : e.hero ? 26 : 9, L, e.bld ? 2.2 : e.hero ? 1.1 : 0.7); for (let i = 0; i < (e.bld ? 26 : 4); i++) this.part(e.x + (Math.random() - 0.5) * e.r * 2, e.y + (Math.random() - 0.5) * e.r * 2, 8, { vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 50, vz: 20 + Math.random() * 50, drag: 1.5, life: 0.7 + Math.random() * (e.bld ? 1.2 : 0.3), r: e.bld ? 18 : 8, c: '#b8ab96', kind: 'puff' }); if (e.bld) this.shake = 9; break; }
        case 'respawn': case 'recall': this.fx.push({ k: 'pillar', x: e.x, y: e.y, t: 0, life: 0.7, l: LOOK.rune }); break;
      }
    }
    mark(x, y, foe) { this.marks = [{ x, y, t: 0, foe }]; }

    // ---- drawing ----
    flat(f) { const g = this.g; g.save(); g.transform(1, 0, 0, I.KY, 0, 0); f(g); g.restore(); }
    ground() {
      const g = this.g, G = K.GROUND, c = this.cam, s = G.SZ / G.S, a0 = Math.max(0, Math.floor((c.x - G.X0) / s)), b0 = Math.max(0, Math.floor((c.y - G.Y0) / s)), a1 = Math.min(G.NX - 1, Math.floor((c.x + this.w / c.z - G.X0) / s)), b1 = Math.min(G.NY - 1, Math.floor((c.y + this.h / c.z - G.Y0) / s));
      for (let b = b0 - 1; b <= b1 + 1; b++) for (let a = a0 - 1; a <= a1 + 1; a++) { if (a < 0 || b < 0 || a >= G.NX || b >= G.NY) continue; const k = b * 100 + a; let q = this.squares.get(k); if (!q) { q = new Image(); q.decoding = 'async'; q.src = `land/${a}-${b}.jpg`; this.squares.set(k, q); } if (a >= a0 && a <= a1 && b >= b0 && b <= b1 && q.complete && q.width) g.drawImage(q, G.X0 + a * s, G.Y0 + b * s, s + 0.6, s + 0.6); }
    }
    // Wait for the ground round a place, so that a match never opens on a black screen.
    async warm() { const G = K.GROUND, all = []; for (let b = 0; b < G.NY; b++) for (let a = 0; a < G.NX; a++) { const q = new Image(); q.src = `land/${a}-${b}.jpg`; this.squares.set(b * 100 + a, q); all.push(q.decode().catch(() => {})); } await Promise.all(all); }
    pose(u, s) {
      const S = this.sim, since = S.time - u.shotT, v = this.see.get(u.id), walk = !!v && v.walk, g = v ? ((v.step % 1) + 1) % 1 : 0; if (s.poses === 1) return 0;
      // heroes: 1 to 6 walking, 7 drawing back, 8 striking, 9 in the air, 10 and 11 striking on the move, so that the legs never stop while somebody runs
      if (s.poses === 12) return u.dash ? 9 : walk ? since >= 0.08 && since < 0.32 ? 10 + Math.round(g * 2) % 2 : 1 + Math.round(g * 6) % 6 : since < 0.12 ? 7 : since < 0.32 ? 8 : 0;
      if (s.poses >= 8) return u.dash ? 7 : walk ? since < 0.2 ? 6 : 1 + Math.floor(g * 4) : since < 0.12 ? 5 : since < 0.3 ? 6 : 0;
      return since < 0.2 ? 3 : walk ? [1, 0, 2, 0][Math.floor(g * 4)] : 0;
    }
    gait(u) { const v = this.see.get(u.id); return v ? ((v.step % 1) + 1) % 1 : 0; }
    // Steps follow the way that was really covered: also when pushed aside, when slowed, or when stepping back from an enemy.
    tread(u, v, x, y, dt) {
      if (dt <= 0) return; const dx = x - (v.lx === undefined ? x : v.lx), dy = y - (v.ly === undefined ? y : v.ly), d = hyp(dx, dy); v.lx = x; v.ly = y; if (d > 70) return; // a jump from place to place is no step
      v.sp += (d / dt - v.sp) * Math.min(1, dt * 16); v.walk = !u.dash && v.sp > (v.walk ? 9 : 16); if (v.walk) v.step += (dx * Math.cos(v.dir) + dy * Math.sin(v.dir) < -0.25 * d ? -1 : 1) * d / ((K.PICS[u.type] && K.PICS[u.type].stride) || (u.hero ? 42 : 25));
    }
    draw(me, alpha, dt, aim) {
      const { g, sim: S, cam: c } = this; this.t += dt; const pos = (u) => [mix(u.px, u.x, alpha), mix(u.py, u.y, alpha)];
      if (!this.vig) { const v = this.vig = K.canvas(256, 256), q = v.getContext('2d'), r = q.createRadialGradient(128, 118, 80, 128, 128, 182); r.addColorStop(0, 'rgba(8,14,18,0)'); r.addColorStop(1, 'rgba(8,14,18,.42)'); q.fillStyle = r; q.fillRect(0, 0, 256, 256); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0c1517'; g.fillRect(0, 0, this.cv.width, this.cv.height); this.shake = Math.max(0, this.shake - dt * 16); const q = this.dpr * c.z, j = this.shake; g.setTransform(q, 0, 0, q, -(c.x + (Math.random() - 0.5) * j) * q, -(c.y + (Math.random() - 0.5) * j) * q); g.imageSmoothingEnabled = true;
      this.ground(); const x0 = c.x, y0 = c.y, x1 = c.x + this.w / c.z, y1 = c.y + this.h / c.z;
      this.flat((f) => this.floor(f, me, aim));

      // everything that stands up, back to front
      const list = [], P = this.props, lo = y0 / I.KY, hi = (y1 + 130) / I.KY; let a = 0, b = P.length; while (a < b) { const m = (a + b) >> 1; if (P[m].d < lo) a = m + 1; else b = m; }
      const mp = me && !me.dead ? pos(me) : null, mX = mp && I.x(...mp), mY = mp && I.y(...mp);
      for (let i = a; i < P.length && P[i].d < hi; i++) { const p = P[i]; if (p.X < x0 - 110 || p.X > x1 + 110) continue; list.push(p); if (p.low) continue; const s = I.sheet(p.type), tall = s ? s.top * I.VZ * p.k : 0, over = mp && p.d > mp[1] && Math.abs(p.X - mX) < 26 * p.k + 6 && p.Y - tall < mY - 4 && p.Y > mY; p.a += ((over ? 0.38 : 1) - p.a) * Math.min(1, dt * 9); }
      for (const e of S.blds) { const X = I.x(e.x, e.y), Y = I.y(e.x, e.y); if (X > x0 - 160 && X < x1 + 160 && Y > y0 - 90 && Y < y1 + 190) list.push({ e, d: e.y, X, Y }); }
      for (const u of S.units) { if (!this.seen(u.x, u.y, u.owner) || S.hidden(this.side, u)) continue; const [x, y] = pos(u), X = I.x(x, y), Y = I.y(x, y); let v = this.see.get(u.id); if (!v) this.see.set(u.id, v = { step: Math.random(), a: 0, dir: u.dir, sp: 0, walk: false }); v.a = Math.min(1, v.a + dt * 4); this.tread(u, v, x, y, dt); let q = u.dir - v.dir; q = Math.atan2(Math.sin(q), Math.cos(q)); v.dir += q * Math.min(1, dt * 16); if (X < x0 - 60 || X > x1 + 60 || Y < y0 - 40 || Y > y1 + 90) continue; list.push({ u, v, d: y, X, Y, x, y }); }
      list.sort((p, r) => p.d - r.d); const bars = [];
      for (const o of list) { if (o.type) { if (o.a < 0.99) g.globalAlpha = o.a; I.draw(g, I.sheet(o.type), 0, o.pose, o.X, o.Y, o.k); g.globalAlpha = 1; } else if (o.e) { this.building(o); bars.push(o); } else { this.unit(o, me); bars.push(o); } }
      for (const s of S.shots) { const x = mix(s.px, s.x, alpha), y = mix(s.py, s.y, alpha), d = hyp(s.tx - s.x, s.ty - s.y), z = s.z0 > 20 ? 12 + (s.z0 - 12) * clamp(d / 200) : 12; if (this.seen(x, y, s.owner)) this.missile(x, y, z, Math.atan2(s.ty - s.y, s.tx - s.x), look(s.w.fx), s.w.fx === 'shell' ? 6 : 4.2, s.w.fx); }
      for (const b of S.bolts) if (this.seen(b.x, b.y, b.owner)) this.missile(mix(b.px, b.x, alpha), mix(b.py, b.y, alpha), 13, Math.atan2(b.dy, b.dx), look(b.fx), 5 + b.w * 0.45, b.fx, true);
      this.air(dt); this.fog(dt); g.drawImage(this.vig, x0, y0, x1 - x0, y1 - y0);
      for (const o of bars) this.bar(o, me); this.talk(dt);
    }
    // Rings, spell circles and marks on the ground.
    floor(g, me, aim) {
      const S = this.sim, t = this.t, ring = (x, y, r, c, w, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 1; }, disc = (x, y, r, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
      for (const p of S.players) { const f = p.home.fountain, k = 0.5 + 0.5 * Math.sin(t * 2); g.globalAlpha = 0.5; g.drawImage(glow(SIDE[p.id]), f.x - 110, f.y - 110, 220, 220); g.globalAlpha = 1; ring(f.x, f.y, 75, SIDE[p.id], 3, 0.6 + k * 0.4); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.4; disc(f.x + Math.cos(a) * 64, f.y + Math.sin(a) * 64, 3.5, '#eaf6ff', 0.5 + k * 0.4); } }
      if (me && !me.dead) for (const b of S.blds) if (b.owner !== me.owner && b.def.w1 && hyp(b.x - me.x, b.y - me.y) < b.def.w1.range * T + b.r + 90) { const r = b.def.w1.range * T + b.w * T / 2, on = b.target === me.id; g.setLineDash([14, 10]); g.lineDashOffset = -t * 20; ring(b.x, b.y, r, on ? '#ff4a4a' : '#ff9d7a', on ? 4 : 2, on ? 0.9 : 0.45); g.setLineDash([]); }
      for (const z of S.zones) {
        if (!this.seen(z.x, z.y, z.owner) && !S.heroes.some((h) => h.owner === this.side && hyp(h.x - z.x, h.y - z.y) < 300)) continue; const l = look(z.fx), foe = z.owner !== this.side;
        if (z.wait > 0) { const k = 1 - z.wait / z.delay; disc(z.x, z.y, z.r, foe ? '#ff4030' : l.c[1], 0.2); disc(z.x, z.y, z.r * k, foe ? '#ff5a40' : l.c[1], 0.26); ring(z.x, z.y, z.r, foe ? '#ff6a50' : l.c[0], 3, 0.9); if (z.fx === 'storm' || z.fx === 'web') this.runes(g, z.x, z.y, z.r * 0.82, foe ? '#ffb0a0' : l.c[0], z.fx, k); }
        else { const k = 0.5 + 0.5 * Math.sin(t * 9); g.globalAlpha = 0.5; g.drawImage(glow(l.c[1]), z.x - z.r * 1.25, z.y - z.r * 1.25, z.r * 2.5, z.r * 2.5); g.globalAlpha = 1; ring(z.x, z.y, z.r, l.c[1], 3, 0.5 + k * 0.3); if (Math.random() < 0.7) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; if (z.fx === 'sap') this.part(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 130, { vz: -330, life: 0.38, r: 3.5, c: l.c[1], kind: 'drop' }); else this.part(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 2, { vz: 60, life: 0.5, r: 6, c: l.c[Math.random() * 3 | 0], kind: l.bit }); } }
      }
      if (aim) this.aim(g, aim, ring, disc);
      for (const m of this.marks) { const k = m.t / 0.5; ring(m.x, m.y, 16 * (1 - k * 0.7), m.foe ? '#ff6a5a' : '#8dffb0', 3, 1 - k); m.t += 1 / 60; } this.marks = this.marks.filter((m) => m.t < 0.5);
      for (const f of this.fx) { const k = f.t / f.life, l = f.l;
        if (f.k === 'nova' || f.k === 'ring') { const r = f.r * (1 - (1 - k) ** 3); disc(f.x, f.y, r, l.c[1], 0.32 * (1 - k)); ring(f.x, f.y, r, l.c[0], 6 * (1 - k) + 1, 1 - k); ring(f.x, f.y, r * 0.72, l.c[2], 4 * (1 - k), 0.7 * (1 - k)); if (f.k === 'nova' && !f.small) this.cracks(g, f, k); }
        if (f.k === 'cone') { const r = f.r * Math.min(1, k * 2.2); g.globalAlpha = 0.45 * (1 - k); g.fillStyle = l.c[1]; g.beginPath(); g.moveTo(f.x, f.y); g.arc(f.x, f.y, r, f.a - f.arc / 2, f.a + f.arc / 2); g.fill(); g.globalAlpha = 1; } }
    }
    runes(g, x, y, r, c, fx, k) { g.save(); g.translate(x, y); g.rotate(this.t * 0.7); g.strokeStyle = c; g.lineWidth = 2.5; g.globalAlpha = 0.4 + k * 0.6; g.beginPath(); if (fx === 'web') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); } for (const q of [0.35, 0.7, 1]) for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * q, Math.sin(a) * r * q); } } else { g.arc(0, 0, r, 0, TAU); for (let i = 0; i < 3; i++) for (let j = 0; j <= 1; j++) { const a = i / 3 * TAU + j * Math.PI / 3, b = a + TAU / 3; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } } g.stroke(); g.restore(); }
    cracks(g, f, k) { g.save(); g.globalAlpha = (1 - k) * 0.8; g.strokeStyle = f.fx === 'web' ? '#fff' : f.fx === 'root' ? '#6a4a26' : f.fx === 'rock' ? '#3a2a20' : f.l.c[0]; g.lineWidth = f.fx === 'root' ? 5 : 3; for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + hash(f.seed, i) * 0.5, x = f.x, y = f.y; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 5; s++) { a += (hash(f.seed + s, i) - 0.5) * 1.1; const d = f.r / 5 * Math.min(1, k * 3); x += Math.cos(a) * d; y += Math.sin(a) * d; g.lineTo(x, y); } g.stroke(); } g.restore(); }
    // Where an ability would go while the player is still pointing.
    aim(g, q, ring, disc) {
      const { h, a, x, y, off } = q, c = off ? '#b8b8b8' : '#8fdcff', R = (a.range || 0) * T, d = Math.atan2(y - h.y, x - h.x), l = Math.min(R, hyp(x - h.x, y - h.y)), tx = h.x + Math.cos(d) * l, ty = h.y + Math.sin(d) * l;
      if (R && R < 20 * T) { disc(h.x, h.y, R, c, 0.07); ring(h.x, h.y, R, c, 2, 0.5); }
      if (a.kind === 'line') { const w = Math.max(10, a.width * T), len = Math.min(R, 16 * T); g.save(); g.translate(h.x, h.y); g.rotate(d); g.globalAlpha = 0.34; g.fillStyle = c; g.fillRect(12, -w / 2, len - 12, w); g.beginPath(); g.moveTo(len, -w); g.lineTo(len + w * 1.3, 0); g.lineTo(len, w); g.fill(); g.restore(); }
      else if (a.kind === 'cone') { g.globalAlpha = 0.34; g.fillStyle = c; g.beginPath(); g.moveTo(h.x, h.y); g.arc(h.x, h.y, R, d - a.arc / 2, d + a.arc / 2); g.fill(); g.globalAlpha = 1; }
      else if (a.kind === 'nova' || a.kind === 'summon' || a.follow) { disc(h.x, h.y, a.radius * T, c, 0.25); ring(h.x, h.y, a.radius * T, c, 3, 0.9); }
      else if (a.kind !== 'self') { disc(tx, ty, (a.radius || 0.6) * T, c, 0.3); ring(tx, ty, (a.radius || 0.6) * T, c, 3, 0.95); }
    }
    building(o) {
      const { g } = this, e = o.e, k = e.hp / e.max; for (const t of [e.type, e.type + ':top']) if (I.has(t)) I.draw(g, I.sheet(t, e.owner), e.aim, 0, o.X, o.Y); if (k < 0.55 && Math.random() < 0.25) this.part(e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 30, 40, { vz: 40, life: 1.1, r: 9, drag: 0.5, c: k < 0.3 ? '#4a4038' : '#8a8078', kind: 'puff' });
      if (k < 0.3 && Math.random() < 0.3) this.part(e.x + (Math.random() - 0.5) * 34, e.y + (Math.random() - 0.5) * 34, 20, { vz: 50, life: 0.5, r: 7, c: '#ff9330', kind: 'flame' });
    }
    unit(o, me) {
      const { g } = this, u = o.u, S = this.sim, t = u.type, s = I.sheet(t, u.owner), k = (u.hero ? K.PICS[t] && K.PICS[t].own ? 1 : K.SCALE : K.PICS[t] && K.PICS[t].own ? 1 : K.SCALE), since = S.time - u.shotT; let z = 0; if (u.dash) { const q = clamp(hyp(o.x - u.dash.x0, o.y - u.dash.y0) / u.dash.d0); z = Math.sin(q * Math.PI) * Math.min(70, u.dash.d0 * 0.32); } else if (o.v.walk && s && s.poses < 12) z = Math.abs(Math.sin(o.v.step * TAU)) * 1.8;
      if (u.hero) { const c = u === me ? '#9dffb0' : SIDE[u.owner]; g.save(); g.translate(o.X, o.Y); g.scale(1, 0.577); g.globalAlpha = 0.3; g.fillStyle = c; g.beginPath(); g.arc(0, 0, u.r * 1.45, 0, TAU); g.fill(); g.globalAlpha = 0.95; g.strokeStyle = c; g.lineWidth = 2.2; g.stroke(); if (u.recall > 0) { g.globalAlpha = 0.9; g.strokeStyle = '#8fe4ff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 26 + Math.sin(this.t * 6) * 2, 0, TAU * (1 - u.recall / 5)); g.stroke(); g.drawImage(glow('#6fd4ff'), -40, -40, 80, 80); } g.restore(); g.globalAlpha = 1; }
      const lunge = since < 0.16 && u.def.w.range < 1.5 ? Math.sin(since / 0.16 * Math.PI) * 5 : 0, breathe = o.v.walk ? 1 : 1 + Math.sin(this.t * 2.6 + u.id) * 0.012, X = o.X + Math.cos(u.aim) * lunge, Y = o.Y + Math.sin(u.aim) * I.KY * lunge - z * I.VZ, ghost = u.hideT > 0 ? 0.4 : 1; g.globalAlpha = o.v.a * ghost;
      if (s) { g.save(); g.translate(X, Y); g.scale(1, breathe); I.draw(g, s, o.v.dir, this.pose(u, s), 0, 0, k); if (I.has(t + ':top')) I.draw(g, I.sheet(t + ':top', u.owner), u.aim, 0, 0, 0, k); if (S.time - u.lastHit < 0.09 && u.lastHit > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; I.draw(g, s, o.v.dir, this.pose(u, s), 0, 0, k); g.globalCompositeOperation = 'source-over'; } g.restore(); } g.globalAlpha = 1;
      const top = I.tall(t) * k * I.VZ;
      if (u.sh > 1 && u.hero) { g.globalAlpha = 0.1 + 0.04 * Math.sin(this.t * 5); g.drawImage(glow('#bfe9ff'), X - 26, Y - top - 6, 52, top + 22); g.globalAlpha = 0.42; g.strokeStyle = '#d9f4ff'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(X, Y - top * 0.46, 21, top * 0.6, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      if (u.burnT > 0 && Math.random() < 0.4) this.part(o.x + (Math.random() - 0.5) * 16, o.y + (Math.random() - 0.5) * 16, 10 + Math.random() * 14, { vz: 45, life: 0.35, r: 4.5, c: '#ff9330', kind: 'flame' });
      if (u.poisT > 0 && Math.random() < 0.1 + u.poisN * 0.07) this.part(o.x + (Math.random() - 0.5) * 18, o.y + (Math.random() - 0.5) * 18, 8 + Math.random() * 22, { vz: 26, life: 0.7, r: 2 + Math.random() * 2.4, c: Math.random() < 0.5 ? '#b8f03a' : '#6fae2c' });
      if (u.weakT > 0) for (let i = 0; i < 2; i++) { const a = this.t * 4 + i * Math.PI; this.star(X + Math.cos(a) * 11, Y - top - 1 + Math.sin(a) * 4, 2.8, '#fff6c0'); }
      if (u.rootT > 0) { g.strokeStyle = '#6a4a26'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6, x = X + Math.cos(a) * 15, y = Y + Math.sin(a) * 8; g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x + 4, y - 14, X + Math.cos(a + 0.8) * 8, Y - 16); g.stroke(); } }
      if (u.stunT > 0) for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * TAU / 3; this.star(X + Math.cos(a) * 13, Y - top - 3 + Math.sin(a) * 5, 4, '#ffe14a'); }
      if (u.slowT > 0) { g.globalAlpha = 0.55; g.strokeStyle = '#9fd0ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, 16, 8, 0, this.t * 3, this.t * 3 + 4); g.stroke(); g.globalAlpha = 1; }
      o.top = Y - top - (u.hero ? 13 : 5); o.bx = X;
    }
    star(x, y, r, c) { const g = this.g; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, q = i & 1 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
    missile(x, y, z, a, l, r, fx, big) {
      if (fx === 'dagger' || fx === 'axe') { // things that spin through the air
        const g = this.g, X = I.x(x, y), Y = I.y(x, y, z), k = big ? 1.35 : 1; g.save(); g.translate(X, Y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(glow(l.c[1]), -14 * k, -14 * k, 28 * k, 28 * k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.rotate(fx === 'axe' ? this.t * 22 : I.angle(a) + this.t * (big ? 26 : 0)); g.scale(k, k); g.strokeStyle = '#1b2230'; g.lineWidth = 1.4; g.lineJoin = 'round';
        if (fx === 'axe') { g.fillStyle = '#8a5a32'; g.beginPath(); g.rect(-1.4, -9, 2.8, 18); g.fill(); g.stroke(); g.fillStyle = '#dfe6ee'; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(10, -10, 9, -1); g.quadraticCurveTo(5, -3, 0, -2); g.closePath(); g.fill(); g.stroke(); } else { g.fillStyle = '#e6f4f6'; g.beginPath(); g.moveTo(11, 0); g.lineTo(-1, 3); g.lineTo(-1, -3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2f8a74'; g.beginPath(); g.rect(-7, -1.3, 6, 2.6); g.fill(); g.stroke(); }
        g.restore(); if (Math.random() < 0.4) this.part(x, y, z, { vz: 6, life: 0.25, r: 2.2, c: l.c[1], kind: 'spark' }); return;
      }
      if (fx === 'stampede') { // three boars side by side in a cloud of dust
        const g = this.g, s = I.sheet('boar'), c = Math.cos(a), q = Math.sin(a), l3 = [[-26, -14], [26, -14], [0, 16]].map(([o, f], i) => [x - q * o + c * f, y + c * o + q * f, i]).sort((p, k) => p[1] - k[1]);
        for (const [bx, by, i] of l3) { const p = (this.t * 9 + i * 0.7) % 2; I.draw(g, s, a, 1 + Math.floor(p), I.x(bx, by), I.y(bx, by, Math.abs(Math.sin(p * Math.PI)) * 5)); if (Math.random() < 0.6) this.part(bx - c * 14, by - q * 14, 4, { vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, vz: 16, drag: 2, life: 0.6, r: 9, c: '#cdb48a', kind: 'puff' }); } return;
      }
      const g = this.g, X = I.x(x, y), Y = I.y(x, y, z), b = I.angle(a); g.save(); g.translate(X, Y); g.rotate(b); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.drawImage(glow(l.c[1]), -r * 6, -r * 2, r * 8.5, r * 4); g.globalAlpha = 1; g.drawImage(glow(l.c[2]), -r * 3, -r * 3, r * 6, r * 6); g.globalCompositeOperation = 'source-over';
      if (l.bit === 'spark' && fx !== 'shell' && fx !== 'slug' && fx !== 'big') { g.fillStyle = l.c[0]; g.beginPath(); g.moveTo(r * 1.9, 0); g.lineTo(0, r * 0.75); g.lineTo(-r * 2.2, 0); g.lineTo(0, -r * 0.75); g.fill(); } else { g.fillStyle = l.c[2]; g.beginPath(); g.ellipse(0, 0, r * 1.35, r, 0, 0, TAU); g.fill(); g.fillStyle = l.c[1]; g.beginPath(); g.ellipse(r * 0.2, -r * 0.2, r, r * 0.65, 0, 0, TAU); g.fill(); g.fillStyle = l.c[0]; g.beginPath(); g.arc(r * 0.4, -r * 0.35, r * 0.32, 0, TAU); g.fill(); }
      g.restore(); if (Math.random() < (big ? 0.9 : 0.35)) this.part(x, y, z, { vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24, vz: 10, life: 0.35, r: big ? 4 : 2.4, c: l.c[1], kind: l.bit || 'dot' });
    }
    // Sparks, smoke and beams.
    air(dt) {
      const g = this.g;
      for (const f of this.fx) { f.t += dt; const k = clamp(f.t / f.life), l = f.l, X = I.x(f.x, f.y), Y = I.y(f.x, f.y);
        if (f.k === 'slash') { const b = I.angle(f.a), r = 15 * f.big; g.save(); g.translate(X, Y - 12); g.rotate(b); g.globalAlpha = 1 - k; g.strokeStyle = l.c[0]; g.lineCap = 'round'; for (let i = 0; i < 2; i++) { g.lineWidth = (4 - i * 1.6) * (1 - k * 0.6) * f.big; g.beginPath(); g.arc(-r * 0.35, 0, r * (0.8 + i * 0.22), -1.15 + k * 0.5, -0.5 + k * 1.7); g.stroke(); } g.restore(); }
        else if (f.k === 'arc') { const x2 = I.x(f.tx, f.ty), y2 = I.y(f.tx, f.ty, 12), yy = I.y(f.x, f.y, f.z); for (const [w, c, a] of [[7, l.c[2], 0.35], [3, l.c[1], 0.8], [1.3, l.c[0], 1]]) { g.globalAlpha = a * (1 - k); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X, yy); for (let i = 1; i < 7; i++) { const q = i / 7, s = 9 * Math.sin(q * 3.14); g.lineTo(mix(X, x2, q) + (Math.random() - 0.5) * s, mix(yy, y2, q) + (Math.random() - 0.5) * s); } g.lineTo(x2, y2); g.stroke(); } }
        else if (f.k === 'pillar') { const h = 95 * (f.tall || 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - k) * 0.9; g.drawImage(glow(l.c[1]), X - 22 * (1 - k * 0.5), Y - h, 44 * (1 - k * 0.5), h + 18); g.drawImage(glow(l.c[0]), X - 9, Y - h * 0.9, 18, h); g.globalCompositeOperation = 'source-over'; }
        else if (f.k === 'rise') { const h = this.sim.get(f.id) || f, x = I.x(h.x, h.y), y = I.y(h.x, h.y); g.strokeStyle = l.c[1]; for (let i = 0; i < 3; i++) { const q = clamp(k * 1.5 - i * 0.2); g.globalAlpha = Math.sin(q * 3.14) * 0.9; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y - q * 44, 20, 10, 0, 0, TAU); g.stroke(); } }
        else if (f.k === 'beam') { const x2 = I.x(f.tx, f.ty), y2 = I.y(f.tx, f.ty, 16); g.globalAlpha = 1 - k; g.strokeStyle = l.c[1]; g.lineWidth = 6 * (1 - k); g.beginPath(); g.moveTo(X, Y - 18); g.quadraticCurveTo((X + x2) / 2, Math.min(Y, y2) - 50, x2, y2); g.stroke(); g.strokeStyle = l.c[0]; g.lineWidth = 2; g.stroke(); } g.globalAlpha = 1; }
      this.fx = this.fx.filter((f) => f.t < f.life);
      for (const p of this.parts) { p.t += dt; const k = p.t / p.life, d = p.drag ? Math.exp(-p.drag * dt) : 1; p.vx *= d; p.vy *= d; p.vz -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.35; } if (k >= 1) continue; const X = I.x(p.x, p.y), Y = I.y(p.x, p.y, p.z), r = p.r;
        if (p.kind === 'puff') { g.globalAlpha = 0.42 * (1 - k); const q = r * (1 + k * 1.3); g.drawImage(glow(p.c), X - q, Y - q, q * 2, q * 2); }
        else if (p.kind === 'flame') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * (1 - k); const q = r * (1.7 - k); g.drawImage(glow(p.c), X - q, Y - q * 1.3, q * 2, q * 2.6); g.globalCompositeOperation = 'source-over'; }
        else if (p.kind === 'stone' || p.kind === 'shard') { g.globalAlpha = 1 - k * k; g.fillStyle = p.c; g.save(); g.translate(X, Y); g.rotate(p.spin + p.t * 9); g.beginPath(); if (p.kind === 'shard') { g.moveTo(0, -r * 1.8); g.lineTo(r * 0.7, 0); g.lineTo(0, r * 1.8); g.lineTo(-r * 0.7, 0); } else { g.moveTo(-r, -r * 0.5); g.lineTo(r * 0.3, -r); g.lineTo(r, r * 0.3); g.lineTo(-r * 0.2, r); } g.fill(); g.restore(); }
        else if (p.kind === 'leaf') { g.globalAlpha = 1 - k * k; g.fillStyle = p.c; g.beginPath(); g.ellipse(X, Y, r * 1.6, r * 0.7, p.spin + p.t * 6, 0, TAU); g.fill(); }
        else if (p.kind === 'plus') { g.globalAlpha = 1 - k; g.fillStyle = p.c; g.fillRect(X - r * 1.3, Y - r * 0.4, r * 2.6, r * 0.8); g.fillRect(X - r * 0.4, Y - r * 1.3, r * 0.8, r * 2.6); }
        else if (p.kind === 'spark') { g.globalAlpha = 1 - k; g.globalCompositeOperation = 'lighter'; g.drawImage(glow(p.c), X - r * 1.7, Y - r * 1.7, r * 3.4, r * 3.4); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(X - 0.7, Y - 0.7, 1.4, 1.4); }
        else { g.globalAlpha = 1 - k; g.fillStyle = p.c; g.beginPath(); g.arc(X, Y, r * (1 - k * 0.5), 0, TAU); g.fill(); } }
      g.globalAlpha = 1; this.parts = this.parts.filter((p) => p.t < p.life);
    }
    fog(dt) {
      // past the edge of the map the woods sink into the dark
      const vis = this.sim.players[this.side].vis, a = this.fogA, d = this.fogI.data, k = Math.min(1, dt * 5); for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
        const o = (y * F + x) * 4, p = x - OUT, q = y - OUT, far = Math.max(-p, -q, p - N + 1, q - N + 1), e = clamp(q, 0, N - 1) * N + clamp(p, 0, N - 1); if (far <= 0) a[e] += ((vis[e] ? 0 : 1) - a[e]) * k; d[o] = 10; d[o + 1] = 19; d[o + 2] = 30; d[o + 3] = far <= 0 ? a[e] * 112 : mix(a[e] * 112, 250, clamp(far / 8.5));
      } this.fogG.putImageData(this.fogI, 0, 0);
      this.flat((g) => { g.imageSmoothingEnabled = true; g.drawImage(this.fogC, -OUT * T, -OUT * T, F * T, F * T); });
    }
    // Health and names over everything's head.
    bar(o, me) {
      const { g } = this, box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      if (o.e) { const e = o.e, w = e.def.role === 'core' ? 84 : 58, y = o.Y - I.tall(e.type) * I.VZ - 16, x = o.X - w / 2, shut = !this.sim.open(e); if (shut && e.hp >= e.max) return; box(x - 1.5, y - 1.5, w + 3, 8, 'rgba(10,14,20,.8)'); box(x, y, w * e.hp / e.max, 5, shut ? '#9aa4ae' : SIDE[e.owner]); return; }
      const u = o.u; if (u.hp <= 0 || o.top === undefined) return; const x = o.bx, y = o.top, mine = u === me, c = mine ? '#5fe07a' : SIDE[u.owner];
      if (!u.hero) { if (u.hp >= u.max) return; const w = u.r * 2.3; box(x - w / 2 - 1, y - 1, w + 2, 5, 'rgba(10,14,20,.75)'); box(x - w / 2, y, w * clamp(u.hp / u.max), 3, c); return; }
      const w = 50, all = Math.max(u.max, u.hp + u.sh), q = w / all, X = x - w / 2 + 6; box(X - 1.5, y - 1.5, w + 3, 12, 'rgba(10,14,20,.85)'); box(X, y, u.hp * q, 6, c); box(X, y, u.hp * q, 2, 'rgba(255,255,255,.28)'); if (u.sh > 1) box(X + u.hp * q, y, u.sh * q, 6, '#e6f3ff'); g.fillStyle = 'rgba(10,14,20,.55)'; for (let h = 250; h < all; h += 250) g.fillRect(X + h * q, y, 0.8, 4); box(X, y + 7, w * clamp(u.mp / u.mpMax), 2, '#6fa8ff');
      g.fillStyle = '#141b24'; g.beginPath(); g.arc(X - 5, y + 4, 8, 0, TAU); g.fill(); g.strokeStyle = c; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#fff'; g.font = '800 9px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(u.lvl, X - 5, y + 4.4);
      g.font = '700 8.5px Nunito, system-ui, sans-serif'; g.lineWidth = 2.5; g.strokeStyle = 'rgba(8,12,18,.8)'; g.strokeText(u.name, x + 6, y - 6.5); g.fillStyle = mine ? '#d6ffdf' : u.owner === this.side ? '#dcebff' : '#ffdcdc'; g.fillText(u.name, x + 6, y - 6.5);
    }
    talk(dt) {
      const g = this.g; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const w of this.words) { w.t += dt; const k = w.t / w.life, X = I.x(w.x, w.y), Y = I.y(w.x, w.y, w.z) - 26 * (1 - (1 - k) ** 2), s = w.size * (k < 0.12 ? 0.6 + k * 5 : 1.2 - Math.min(0.2, k)); g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; g.font = `900 ${s}px Nunito, system-ui, sans-serif`; g.lineWidth = 3; g.strokeStyle = 'rgba(12,14,22,.85)'; g.strokeText(w.s, X, Y); g.fillStyle = w.c; g.fillText(w.s, X, Y); if (w.coin) { g.fillStyle = '#ffc62e'; g.beginPath(); g.arc(X - s * 1.1, Y, s * 0.34, 0, TAU); g.fill(); } } g.globalAlpha = 1; this.words = this.words.filter((w) => w.t < w.life);
    }
    // The small map: the painted ground turned flat, once.
    minimap(size) { const c = K.canvas(size, size), g = c.getContext('2d'), k = size / W, G = K.GROUND, s = G.SZ / G.S; g.scale(k, k / 0.577); for (const [i, q] of this.squares) if (q.complete && q.width) g.drawImage(q, G.X0 + (i % 100) * s, G.Y0 + Math.floor(i / 100) * s, s + 2, s + 2); return c; }
  };
})(globalThis.K);
