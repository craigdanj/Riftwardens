// Ties it together: loading, starting a match, the clock, sounds and the camera.
(function (K) {
  const T = K.TILE, DT = K.DT, I = K.ISO, hyp = Math.hypot, G = K.game = { S: null, me: null, paused: false }, faces = {}, heads = {}, cards = {}, frame = () => new Promise((ok) => setTimeout(ok, 0));
  K.face = (id, foe) => faces[id + (foe ? 1 : 0)]; K.head = (id, foe) => heads[id + (foe ? 1 : 0)]; K.card = (id) => cards[id];
  const crop = (im, [x, y, s], n = 112) => { const c = K.canvas(n, n), W = im.width; c.getContext('2d').drawImage(im, (x - s / 2) * W, (y - s / 2) * W, s * W, s * W, 0, 0, n, n); return c.toDataURL(); };
  G.cmd = (c) => (G.S && G.me && G.S.winner === null ? G.S.cmd(G.me.id, c) : false);
  // Heroes and minions are in files of their own; a building may have a second picture for its moving part.
  const PARTS = { howitzer: ['howitzer-top'], lasher: ['lasher-top'] }, ALIVE = ['mote', 'nipper', 'rigger', 'bastion', 'mite'];

  async function boot() {
    const U = K.ui; U.screen('load'); G.R = new K.Renderer(document.getElementById('view'));
    try {
      const ids = Object.keys(K.HEROES); await I.prepare(['portraits'], ids.flatMap((h) => [['face:' + h, 0], ['face:' + h, 1]])); for (const h of ids) { faces[h + 0] = K.PICS['face:' + h].src; faces[h + 1] = I.sheet('face:' + h, 1).c.toDataURL('image/webp', 0.9); { const [x, y, s] = K.HEROES[h].face, k = s * 1.75; cards[h] = crop(I.sheet('face:' + h, 0).c, [x, y + k * 0.1, k], 260); } for (const s of [0, 1]) heads[h + s] = crop(I.sheet('face:' + h, s).c, K.HEROES[h].face); U.progress(0.1 + 0.9 * (ids.indexOf(h) + 1) / ids.length); await frame(); }
    } catch (e) { U.progress(0, 'Something is missing: ' + e.message); return; }
    U.menu(); const s = document.createElement('script'); s.src = 'js/music.js'; s.onload = () => K.audio.music(document.body.dataset.screen === 'menu'); document.head.append(s); addEventListener('pointerdown', () => K.audio.unlock(), { once: true }); requestAnimationFrame(loop);
  }

  let busy = false;
  G.start = async function ({ hero, size = 3, level = 'normal', seed = (Math.random() * 1e9) | 0 }) {
    if (busy) return; busy = true; const U = K.ui; U.open('end', false); U.progress(0, 'Waking the woods'); U.screen('load'); K.audio.music(false); G.S = null; G.paused = false; await frame();
    try {
      const all = Object.keys(K.HEROES), draw = (n, not) => { const l = all.filter((h) => !not.includes(h)), out = []; while (out.length < n) out.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]); return out; }, ours = [hero, ...draw(size - 1, [hero])], theirs = draw(size, size < 5 ? ours : []);
      const race = K.HEROES[hero].base, races = [race, K.RACES[race].rival], pay = K.LEVELS[level].gold, ally = level === 'easy' ? 'normal' : level, S = new K.Sim({ teams: [ours.map((h, i) => ({ hero: h, bot: i > 0 })), theirs.map((h) => ({ hero: h, bot: true, gold: pay }))], races, seed });
      const want = [], books = new Set(['scenery', 'landmarks', 'minions']); for (const s of [0, 1]) { const r = K.RACES[races[s]]; for (const b of [r.core, r.barracks, r.tower]) { books.add(b); want.push([b, s], [b + ':top', s]); for (const p of PARTS[b] || []) books.add(p); } for (const h of [ours, theirs][s]) { books.add(K.HEROES[h].art); want.push([K.HEROES[h].art, s]); } for (const m of ALIVE) want.push([m, s]); } if ([...ours, ...theirs].includes('bram')) want.push(['boar', 0]);
      let last = 0; const R = G.R, rest = async (k) => { U.progress(0.1 + k * 0.7); if (performance.now() - last > 40) { await frame(); last = performance.now(); } };
      await I.prepare([...books], () => { for (const t of Object.keys(K.PICS)) if (SCENE.has(t)) want.push([t, 0]); return want; }, rest); U.progress(0.82, 'Raising the towers'); await frame(); R.load(S, 0); await R.warm(); U.progress(1);
      Object.assign(G, { S, me: S.heroes[0], bots: new K.Bots(S, [ally, level]), acc: 0, over: 0, done: false, view: null }); R.cam.z = R.base; R.look(G.me.x, G.me.y); U.begin();
    } catch (e) { console.error(e); U.progress(0, 'The match could not start: ' + e.message); await new Promise((ok) => setTimeout(ok, 2500)); U.menu(); } finally { busy = false; }
  };
  G.leave = () => { G.S = null; G.paused = false; K.ui.menu(); K.audio.music(true); };
  // Everything in the scenery files, whatever else has been opened.
  const SCENE = { has: (t) => !t.startsWith('face:') && !K.HEROES[t] && t !== 'boar' && !ALIVE.includes(t) && !K.BUILDINGS[t.split(':')[0]] && !Object.values(K.HEROES).some((h) => h.art === t) && t !== 'bastion:top' };

  // ---- sounds ----
  const CAST = { rock: 'lash', rune: 'lance', storm: 'nova', shard: 'blade', root: 'lash', web: 'web', sap: 'spit', shell: 'siege', big: 'siege', smoke: 'flame', toast: 'bolt', fire: 'flame', zap: 'arc', heal: 'ready', steel: 'blade', dagger: 'cut', moon: 'blade', axe: 'claw', howl: 'alert', stampede: 'collapse', light: 'beam', dark: 'web', venom: 'spore' }, SHOT = { dagger: 'cut', axe: 'claw', light: 'bolt', dark: 'web', venom: 'spit' }, BLOW = { rock: 'boom', storm: 'lance', shard: 'blade', root: 'boom', web: 'web', sap: 'spore', big: 'boom', toast: 'burst', fire: 'flame', zap: 'arc', heal: 'stim', rune: 'nova', steel: 'cut', dagger: 'cut', moon: 'blade', axe: 'claw', howl: 'stim', stampede: 'boom', light: 'nova', dark: 'web', venom: 'spore' };
  function hear(e) {
    const A = K.audio, me = G.me, c = G.ear, at = (x, y) => { const d = hyp(x - c.x, y - c.y); return Math.max(0, 1 - d / (13 * T)); }, pan = (x, y) => (I.x(x, y) - I.x(c.x, c.y)) / 420, play = (n, v = 1) => { if (e.x === undefined || G.R.seen(e.x, e.y, e.owner)) A.play(n, v * at(e.x, e.y), pan(e.x, e.y)); };
    switch (e.e) {
      case 'shot': play(e.bld && e.fx === 'spit' ? 'spore' : SHOT[e.fx] || e.fx, e.hero ? 0.75 : e.bld ? 0.9 : 0.28); break; case 'cast': play(CAST[e.fx] || (e.kind === 'self' ? 'stim' : 'nova'), 0.9); break; case 'nova': play(BLOW[e.fx] || 'burst', e.small ? 0.5 : 1); break;
      case 'blink': play('blink'); break; case 'aid': play(e.heal ? 'ready' : 'web'); break; case 'die': play(e.bld ? 'collapse' : e.hero ? 'boom' : e.living ? 'squish' : 'cut', e.bld || e.hero ? 1 : 0.5); break;
      case 'gold': if (e.id === me.id) A.play('select', 0.5); break; case 'level': if (e.id === me.id) A.play('built', 0.9); break; case 'fell': A.play(e.owner === me.owner ? 'alert' : 'built', 0.8); break; case 'slain': if (e.id === me.id) A.play('lose', 0.6); else if (e.by === me.id) A.play('win', 0.6); break;
      case 'recall': if (e.id === me.id) A.play('anchor', 0.8); break; case 'over': A.play(e.winner === me.owner ? 'win' : 'lose'); break;
    }
  }

  // ---- every frame ----
  let then = 0;
  function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(0.1, (now - then) / 1000 || 0); then = now; const { S, R, me } = G, U = K.ui; if (!S || document.body.dataset.screen !== 'match') return; G.tick(dt);
  }
  G.tick = (dt) => {
    const { S, R, me } = G, U = K.ui, f = G.paused ? 0 : dt; G.acc += f; let n = 0; while (G.acc >= DT && n++ < 5) { G.acc -= DT; S.step(); G.bots.step(); const l = S.events; S.events = []; G.ear = me; for (const e of l) { R.event(e, me); hear(e); U.event(e); if (e.e === 'respawn' && e.id === me.id) { G.view = null; U.resume(); } if (e.e === 'slain' && e.id === me.id && navigator.vibrate) navigator.vibrate(60); if (e.e === 'over') { G.over = 0.01; const b = S.players[1 - e.winner].core; G.last = b; } } } if (n > 5) G.acc = 0;
    // the camera runs a little ahead of the hero; on the small map you can look elsewhere, and at the end it goes to the fallen base
    const a = Math.min(1, G.acc / DT), look = U.peek(), hx = me.px + (me.x - me.px) * a, hy = me.py + (me.y - me.py) * a, lead = me.moving && !me.dead ? 34 : 0, to = G.over || G.done ? G.last : look || { x: hx + Math.cos(me.dir) * lead, y: hy + Math.sin(me.dir) * lead }, v = G.view || (G.view = { x: to.x, y: to.y }), k = 1 - Math.exp(-f * (G.over ? 2.5 : look ? 14 : 5)); v.x += (to.x - v.x) * k; v.y += (to.y - v.y) * k; R.look(v.x, v.y);
    R.draw(me, a, f, U.aim()); U.frame(f); if (G.over && !G.done) { G.over += dt; if (G.over > 3.2) { G.over = 0; G.done = true; U.end(S.winner === me.owner); } }
  };
  addEventListener('resize', () => { if (!G.R) return; G.R.resize(); G.R.cam.z = G.R.base; });
  // The app calls these when it goes to the background and comes back.
  K.sleep = () => { K.audio.sleep(true); if (G.S && G.S.winner === null && !G.paused) K.ui.pause(true); }; K.wake = () => K.audio.sleep(false); document.addEventListener('visibilitychange', () => (document.hidden ? K.sleep() : K.wake()));
  addEventListener('load', boot);
})(globalThis.K);
