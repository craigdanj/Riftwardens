// Copies pictures from Rock, Bark & Bolt into www/pics, one file per thing, so that a match loads only what it uses.
// node tools/split.js [folder of the other game]
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), from = path.resolve(process.argv[2] || path.join(root, '../Rock-Bark-Bolt'));
const WANT = require('./wanted.js'), out = path.join(root, 'www/pics'), left = new Set([...WANT.types, ...WANT.scenery]);
const scenery = [];
for (const book of ['robots', 'treants', 'golems', 'world']) for (const line of fs.readFileSync(path.join(from, 'www/pics', book + '.js'), 'utf8').split('\n')) {
  const m = /^K\.PICS\["([\w:]+)"\]/.exec(line); if (!m || !left.has(m[1])) continue; left.delete(m[1]);
  if (WANT.scenery.includes(m[1])) scenery.push(line); else fs.writeFileSync(path.join(out, m[1].replace(':', '-') + '.js'), line + '\n');
}
fs.writeFileSync(path.join(out, 'scenery.js'), scenery.join('\n') + '\n');
// The ground's repeating close-up. The rock pieces belong to the other game's maps, so they stay behind.
const K = { LAND: {} }; new Function('K', fs.readFileSync(path.join(from, `www/pics/map-${WANT.ground}.js`), 'utf8'))(K); const l = K.LAND[WANT.ground];
fs.writeFileSync(path.join(out, 'ground.js'), `K.LAND = ${JSON.stringify({ ground: l.ground, top: l.top, soil: l.soil })};\n`);
if (left.size) { console.error('Not found: ' + [...left].join(', ')); process.exit(1); }
console.log('Copied ' + (WANT.types.length + WANT.scenery.length) + ' pictures and the ground.');
