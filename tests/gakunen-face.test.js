// 学年早見表の 2 ページ（日本語・英語）の面（yorozu-plans D2223・Q-2579）: 皮の順、面 → 入力 → 表、印刷は副のボタン、
// 学年が画面の外にある間の 1 行は読み込み時に出さない、紙に出す物は main の直の子、面の語は字の数が収まる
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const PAGES = { 'gakunen/index.html': '../', 'en/school-grades/index.html': '../../' };

for (const [f, rel] of Object.entries(PAGES)) {
  test(`面が先、入力、表の順。主のボタンは無い: ${f}`, () => {
    const h = read(f), at = (s) => { const i = h.indexOf(s); assert.ok(i > 0, s); return i; };
    assert.ok(at(`href="${rel}style.css"`) < at(`href="${rel}skin-v3.css"`), '皮は style.css の後');
    const order = ['<h1', 'id="result-main"', 'id="fy"', 'id="birth"', 'id="sheet-title"', 'id="print"', 'id="credit"', 'id="gk-body"'].map(at);
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
    assert.match(h, /<button type="button" class="btn" id="print">/);
    assert.doesNotMatch(h, /btn-primary|app-header|app-main|app-footer|data-field/);
    assert.match(h, /<div class="fixed-bar v3-pin" id="fixbar" role="status" hidden>/);
    assert.ok(at('src="' + rel + 'screen-v3.js"') < h.lastIndexOf('<script src="./'), 'screen-v3.js は画面の script より前');
    assert.match(h, /\n    <section class="print-area" id="sheet"/);
  });
}

test('紙には、頭・面・何歳の表を出さない', () => {
  const css = read('style.css'), p = css.slice(css.indexOf('@media print {', css.indexOf('印刷: 早見表')));
  assert.match(p, /\.v3-head,/);
  assert.match(p, /main > :not\(\.print-area\)/);
});

test('面の語: 日本語の学年は全角 8 字まで（1 行に収まる）', () => {
  const js = read('gakunen/gakunen.js');
  const names = [...js.slice(js.indexOf('var GRADE_NAME'), js.indexOf('var STAGE_START')).matchAll(/: '([^']+)'/g)].map((m) => m[1].replace(/ /g, '') + '生');
  assert.equal(names.length, 24);
  const w = (t) => t.replace(/\D/g, '').length * 0.6 + t.replace(/\d/g, '').length;
  for (const n of [...names, '年少より前', '博士3年より上']) assert.ok(w(n) <= 8, n);
});

test('開いた時点の面は例。学年は決め打ちせず、その年度で計算する。例は表の印と上端の 1 行に出さない', () => {
  for (const f of ['gakunen/gakunen.js', 'en/school-grades/school-grades.js']) {
    const js = read(f);
    assert.match(js, /var SAMPLE = \{ y: 2016, m: 10, d: 1 \};/);
    assert.match(js, /bar\.set\(b (&&|\?) what/);
    assert.match(js, /mine = b && b\.date \? C\.gradeNumber\(b\.date, fy\) : null/);
  }
  assert.match(read('gakunen/gakunen.js'), /C\.gradeNumber\(SAMPLE, fy\)/);
  assert.match(read('en/school-grades/school-grades.js'), /who = b \? b\.date : SAMPLE/);
  const C = require('../calc.js');
  assert.equal(C.gradeNumber({ y: 2016, m: 10, d: 1 }, 2026), 4);
  assert.equal(C.gradeNumber({ y: 2016, m: 10, d: 1 }, 2027), 5);
});
