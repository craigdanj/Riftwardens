// Icons for abilities and items, drawn as shapes on a coloured tile. Letters stand for colours; every shape gets the same dark edge.
(function (K) {
  const C = { w: '#fff6e2', y: '#ffd35a', o: '#ff9330', r: '#e5463a', b: '#7fdcff', B: '#2f7be0', g: '#b4e463', G: '#5f9a34', n: '#b98552', N: '#7a5030', s: '#cfd8e2', S: '#76838f', v: '#d3b0ff', V: '#8459e6', p: '#ff9ec4', k: '#1b2230' };
  // Turn a shape round the middle a number of times.
  const spin = (n, s, a0 = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${a0 + i * 360 / n} 32 32)">${s}</g>`).join(''), P = (c, d) => `<path fill="${C[c]}" d="${d}"/>`, O = (c, x, y, r, q = r) => `<ellipse fill="${C[c]}" cx="${x}" cy="${y}" rx="${r}" ry="${q}"/>`, L = (c, d, w = 4) => `<path class="u" d="${d}" stroke-width="${w + 3.5}"/><path class="l" stroke="${C[c]}" d="${d}" stroke-width="${w}"/>`;
  const A = {
    slam: P('y', 'M32 60L22 49 8 54 13 41 4 33 17 32H47L60 33 51 41 56 54 42 49Z') + P('n', 'M15 10Q15 5 20 5H44Q49 5 49 10V31Q49 40 40 40H24Q15 40 15 31Z') + L('N', 'M24 8V24M32 7V24M40 8V24', 1.5) + P('n', 'M11 21Q11 16 17 16L31 19V29L17 31Q11 30 11 25Z'),
    shield: P('s', 'M32 5L54 12V31Q54 49 32 60 10 49 10 31V12Z') + P('B', 'M32 12L47 17V31Q47 43 32 52 17 43 17 31V17Z') + P('w', 'M32 19L36 28 45 29 38 35 40 44 32 39 24 44 26 35 19 29 28 28Z'),
    leap: L('w', 'M7 48Q18 6 44 25', 5) + P('w', 'M39 12L58 38 30 38Z') + P('y', 'M44 59L38 51 28 55 33 46 26 41 58 41 53 47 60 54 50 52Z'),
    bolt: P('b', 'M32 3L51 24 32 61 13 24Z') + P('w', 'M32 3L38 24 32 61 26 24Z') + P('B', 'M13 24H26L32 61ZM51 24H38L32 61Z'),
    step: P('v', 'M12 58V24Q12 6 32 6T52 24V58H42V26Q42 16 32 16T22 26V58Z') + P('b', 'M22 58V26Q22 16 32 16T42 26V58Z') + P('w', 'M32 24L41 36H36V52H28V36H23Z'),
    storm: O('V', 32, 48, 27, 11) + O('v', 32, 48, 18, 6) + P('w', 'M36 3L18 31H29L22 52 46 24H34L44 3Z'),
    claws: L('w', 'M14 8Q22 32 12 56', 6) + L('b', 'M32 5Q41 32 29 60', 6) + L('v', 'M50 8Q58 32 46 56', 6),
    shatter: spin(7, P('v', 'M32 2L37 17 32 25 27 17Z')) + P('w', 'M32 18L43 32 32 46 21 32Z') + P('b', 'M32 18L43 32H32Z'),
    roots: L('n', 'M32 60Q30 40 16 34T8 12M32 60Q34 38 48 34T56 12M32 60V8M20 36Q24 26 20 16M44 35Q40 26 44 18', 5) + P('g', 'M32 2Q42 6 40 17 31 16 32 2ZM8 5Q18 7 16 17 7 16 8 5ZM56 5Q46 7 48 17 57 16 56 5Z'),
    heal: P('g', 'M32 57Q6 40 7 23 9 9 21 9 29 9 32 17 35 9 43 9 55 9 57 23 58 40 32 57Z') + P('w', 'M27 19H37V27H45V37H37V45H27V37H19V27H27Z'),
    seeds: [[18, 28], [46, 28], [32, 43]].map(([x, y]) => O('n', x, y, 11, 13) + P('N', `M${x - 13} ${y - 3}Q${x} ${y - 22} ${x + 13} ${y - 3}Z`) + P('g', `M${x} ${y - 12}Q${x + 2} ${y - 23} ${x + 12} ${y - 22} ${x + 11} ${y - 12} ${x} ${y - 12}Z`) + `<circle cx="${x - 4}" cy="${y + 3}" r="2"/><circle cx="${x + 4}" cy="${y + 3}" r="2"/>`).join(''),
    web: L('w', 'M32 4V60M4 32H60M12 12L52 52M52 12L12 52', 2) + L('g', 'M32 13L45 19 51 32 45 45 32 51 19 45 13 32 19 19ZM32 22L39 25 42 32 39 39 32 42 25 39 22 32 25 25Z', 2.4),
    cocoon: O('w', 32, 33, 18, 27) + L('g', 'M16 22Q32 30 48 18M14 34Q32 43 50 30M17 47Q32 53 48 43', 2.6) + L('w', 'M32 7V2', 3),
    greatweb: L('w', 'M32 2V62M2 32H62M11 11L53 53M53 11L11 53', 2.4) + L('g', 'M32 6Q36 12 50 14 52 28 58 32 52 36 50 50 36 52 32 58 28 52 14 50 12 36 6 32 12 28 14 14 28 12Z', 3) + O('r', 32, 32, 8) + O('w', 30, 29, 2.4),
    sap: P('y', 'M34 4Q54 28 54 41 53 59 34 60 15 59 14 41 14 28 34 4Z') + P('o', 'M34 60Q53 59 54 41 53 36 51 31 50 50 28 58Z') + P('w', 'M23 43Q22 34 29 26 27 38 30 46 26 49 23 43Z'),
    bloom: spin(8, O('p', 32, 13, 7.5, 12)) + O('y', 32, 32, 12) + `<circle cx="28" cy="31" r="2.2"/><circle cx="36" cy="31" r="2.2"/><path class="u" d="M27 37Q32 41 37 37" stroke-width="2"/>`,
    rain: P('g', 'M14 28Q4 26 7 17 11 9 19 12 24 2 35 5 44 7 45 14 58 12 58 22 57 29 50 28Z') + [[16, 32], [31, 38], [46, 32], [23, 48], [40, 50]].map(([x, y]) => P('y', `M${x} ${y}Q${x + 6} ${y + 8} ${x} ${y + 12} ${x - 6} ${y + 8} ${x} ${y}Z`)).join(''),
    barrels: P('o', 'M36 11L62 3 52 17 62 24 44 26ZM36 41L62 37 52 48 60 60 42 55Z') + P('s', 'M4 10H38V26H4ZM4 38H38V54H4Z') + P('S', 'M32 7H41V29H32ZM32 35H41V57H32Z') + P('N', 'M4 22H22V42H4Z'),
    boots: P('r', 'M16 6H36V30L54 38Q59 41 58 48H16Z') + P('y', 'M14 47H59V54H14ZM14 9H38V16H14Z') + P('o', 'M18 54L24 63 29 54ZM38 54L44 63 49 54Z'),
    shell: P('o', 'M20 40L4 60 10 44 2 42 14 32Z') + P('s', 'M14 38L38 13Q50 3 60 4 61 15 51 27L26 50Z') + P('r', 'M41 11Q51 3 60 4 61 13 53 24Z') + P('y', 'M18 33L31 46 26 50 14 38Z'),
    toast: P('n', 'M9 22Q5 10 19 9H45Q59 10 55 22V52Q55 56 51 56H13Q9 56 9 52Z') + P('y', 'M16 23Q13 16 21 16H43Q51 16 48 23V49H16Z') + P('r', 'M32 20Q43 30 40 38 38 45 32 45 25 45 24 37 24 32 29 32 28 25 32 20Z'),
    flame: P('r', 'M34 2Q38 14 48 23 57 34 52 46 46 61 32 61 15 61 11 46 8 34 18 26 19 34 25 34 22 16 34 2Z') + P('o', 'M34 20Q36 29 43 36 46 57 32 57 19 56 20 44 21 38 27 40 26 29 34 20Z') + P('y', 'M33 38Q41 48 38 53 33 58 27 53 25 46 33 38Z'),
    blast: P('r', 'M4 32L60 4 52 20 62 26 53 33 62 42 51 44 58 60Z') + P('o', 'M10 32L48 14 44 25 52 32 43 38 46 50Z') + P('y', 'M14 32L38 23 36 32 38 41Z') + P('S', 'M2 23H15V41H2Z'),
    paddles: P('s', 'M4 16H25V44H4ZM39 16H60V44H39Z') + P('r', 'M9 6H20V16H9ZM44 6H55V16H44Z') + P('y', 'M34 20L25 35H31L28 50 40 31H33Z'),
    cross: O('w', 32, 32, 28) + P('r', 'M25 13H39V25H51V39H39V51H25V39H13V25H25Z') + L('w', 'M17 32H26L30 24 34 40 38 32H47', 2.4),
    stick: L('n', 'M8 57L42 21', 7) + P('w', 'M36 18L60 3 46 27Z') + P('g', 'M24 38Q14 36 14 26 25 26 24 38Z') + L('r', 'M34 21L43 30', 4),
    cloak: P('V', 'M22 9H42L56 58Q48 52 42 59 36 53 32 59 28 53 22 59 16 52 8 58Z') + P('y', 'M20 6H44V14H20Z') + P('b', 'M32 24L40 34 32 47 24 34Z'),
    battery: P('S', 'M24 3H40V11H24Z') + P('s', 'M14 10H50V60H14Z') + P('b', 'M19 30H45V55H19Z') + P('y', 'M35 17L23 38H31L28 53 42 32H34Z'),
    fan: spin(4, P('b', 'M32 31Q24 14 34 6 47 8 44 21 40 29 32 31Z')) + O('y', 32, 32, 6.5) + `<circle class="u" cx="32" cy="32" r="28.500" stroke-width="3"/>`,
    thorn: P('G', 'M6 58Q9 34 24 26 40 20 58 4 56 28 44 41 30 56 6 58Z') + P('r', 'M20 49Q24 36 34 31 46 24 53 13 50 28 41 37 33 47 20 49Z') + P('g', 'M14 40L4 28 23 28ZM31 23L25 8 41 16Z'),
    heart: P('S', 'M32 60L10 40 3 22 13 7H25L32 14 39 7H51L61 22 54 40Z') + P('r', 'M32 50L16 36 12 22 18 14H25L32 21 39 14H46L52 22 48 36Z') + P('p', 'M19 24L24 18 29 23 22 32Z'),
    crown: P('y', 'M6 52L3 20 18 32 32 10 46 32 61 20 58 52Z') + P('b', 'M32 24L39 36 32 46 25 36Z') + O('v', 32, 9, 5) + O('b', 4, 19, 4) + O('b', 60, 19, 4) + P('o', 'M6 49H58V57H6Z'),
    attack: L('s', 'M12 10L46 46M52 10L18 46', 7) + L('y', 'M38 53L53 38M26 53L11 38', 5) + L('n', 'M46 46L56 56M18 46L8 56', 6),
    home: P('n', 'M12 30H52V58H12Z') + P('b', 'M25 58V44Q25 37 32 37T39 44V58Z') + P('r', 'M32 5L61 32H51L32 15 13 32H3Z'),
    coin: O('o', 32, 34, 27) + O('y', 32, 31, 27) + O('o', 32, 31, 19) + P('y', 'M32 18L36 27 45 28 38 34 40 43 32 38 24 43 26 34 19 28 28 27Z'),
  };
  const TILE = { lumen: ['#58709f', '#1c2745'], mycel: ['#5f8a4a', '#1d3320'], vanguard: ['#a77742', '#3f2618'], item: ['#3f6f86', '#122a3a'], plain: null }, made = new Map();
  // The picture as an address for an <img>. tile: a race, 'item', or 'plain' for no background.
  K.svg = function (name, tile = 'item') {
    const key = name + '/' + tile; if (!made.has(key)) {
      const t = TILE[tile], s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${t ? '-6 -6 76 76' : '-2 -2 68 68'}"><defs><radialGradient id="t" cx=".4" cy=".25" r=".95"><stop stop-color="${t ? t[0] : ''}"/><stop offset="1" stop-color="${t ? t[1] : ''}"/></radialGradient><g id="a">${A[name] || ''}</g><clipPath id="c"><rect x="-6" y="-6" width="76" height="76"/></clipPath></defs><style>path,ellipse{stroke:#161c2a;stroke-width:2.600;stroke-linejoin:round}.u,.l{fill:none;stroke-linecap:round}.u{stroke:#161c2a}.l{stroke:inherit}circle{fill:#161c2a}circle.u{fill:none}</style>${t ? '<rect x="-6" y="-6" width="76" height="76" fill="url(#t)"/>' : ''}<use href="#a"/></svg>`;
      // a line's own colour and width must win over the shared edge
      made.set(key, 'data:image/svg+xml,' + encodeURIComponent(s.replace(/class="u" d="([^"]*)" stroke-width="([^"]*)"/g, 'd="$1" style="fill:none;stroke-linecap:round;stroke-width:$2"').replace(/class="l" stroke="([^"]*)" d="([^"]*)" stroke-width="([^"]*)"/g, 'd="$2" style="fill:none;stroke-linecap:round;stroke:$1;stroke-width:$3"')));
    } return made.get(key);
  };
  K.ICONS = Object.keys(A);
})(globalThis.K);
