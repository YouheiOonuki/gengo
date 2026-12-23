// skin-override.test.js（正本の写し）は、値のファイルの files に書いた css だけを見る（yorozu-plans D1344・Q-1624）。
// css を足した時に files へ書き忘れると、その css は見られないまま通るので、repo の中の css（node_modules・.git を除く）の集まりが files ＋ 除く一覧と同じ事を確かめる（D1384・Q-1667。otasuke の Q-1649 と同じ形）
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'skin-override.values.json'), 'utf8'));

// 除く一覧。値のファイルは正本が許す名前しか持てないので、ここに置く（D1384）
const SKIP = [
  // 年表の頁だけの css で皮の写しを持たず yorozu-common:end の印が無いので needEnd で落ちる。h1 の大きさ・太さの上書きは無い（12-03 に現物を読んだ）
  'nenpyo/nenpyo.css',
  // v3 の皮。正本（youheioonuki.github.io の tools/common/v3/skin-v3.css）の写しで、一致は sync-common.mjs --check が見る
  'skin-v3.css',
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.css')) out.push(path.relative(ROOT, p).split(path.sep).join('/'));
  }
  return out;
}

test('repo の中の css の集まりと、skin-override.values.json の files ＋ 除く一覧が同じ', () => {
  assert.deepEqual([...V.files, ...SKIP].sort(), walk(ROOT).sort());
});
