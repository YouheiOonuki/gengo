const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
test('学年早見表: 上端のバーは見出しの下に場所を取る（開いた時点で h1 に重ならない）', () => {
  assert.match(read('gakunen/index.html'), /<\/header>\s*(<!--[^>]*-->\s*)?<div class="fixed-bar fixbar-inflow is-off" id="fixbar" role="status">/);
  assert.match(read('style.css'), /\.fixed-bar\.fixbar-inflow \{ position: sticky; \}/);
  assert.match(read('style.css'), /\.fixed-bar\.fixbar-inflow\.is-off \{ visibility: hidden; \}/);
});
