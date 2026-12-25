// Screens, buttons and touch controls. The match is only touched through K.game.
(function (K) {
  const $ = (id) => document.getElementById(id), T = K.TILE, hyp = Math.hypot, el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const store = { get(k, d) { try { return localStorage.getItem('lanes.' + k) || d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('lanes.' + k, v); } catch { /* fine */ } } };
  const set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; if (k === 'text') e.textContent = v; else if (k[0] === '-') e.style.setProperty(k, v); else e.classList.toggle(k, v); } };
  const G = K.game, U = K.ui = { pick: store.get('hero', 'grumble'), size: +store.get('size', 3), level: store.get('level', 'easy') }; if (!K.HEROES[U.pick]) U.pick = 'grumble'; if (!K.LEVELS[U.level]) U.level = 'easy';
  const face = (id, foe) => K.face(id, foe), mug = (id, foe) => `<div class="mug${foe ? ' foe' : ''}" style="background-image:url(${K.head(id, foe)})"></div>`, race = (h) => K.HEROES[h].race;
  U.screen = (s) => { document.body.dataset.screen = s; }; U.open = (id, on = true) => { $(id).classList.toggle('open', on); }; U.isOpen = (id) => $(id).classList.contains('open');
  U.progress = (k, text) => { $('loadb').firstElementChild.style.width = k * 100 + '%'; if (text) $('loadt').textContent = text; };

  // ---- choosing a hero ----
  const skill = (icon, tile, name, sub, desc) => `<div class="skill"><img alt="" src="${K.svg(icon, tile)}"><b>${name} <em>${sub}</em></b><small>${desc}</small></div>`;
  function choose(id) {
    U.pick = id; store.set('hero', id); const h = K.HEROES[id]; for (const b of $('heroes').children) { b.classList.toggle('on', b.dataset.id === id); b.setAttribute('aria-checked', b.dataset.id === id); }
    const big = $('big'); big.src = face(id); big.style.animation = 'none'; void big.offsetWidth; big.style.animation = '';
    const bar = (n, v, lo, hi) => `<span>${n}</span><i style="--v:${Math.max(0.08, Math.min(1, (v - lo) / (hi - lo))).toFixed(2)}"></i>`;
    $('who').innerHTML = `<h2>${h.name}</h2><p><em>${h.title}, ${h.role.toLowerCase()}</em><br>${h.about}</p><div class="stats">${bar('Health', h.hp[0] + h.hp[1] * 5, 700, 1300)}${bar('Attack', h.ad[0] / h.w.cd, 28, 58)}${bar('Reach', h.w.range, 0, 6)}${bar('Speed', h.speed, 94, 115)}</div>`;
    $('kit').innerHTML = skill(h.abilities[0].icon, h.race, h.abilities[0].name, '', h.abilities[0].desc) + skill(h.abilities[1].icon, h.race, h.abilities[1].name, '', h.abilities[1].desc) + skill(h.abilities[2].icon, h.race, h.abilities[2].name, 'from level 5', h.abilities[2].desc) + `<div><small><b style="color:var(--gold)">${h.passive.name}:</b> ${h.passive.desc}</small></div>`;
  }
  function radios(box, list, now, f) { box.innerHTML = ''; for (const [v, name] of list) { const b = el('button', 'pick' + (v === now ? ' on' : ''), name); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === now); b.onclick = () => { K.audio.play('click'); for (const q of box.children) { q.classList.toggle('on', q === b); q.setAttribute('aria-checked', q === b); } f(v); }; box.append(b); } }
  U.menu = () => {
    if (!$('heroes').children.length) {
      for (const [id, h] of Object.entries(K.HEROES)) { const b = el('button', 'hero ' + h.race, `<span>${h.name}</span>`); b.dataset.id = id; b.setAttribute('role', 'radio'); b.style.setProperty('--face', `url(${face(id)})`); b.onclick = () => { K.audio.unlock(); K.audio.play('select'); choose(id); }; $('heroes').append(b); }
      radios($('sizes'), [[1, '1 v 1'], [3, '3 v 3'], [5, '5 v 5']], U.size, (v) => { U.size = v; store.set('size', v); }); radios($('levels'), Object.entries(K.LEVELS).map(([k, l]) => [k, l.name]), U.level, (v) => { U.level = v; store.set('level', v); });
    } choose(U.pick); U.screen('menu');
  };

  // ---- the match ----
  let S, me, R, pads, miniBg, tips, says; const abs = [0, 1, 2].map((i) => $('ab' + i));
  U.begin = () => {
    ({ S, me, R } = G); const D = me.def; $('feed').innerHTML = ''; says = []; $('face').style.setProperty('--face', `url(${K.head(D.id)})`); miniBg = null;
    abs.forEach((b, i) => { const a = D.abilities[i]; b.innerHTML = `<div class="ic" style="background-image:url(&quot;${K.svg(a.icon, D.race)}&quot;)"></div><b></b><div class="pips">${'<i></i>'.repeat(i < 2 ? 5 : 2)}</div><kbd>${'QER'[i]}</kbd><button class="up" aria-label="Improve ${a.name}">+</button>`; b._parts = { ic: b.children[0], n: b.children[1], pips: [...b.children[2].children], up: b.children[4] }; b._parts.up.onpointerdown = (e) => { e.stopPropagation(); rank(i); }; b.className = 'ab'; for (const k of ['none', 'dry', 'on']) b['_' + k] = undefined; });
    pads = {}; for (const [id, side] of [['ours', 0], ['theirs', 1]]) { $(id).innerHTML = ''; for (const h of S.heroes) if (h.owner === side) { const m = el('div', 'mug', '<i></i><span></span>'); m.style.backgroundImage = `url(${K.head(h.def.id, side)})`; $(id).append(m); pads[h.id] = m; } }
    tips = store.get('taught') ? [] : [
      [2, () => true, touch() ? 'Put your left thumb down and drag to walk. The big button on the right attacks.' : 'Walk with W A S D, or right-click a spot. Hold Space to attack whatever is near.'],
      [11, () => true, 'Small helpers march down every lane. Walk behind them: towers shoot at them first, and at you if you go alone.'],
      [24, () => true, 'Land the finishing blow on enemy helpers to earn gold, then spend it in the shop at home.'],
      [40, () => me.pts > 0, 'You have a point to spend. Press the + on one of your abilities.'],
      [60, () => me.hp < me.max * 0.45, 'You are badly hurt. Step away from the fight and press the little house to go home and heal.'],
      [80, () => true, 'Break the towers in a lane, then the building behind them, then the big one at the heart of their base.'],
    ].map(([t, f, s]) => ({ t, f, s })); tipFor = 0; $('tip').hidden = true; bag(); U.open('end', false); U.screen('match');
  };
  let tipFor = 0; const touch = () => !document.body.classList.contains('keys');
  const rank = (i) => { if (G.cmd({ c: 'rank', i })) K.audio.play('ready'); };
  function bag() { const l = me.items.map((id) => `<img alt="${K.ITEMS[id].name}" src="${K.svg(K.ITEMS[id].icon)}">`); while (l.length < K.SLOTS) l.push('<s></s>'); $('bag').innerHTML = l.join(''); if (U.isOpen('shop')) shop(); }
  U.say = (html, cls = '', secs = 3.5) => { const e = el('div', 'say ' + cls, html); $('feed').append(e); says.push({ e, t: secs }); if (says.length > 4) says.shift().e.remove(); };
  U.event = (e) => {
    const of = (id) => S.heroes.find((h) => h.id === id);
    if (e.e === 'slain') { const v = of(e.id), k = of(e.by), good = v.owner !== me.owner, nice = k === me ? { 2: 'Two in a row', 3: 'Three in a row', 5: 'Unstoppable' }[e.streak] : null; U.say(k ? `${mug(k.def.id, k.owner)} ${k === me ? 'You' : k.name} took down ${v === me ? 'you' : v.name} ${mug(v.def.id, v.owner)}` : `${mug(v.def.id, v.owner)} ${v === me ? 'You were' : v.name + ' was'} taken down`, good ? 'good' : 'bad'); if (e.first) U.say('First takedown', 'big'); if (nice) U.say(nice, 'big'); }
    if (e.e === 'fell') { const good = e.owner !== me.owner, L = { top: 'top', mid: 'middle', bot: 'bottom' }[e.lane]; U.say(e.role === 'tower' ? (good ? `Their ${L} tower is down` : `Your ${L} tower is down`) : good ? `Their ${L} base is broken. The heart is open!` : `Your ${L} base is broken. Protect the heart!`, good ? 'good' : 'bad', 4.5); }
    if (e.e === 'wall' && e.id === me.id && !says.some((s) => s.wall)) { U.say('Abilities only work on heroes and helpers', '', 1.8); says[says.length - 1].wall = true; }
    if (e.e === 'wave') U.say('The first helpers are on their way', 'big');
    if (e.e === 'buy' && e.id === me.id) bag();
  };
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  let slow = 0; U.frame = (dt) => {
    says = says.filter((s) => { s.t -= dt; if (s.t <= 0) s.e.remove(); return s.t > 0; }); const D = me.def;
    abs.forEach((b, i) => { const p = b._parts, r = me.ranks[i], cd = me.cds[i]; set(b, 'none', !r); set(b, 'dry', r > 0 && cd <= 0 && me.mp < S.cost(me, i)); set(b, 'on', !!aim && aim.i === i); set(p.ic, '--cd', cd > 0 ? (cd / me.cdm[i]).toFixed(3) : '0'); set(p.n, 'text', cd > 0 ? (cd < 1 ? cd.toFixed(1) : String(Math.ceil(cd))) : ''); p.pips.forEach((q, k) => set(q, 'y', k < r)); const up = S.canRank(me, i); if (p.up.hidden === up) p.up.hidden = !up; });
    const all = Math.max(me.max, me.hp + me.sh), [hp, mp] = $('bars').children; hp.children[0].style.width = me.hp / all * 100 + '%'; hp.children[1].style.left = me.hp / all * 100 + '%'; hp.children[1].style.width = me.sh / all * 100 + '%'; set(hp.children[2], 'text', `${Math.ceil(me.hp)} / ${me.max}`); mp.children[0].style.width = me.mp / me.mpMax * 100 + '%'; set(mp.children[1], 'text', `${Math.floor(me.mp)} / ${me.mpMax}`);
    set($('face'), '--xp', me.lvl >= K.MAX_LEVEL ? '1' : (me.xp / K.xpFor(me.lvl)).toFixed(2)); set($('lvl'), 'text', String(me.lvl)); set($('gold'), 'text', String(Math.floor(me.gold))); set($('clock'), 'text', clock(S.time)); set($('k0'), 'text', String(S.players[0].kills)); set($('k1'), 'text', String(S.players[1].kills));
    const want = G.bots.wants(me); set($('shopb'), 'can', !!want && me.gold >= K.ITEMS[want].cost && (me.dead || S.atHome(me))); set($('atk'), 'on', me.atk); set($('recall'), 'on', me.recall > 0); $('dead').hidden = !me.dead; if (me.dead) set($('back'), 'text', String(Math.ceil(me.back)));
    for (const h of S.heroes) { const m = pads[h.id]; set(m, 'out', h.dead); set(m.lastChild, 'text', h.dead ? String(Math.ceil(h.back)) : ''); set(m.firstChild, '--v', (h.hp / h.max).toFixed(2)); }
    if (tipFor > 0 && (tipFor -= dt) <= 0) $('tip').hidden = true; const t = tips.findIndex((q) => S.time > q.t && q.f()); if (tipFor <= 0 && t >= 0) { $('tip').textContent = tips[t].s; $('tip').hidden = false; tipFor = 7.5; tips.splice(t, 1); if (!tips.length || S.time > 80) store.set('taught', 1); }
    if ((slow -= dt) <= 0) { slow = 0.12; mini(); if (U.isOpen('board')) table($('board')); if (U.isOpen('shop')) { const k = Math.floor(me.gold / 25) + '/' + (me.dead || S.atHome(me)); if (k !== shopKey) shop(); } }
  };
  // The small map, tilted like the real one.
  function mini() {
    const c = $('mini'), r = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * q), h = Math.round(r.height * q); if (!w) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; miniBg = null; } if (!miniBg) miniBg = R.minimap(512); const g = c.getContext('2d'), I = K.ISO, W = K.N * T, k = Math.min(w / (2 * W * I.A), h / (2 * W * I.KY)), at = (x, y) => [w / 2 + I.x(x, y) * k, I.y(x, y) * k + (h - 2 * W * I.KY * k) / 2], s = 2 * W * I.A * k;
    g.clearRect(0, 0, w, h); g.save(); g.beginPath(); for (const [x, y] of [[0, 0], [W, 0], [W, W], [0, W]]) g.lineTo(...at(x, y)); g.clip(); g.drawImage(miniBg, w / 2 - s / 2, at(0, 0)[1], s, 2 * W * I.KY * k); g.fillStyle = 'rgba(8,18,26,.22)'; g.fillRect(0, 0, w, h); g.restore(); const col = ['#5fa6ff', '#ff5358'], dot = (x, y, d, c0, e = '#0b141c') => { g.fillStyle = e; g.beginPath(); g.arc(x, y, d + q, 0, 7); g.fill(); g.fillStyle = c0; g.beginPath(); g.arc(x, y, d, 0, 7); g.fill(); };
    for (const b of S.blds) { const [x, y] = at(b.x, b.y), d = (b.def.role === 'core' ? 5 : b.def.role === 'barracks' ? 3.4 : 2.9) * q; g.fillStyle = '#0b141c'; g.fillRect(x - d - q, y - d - q, 2 * d + 2 * q, 2 * d + 2 * q); g.fillStyle = col[b.owner]; g.fillRect(x - d, y - d, 2 * d, 2 * d); }
    for (const u of S.units) if (!u.hero && S.canSee(me.owner, u)) { const [x, y] = at(u.x, u.y); g.fillStyle = col[u.owner]; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
    for (const u of S.heroes) if (!u.dead && S.canSee(me.owner, u)) dot(...at(u.x, u.y), (u === me ? 4.6 : 4) * q, u === me ? '#8dffb0' : col[u.owner], u === me ? '#fff' : '#0b141c');
    const v = [[0, 0], [R.w, 0], [R.w, R.h], [0, R.h]].map(([x, y]) => { const p = R.toWorld(x, y); return at(p.x, p.y); }); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = q; g.strokeRect(v[0][0], v[0][1], v[2][0] - v[0][0], v[2][1] - v[0][1]); mini.at = { k, w, h, q, top: at(0, 0)[1] };
  }

  // ---- shop, scoreboard, pause, end ----
  let shopKey = ''; function shop() {
    const home = me.dead || S.atHome(me), next = G.bots.wants(me); shopKey = Math.floor(me.gold / 25) + '/' + home; $('gold2').textContent = Math.floor(me.gold) + ' gold'; $('shopn').textContent = home ? 'Tap to buy.' : 'You can buy only at home. Press the little house to go there.'; $('wares').innerHTML = '';
    for (const [id, d] of Object.entries(K.ITEMS)) { const ok = home && me.gold >= d.cost && me.items.length < K.SLOTS && !(d.one && me.items.includes(id)), b = el('button', 'ware' + (ok ? '' : ' poor') + (id === next ? ' next' : ''), `<img alt="" src="${K.svg(d.icon)}"><span>${d.name}</span><b>${d.cost}</b><small>${d.desc}</small>`); b.onclick = () => { if (G.cmd({ c: 'buy', item: id })) { K.audio.play('built'); bag(); } else K.audio.play('error'); }; $('wares').append(b); }
    const m = $('mine'); m.innerHTML = 'Yours'; me.items.forEach((id, i) => { const d = K.ITEMS[id], b = el('button', '', `<img alt="${d.name}" src="${K.svg(d.icon)}">`); b.title = `Sell for ${Math.round(d.cost * 0.6)}`; b.onclick = () => { if (b.dataset.sure) { if (G.cmd({ c: 'sell', i })) { K.audio.play('place'); bag(); shop(); } } else { b.dataset.sure = 1; $('shopn').textContent = `Tap ${d.name} again to sell it for ${Math.round(d.cost * 0.6)} gold.`; } }; m.append(b); }); for (let i = me.items.length; i < K.SLOTS; i++) m.append(el('s'));
  }
  function table(box) { box.querySelector('.table').innerHTML = `<div class="row head"><span></span><span>Hero</span><span>Level</span><span>Won / lost / helped</span><span>Helpers</span><span>Gold</span><span>Items</span></div>` + [0, 1].map((s) => S.heroes.filter((h) => h.owner === s).map((h) => `<div class="row${s ? ' foe' : ''}${h === me ? ' me' : ''}">${mug(h.def.id, s)}<span>${h === me ? 'You, ' : ''}${h.name}</span><span>${h.lvl}</span><span>${h.k} / ${h.d} / ${h.a}</span><span>${h.cs}</span><span>${h.earned + 500}</span><div>${h.items.map((id) => `<img alt="${K.ITEMS[id].name}" src="${K.svg(K.ITEMS[id].icon)}">`).join('')}</div></div>`).join('')).join(''); }
  U.pause = (on) => { G.paused = on; U.open('pause', on); drop(); if (!on) return; $('vol').value = K.audio.volume; const D = me.def; $('skills').innerHTML = D.abilities.map((a, i) => { const v = S.value(me, i, Math.max(1, me.ranks[i])); return skill(a.icon, D.race, a.name, `${Math.round(v.cost)} mana, every ${v.cd.toFixed(0)} s${v.hit ? `, ${Math.round(v.hit.dmg)} damage` : ''}`, a.desc); }).join('') + `<div><small><b style="color:var(--gold)">${D.passive.name}:</b> ${D.passive.desc}</small></div>`; };
  U.end = (won) => { drop(); for (const s of ['shop', 'board', 'pause']) U.open(s, false); $('banner').src = `art/hud/${won ? 'victory' : 'defeat'}.webp`; $('banner').alt = won ? 'Victory' : 'Defeat'; $('endn').textContent = `${won ? 'Their base has fallen' : 'Your base has fallen'} after ${clock(S.time)}. ${me.name} took down ${me.k} and helped with ${me.a}.`; table($('end')); U.open('end'); };

  // ---- controls ----
  let stick = null, aim = null, mouse = { x: 0, y: 0 }, peek = null; const keys = new Set(), playing = () => document.body.dataset.screen === 'match' && G.S && !G.paused && G.S.winner === null;
  const flat = (dx, dy) => { const p = K.ISO.world(dx, dy), l = hyp(p.x, p.y) || 1; return { x: p.x / l, y: p.y / l }; };
  function drop() { if (stick) { stick = null; $('stick').hidden = true; } aim = null; peek = null; keys.clear(); $('cancel').hidden = true; if (me && !me.dead) { G.cmd({ c: 'dir' }); G.cmd({ c: 'atk', on: false }); } } U.drop = drop;
  const byKeys = (on) => document.body.classList.toggle('keys', on);
  // Where an ability goes when the button is only tapped: the best target in reach, or straight ahead.
  function guess(i) {
    const a = me.def.abilities[i], r = (a.range || 0) * T, see = (u) => u.owner !== me.owner && !u.dead && S.canSee(me.owner, u) && hyp(u.x - me.x, u.y - me.y) < r + ((a.radius || 0) * T) * 0.7; let t = null;
    if (a.hit) { const near = (l) => l.filter(see).sort((p, q) => hyp(p.x - me.x, p.y - me.y) - hyp(q.x - me.x, q.y - me.y))[0], now = S.get(me.target); t = now && now.hero && see(now) ? now : near(S.heroes) || near(S.units); }
    if (t) { const d = hyp(t.x - me.x, t.y - me.y), w = (a.v ? d / a.v : 0) + (a.delay || 0); return { x: t.x + (t.x - t.px) / K.DT * w * 0.7, y: t.y + (t.y - t.py) / K.DT * w * 0.7 }; } const q = me.way ? Math.atan2(me.way.y, me.way.x) : me.dir, k = r || 100; return { x: me.x + Math.cos(q) * k, y: me.y + Math.sin(q) * k };
  }
  const spot = () => { const a = me.def.abilities[aim.i]; if (aim.key) return R.toWorld(mouse.x, mouse.y); if (hyp(aim.dx, aim.dy) < 14) return guess(aim.i); const p = flat(aim.dx, aim.dy), k = Math.min(1, hyp(aim.dx, aim.dy) / 85) * Math.min(a.range || 1, 14) * T; return { x: me.x + p.x * k, y: me.y + p.y * k }; };
  U.aim = () => { if (!aim || me.dead) return null; const a = me.def.abilities[aim.i], p = spot(); return { h: me, a, x: p.x, y: p.y, off: aim.off || !S.ready(me, aim.i) }; };
  U.peek = () => peek;
  const take = (i, more) => { if (!playing() || me.dead) return; if (!me.ranks[i]) { if (S.canRank(me, i)) rank(i); else K.audio.play('error'); return; } aim = { i, dx: 0, dy: 0, off: false, ...more }; };
  function loose() { const q = aim; if (!q) return; const p = spot(); aim = null; $('cancel').hidden = true; if (q.off || !playing()) return; const why = me.dead ? null : me.cds[q.i] > 0 ? 'Not ready yet' : me.mp < S.cost(me, q.i) ? 'Not enough mana' : null; if (!G.cmd({ c: 'cast', i: q.i, x: p.x, y: p.y, aimed: q.key || hyp(q.dx, q.dy) >= 14 })) { K.audio.play('error'); if (why && !says.some((s) => s.e.textContent === why)) U.say(why, '', 1.2); } }
  abs.forEach((b, i) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); K.audio.unlock(); if (e.pointerType !== 'mouse') byKeys(false); b.setPointerCapture(e.pointerId); take(i, { id: e.pointerId, x0: e.clientX, y0: e.clientY }); if (aim) $('cancel').hidden = false; });
    b.addEventListener('pointermove', (e) => { if (!aim || aim.id !== e.pointerId) return; aim.dx = e.clientX - aim.x0; aim.dy = e.clientY - aim.y0; const r = $('cancel').getBoundingClientRect(); aim.off = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; $('cancel').classList.toggle('on', aim.off); });
    b.addEventListener('pointerup', (e) => { if (aim && aim.id === e.pointerId) loose(); }); b.addEventListener('pointercancel', () => { aim = null; $('cancel').hidden = true; });
  });
  const hold = (b, f) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (e.pointerType !== 'mouse') byKeys(false); if (playing()) f(true); }); for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => { if (S && me) f(false); }); };
  hold($('atk'), (on) => G.cmd({ c: 'atk', on })); $('recall').onclick = () => { if (playing()) G.cmd({ c: 'recall' }); };
  const V = $('view');
  // The enemy under a finger or the pointer.
  const under = (x, y, r = 34) => { let best = null, bd = r; for (const u of [...S.units, ...S.blds]) { if (u.owner === me.owner || !S.canSee(me.owner, u)) continue; const p = R.toScreen(u.x, u.y, u.kind === 'bld' ? 26 : 14), d = hyp(p.x - x, p.y - y) - (u.kind === 'bld' ? 34 : u.hero ? 10 : 0); if (d < bd) { bd = d; best = u; } } return best; };
  const order = (x, y) => { const t = under(x, y, 18); if (t) { G.cmd({ c: 'attack', id: t.id }); R.mark(t.x, t.y, true); } else { const p = R.toWorld(x, y); G.cmd({ c: 'move', x: p.x, y: p.y }); R.mark(p.x, p.y); } };
  let walking = null; // the mouse button is held down: keep walking after it
  V.addEventListener('pointerdown', (e) => {
    if (!playing()) return; e.preventDefault(); K.audio.unlock(); if (U.isOpen('shop')) U.open('shop', false); if (e.pointerType === 'mouse') { byKeys(true); if (!me.dead) { order(e.clientX, e.clientY); walking = { id: e.pointerId, t: 0 }; V.setPointerCapture(e.pointerId); } return; }
    byKeys(false); V.setPointerCapture(e.pointerId); if (!stick && e.clientX < innerWidth * 0.45) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; const s = $('stick'); s.hidden = false; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstElementChild.style.transform = ''; } else { const t = under(e.clientX, e.clientY); if (t && !me.dead) { G.cmd({ c: 'attack', id: t.id }); R.mark(t.x, t.y, true); } }
  });
  V.addEventListener('pointermove', (e) => {
    mouse = { x: e.clientX, y: e.clientY }; if (walking && walking.id === e.pointerId && playing() && !me.dead && performance.now() - walking.t > 120) { walking.t = performance.now(); if (!(me.order && me.order.t === 'attack')) { const p = R.toWorld(e.clientX, e.clientY); G.cmd({ c: 'move', x: p.x, y: p.y }); } }
    if (!stick || e.pointerId !== stick.id) return; const m = $('stick').offsetWidth * 0.42; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const l = hyp(dx, dy); if (l > m) { dx *= m / l; dy *= m / l; } $('stick').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; if (playing() && !me.dead) G.cmd(l > m * 0.22 ? { c: 'dir', ...flat(dx, dy) } : { c: 'dir' }); stick.dir = l > m * 0.22 ? flat(dx, dy) : null;
  });
  for (const k of ['pointerup', 'pointercancel']) V.addEventListener(k, (e) => { if (walking && walking.id === e.pointerId) walking = null; if (stick && e.pointerId === stick.id) { stick = null; $('stick').hidden = true; if (S) G.cmd({ c: 'dir' }); } });
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; }); addEventListener('contextmenu', (e) => e.preventDefault());
  // After coming back to life the stick may still be held.
  U.resume = () => { if (stick && stick.dir) G.cmd({ c: 'dir', ...stick.dir }); else walk(); };
  const mapSpot = (e) => { const r = $('mini').getBoundingClientRect(), m = mini.at; if (!m) return; const X = ((e.clientX - r.left) * m.q - m.w / 2) / m.k, Y = ((e.clientY - r.top) * m.q - m.top) / m.k, p = K.ISO.world(X, Y), W = K.N * T; peek = { x: Math.max(0, Math.min(W, p.x)), y: Math.max(0, Math.min(W, p.y)) }; };
  $('map').addEventListener('pointerdown', (e) => { if (playing()) { $('map').setPointerCapture(e.pointerId); mapSpot(e); } }); $('map').addEventListener('pointermove', (e) => { if (peek) mapSpot(e); }); for (const k of ['pointerup', 'pointercancel']) $('map').addEventListener(k, () => { peek = null; });

  const WAY = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }, CAST = { KeyQ: 0, KeyE: 1, KeyR: 2 };
  function walk() { let dx = 0, dy = 0; for (const k of keys) if (WAY[k]) { dx += WAY[k][0]; dy += WAY[k][1]; } if (me && !me.dead) G.cmd(dx || dy ? { c: 'dir', ...flat(dx, dy) } : { c: 'dir' }); }
  addEventListener('keydown', (e) => {
    if (document.body.dataset.screen !== 'match' || !S || S.winner !== null) return; if (e.code === 'Tab') { e.preventDefault(); if (!e.repeat) { table($('board')); U.open('board'); } return; } if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
    if (e.code === 'Escape') { if (U.isOpen('shop')) U.open('shop', false); else U.pause(!G.paused); return; } if (G.paused) return; byKeys(true); K.audio.unlock();
    if (WAY[e.code]) { keys.add(e.code); walk(); } else if (CAST[e.code] !== undefined) { if (e.shiftKey) rank(CAST[e.code]); else take(CAST[e.code], { key: e.code }); } else if (e.code === 'Space') { e.preventDefault(); G.cmd({ c: 'atk', on: true }); } else if (e.code === 'KeyB') G.cmd({ c: 'recall' }); else if (e.code === 'KeyP') toggleShop();
  });
  addEventListener('keyup', (e) => { if (e.code === 'Tab') U.open('board', false); if (WAY[e.code] && keys.delete(e.code) && playing()) walk(); if (aim && aim.key === e.code) loose(); if (e.code === 'Space' && S && me) G.cmd({ c: 'atk', on: false }); });
  const toggleShop = () => { const on = !U.isOpen('shop'); if (on) shop(); U.open('shop', on); K.audio.play('click'); };
  $('shopb').onclick = toggleShop; $('scoreb').onclick = () => { table($('board')); U.open('board'); }; $('pauseb').onclick = () => U.pause(true); $('resume').onclick = () => U.pause(false); $('vol').oninput = (e) => { K.audio.volume = +e.target.value; };
  for (const x of document.querySelectorAll('.x')) x.onclick = () => x.closest('section').classList.remove('open'); $('board').addEventListener('click', (e) => { if (e.target === $('board')) U.open('board', false); });
  const go = () => { K.audio.unlock(); K.audio.play('built'); G.start({ hero: U.pick, size: U.size, level: U.level }); }; $('play').onclick = go; $('again').onclick = go; $('tomenu').onclick = $('quit').onclick = () => { for (const s of ['end', 'pause', 'board', 'shop']) U.open(s, false); G.leave(); };
  // The Android back button. True when there was something to close.
  K.back = () => { if (document.body.dataset.screen !== 'match') return false; if (U.isOpen('shop')) U.open('shop', false); else if (U.isOpen('board')) U.open('board', false); else if (S && S.winner !== null) { U.open('end', false); G.leave(); } else U.pause(!G.paused); return true; };
  for (const [id, n] of [['atk', 'attack'], ['recall', 'home']]) $(id).style.setProperty('--i', `url("${K.svg(n, 'plain')}")`); $('atk').append(el('kbd', '', 'Space')); $('recall').append(el('kbd', '', 'B')); $('coin').src = K.svg('coin', 'plain');
  if (matchMedia('(pointer: fine)').matches) byKeys(true);
})(globalThis.K);
