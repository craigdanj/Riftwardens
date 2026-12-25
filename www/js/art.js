// Team colours and button icons.
(function (K) {
  const TAU = Math.PI * 2;
  K.TEAMS = [
    { name: 'blue', main: '#2f6bff', dark: '#173a9c', light: '#8fb2ff', css: '#2f6bff', mini: '#4c86ff' },
    { name: 'red', main: '#e5304a', dark: '#8c1329', light: '#ff9aa6', css: '#e5304a', mini: '#ff4a5f' },
  ];
  K.canvas = function (w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // A square icon for buttons and portraits: the model, with units facing the viewer's left.
  K.icon = function (type, team, size) {
    const c = K.canvas(size * 2, size * 2), g = c.getContext('2d'), d = K.UNITS[type] || K.BUILDINGS[type], I = K.ISO, a = d.bld ? Math.PI * 0.25 : Math.PI * 0.875; g.scale(2, 2);
    const parts = [type, type + ':top'].filter(I.has).map((t) => I.sheet(t, team)), box = parts.map((s) => { const i = I.frame(s, a), f = s.f, q = 1 / s.S; return [-f[i + 4] * q, -f[i + 5] * q, (f[i + 2] - f[i + 4]) * q, (f[i + 3] - f[i + 5]) * q]; });
    const x0 = Math.min(...box.map((b) => b[0])), y0 = Math.min(...box.map((b) => b[1])), x1 = Math.max(...box.map((b) => b[2])), y1 = Math.max(...box.map((b) => b[3])), k = size * (d.bld ? 1.02 : 1.12) / Math.max(x1 - x0, y1 - y0);
    for (const s of parts) I.draw(g, s, a, 0, size / 2 - (x0 + x1) / 2 * k + (d.bld ? 0 : size * 0.06), size / 2 - (y0 + y1) / 2 * k, k); return c;
  };
})(globalThis.K);
