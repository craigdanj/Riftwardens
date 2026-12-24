// Loads the browser scripts that don't need a screen.
const fs = require('fs'), path = require('path'), vm = require('vm');
for (const f of ['data', 'map', 'scenery', 'nav', 'sim', 'bots']) {
  const p = path.join(__dirname, '..', 'www', 'js', f + '.js'); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
module.exports = globalThis.K;
