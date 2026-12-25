// The view from above, along the sides of the square map, so one base is bottom left and the other top right.
// The isometric view: how the flat world maps to the screen, and the painted pictures of everything in it.
// The match itself still runs on a flat square map and knows nothing about this.
(function (K) {
  const TAU = Math.PI * 2, VZ = 0.816, KY = 0.577;
  // "Plane" coordinates are screen pixels before zooming and scrolling.
  const I = K.ISO = {
    KY, VZ, ALT: 34, // ALT: how high flyers fly
    LIGHT: [-0.55, 0.25, 0.8],
    x: (x) => x, y: (x, y, z = 0) => y * KY - z * VZ,
    world: (X, Y) => ({ x: X, y: Y / KY }),
    angle: (a) => Math.atan2(Math.sin(a) * KY, Math.cos(a)),
  };
  // Painted ahead of time by tools/paint.js, one script per file of art/models/. A thing's pictures: n directions of each pose,
  // each cut out of one image: f holds x, y, width, height and the origin's place, six numbers per picture.
  K.PICS = {};
  const opened = new Map(), sheets = new Map(), key = (type, team) => type + '/' + (team ? 1 : 0);
  I.open = (name) => { if (!opened.has(name)) opened.set(name, new Promise((ok, no) => { const s = document.createElement('script'); s.src = name; s.onload = ok; s.onerror = () => { opened.delete(name); no(new Error('Could not load ' + name)); }; document.head.append(s); })); return opened.get(name); };
  // Get these pictures ready and forget the others. books: the files to read. want: [thing, side] pairs; without a side it is used by both. rest(share) lets the page breathe.
  I.prepare = async function (books, want, rest = () => {}) {
    await Promise.all(books.map((b) => I.open(`pics/${b}.js`))); if (typeof want === 'function') want = want();
    const keys = new Set(want.map(([t, team]) => key(t, team))); for (const [k, s] of sheets) if (!keys.has(k)) { s.c.width = s.c.height = 0; sheets.delete(k); }
    const todo = want.filter(([t, team], i) => K.PICS[t] && !sheets.has(key(t, team)) && want.findIndex(([q, v]) => key(q, v) === key(t, team)) === i); let n = 0;
    for (const [type, team] of todo) {
      const p = K.PICS[type], im = new Image(); im.src = p.src; await im.decode(); const c = K.canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
      if (team) { // everything is painted for blue: red's pictures have the blue turned to red
        const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
        if (p.glow) for (let i = 0; i < a.length; i += 4) { // supplied pictures shade from blue through cyan to white, so the change fades in instead of switching
          const r = a[i], q = a[i + 1], b = a[i + 2]; if (!a[i + 3] || b < 60 || q > b * 1.06) continue; const lo = b > 190 ? 1.06 : 1.26, t = Math.min(1, Math.max(0, (b / (r + 1) - lo) / 0.16));
          if (t < 1 && b < 150 && b > r * 0.9) { const k = Math.min(1, Math.max(0, (b / (q + 1) - 1.15) / 0.2)) * (1 - t); a[i + 2] = b + (q - b) * k; } // blue blended into brown is purple: take the blue out
          if (!t) continue;
          a[i] = r + (b - r) * t; a[i + 1] = q + (r + (q - r) * 0.18 - q) * t; a[i + 2] += (r + (q - r) * 0.28 - a[i + 2]) * t;
        } else for (let i = 0; i < a.length; i += 4) { const r = a[i], q = a[i + 1], b = a[i + 2]; if (a[i + 3] && b > r * 1.35 && b > q * 1.12 && b > 45) { a[i] = b; a[i + 1] = r + (q - r) * 0.25; a[i + 2] = r + (q - r) * 0.4; } }
        g.putImageData(d, 0, 0);
      }
      sheets.set(key(type, team), { ...p, src: null, c }); await rest(++n / todo.length);
    }
  };
  I.sheet = (type, team = 0) => sheets.get(key(type, team)) || sheets.get(key(type, 0)) || sheets.get(key(type, 1));
  I.has = (type) => !!K.PICS[type];
  I.poses = (type) => K.PICS[type].poses;
  // The pictures were painted looking across the map's corner, an eighth of a turn from how it is seen now.
  I.frame = (s, a, pose = 0) => (Math.min(pose, s.poses - 1) * s.n + (s.n > 1 ? ((Math.round((a / TAU - 0.125) * s.n) % s.n) + s.n) % s.n : 0)) * 6;
  // Draw it facing a, with its origin at plane position X,Y. from: hide this share of the picture from the top down.
  I.draw = function (g, s, a, pose, X, Y, k = 1, from = 0) {
    if (!s) return; const i = I.frame(s, a, pose), f = s.f, w = f[i + 2], h = f[i + 3], cut = Math.round(h * from), q = k / s.S;
    g.drawImage(s.c, f[i], f[i + 1] + cut, w, h - cut, X - f[i + 4] * q, Y - (f[i + 5] - cut) * q, w * q, (h - cut) * q);
  };
  I.tall = (type) => (K.PICS[type] ? K.PICS[type].top : 40);
  I.stats = () => ({ sheets: sheets.size, mb: [...sheets.values()].reduce((a, s) => a + s.c.width * s.c.height * 4, 0) / 1e6 });
})(globalThis.K);
