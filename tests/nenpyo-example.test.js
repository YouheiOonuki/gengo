'use strict';
// 家族の年表（nenpyo/）を開いた時の例（yorozu-plans Q-2201。seido-keisan の tests/example-open.test.js と同じ形）。
// 入力も保存も無い間だけ、N.example（開いた年から決める例の家族）で年表を出し、例の 1 行を付ける。
// 画面の nenpyo.js を、DOM の代わりに何でも受ける替え玉の上で走らせて、年表の字と例の 1 行を確かめる。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const N = require('../nenpyo/nenpyo-calc.js');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const KEY = 'gengo_nenpyo';

function makeEl() {
  const data = { textContent: '', innerHTML: '', hidden: false, value: '', checked: false, disabled: false, dataset: {}, className: '', style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, listeners: {} };
  return new Proxy(function () {}, {
    get(t, p) {
      if (p in data) return data[p];
      if (p === 'addEventListener') return (type, fn) => { (data.listeners[type] = data.listeners[type] || []).push(fn); };
      if (p === 'fire') return (type, ev) => (data.listeners[type] || []).forEach((fn) => fn(ev));
      if (p === Symbol.toPrimitive) return () => '';
      return () => makeEl();
    },
    set(t, p, v) { data[p] = v; return true; },
  });
}

// 開いた時の画面。saved は localStorage の gengo_nenpyo に入っている保存
function openPage(saved) {
  const els = {};
  const docListeners = {};
  const store = {};
  if (saved !== undefined) store[KEY] = JSON.stringify(saved);
  const doc = {
    getElementById: (id) => els[id] || (els[id] = makeEl()),
    addEventListener: (type, fn) => { (docListeners[type] = docListeners[type] || []).push(fn); },
    createElement: () => makeEl(),
    body: makeEl(),
    documentElement: makeEl(),
  };
  const bar = { text: null };
  const sb = {
    document: doc,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
    addEventListener: () => {}, scrollBy: () => {},
    setTimeout: (fn) => { fn(); return 0; }, clearTimeout: () => {},
    console,
  };
  sb.window = sb;
  vm.createContext(sb);
  ['gakunen-calc.js', 'yakudoshi-calc.js', 'constants.js', 'calc.js', 'nenpyo/nenpyo-calc.js'].forEach((f) => vm.runInContext(read(f), sb, { filename: f }));
  sb.YorozuScreen = { fixedBar: () => ({ set: (t) => { bar.text = t; } }), detailsSummary: () => {} };
  vm.runInContext(read('nenpyo/nenpyo.js'), sb, { filename: 'nenpyo/nenpyo.js' });
  const $ = (id) => doc.getElementById(id);
  // 人が入れた時: document の捕まえ（capture）→ 家族の欄の input の順に呼ぶ
  function type(i, k, v) {
    const target = { dataset: { k }, value: v, closest: () => ({ dataset: { i: String(i) } }) };
    (docListeners.input || []).forEach((fn) => fn({ target }));
    $('people').fire('input', { target });
  }
  return { $, bar, store, type };
}

const thisYear = new Date().getFullYear();

test('例の家族は開いた年から決まり、父・母・長女・長男の 4 人で父だけ定年 65', () => {
  const ex = N.example(thisYear);
  assert.deepEqual(ex.people.map((p) => p.name), ['父', '母', '長女', '長男']);
  assert.deepEqual(ex.people.map((p) => p.retire), [65, '', '', '']);
  assert.deepEqual(ex.people.map((p) => Number(p.birth.slice(0, 4))), [thisYear - 41, thisYear - 39, thisYear - 11, thisYear - 8]);
  assert.equal(ex.start, thisYear);
  // 2026 年に開くと、GENTEN 5 章の値（父 1985-06-10・母 1987-11-02・長女 2015-08-20・長男 2018-02-03）
  assert.deepEqual(N.example(2026).people.map((p) => p.birth), ['1985-06-10', '1987-11-02', '2015-08-20', '2018-02-03']);
});

test('開いた時（入力も保存も無い）、例の家族の年表と例の 1 行が出て、同じ値を入れた時の年表と同じ', () => {
  const ex = openPage();
  const own = openPage(N.example(thisYear));
  assert.equal(ex.$('np-example').hidden, false);
  // 面の 1 行（紙の枚数は本物の画面でだけ数えられる）と年の範囲
  assert.match(ex.$('made').innerHTML, /<span>4人 × 30年<\/span>$/);
  assert.equal(ex.$('years').textContent, thisYear + '〜' + (thisYear + 29) + '年');
  assert.equal(ex.$('np-example').textContent, '例: 父 41 歳（定年 65）・母 39 歳・長女 11 歳・長男 8 歳の場合');
  assert.equal(own.$('np-example').hidden, true);
  assert.equal(own.$('np-example').textContent, '');
  assert.match(ex.$('np-head').innerHTML, /<th scope="col">父<\/th><th scope="col">母<\/th><th scope="col">長女<\/th><th scope="col">長男<\/th>/);
  assert.equal(ex.$('np-head').innerHTML, own.$('np-head').innerHTML);
  assert.equal(ex.$('np-body').innerHTML, own.$('np-body').innerHTML);
  assert.match(ex.$('np-body').innerHTML, /定年（65 歳）/);
  // 例の間は保存しない・印刷のバーを出さない・入力欄は空のまま
  assert.equal(ex.store[KEY], undefined);
  assert.equal(ex.bar.text, '');
  assert.match(ex.$('people').innerHTML, /id="name-0"[^>]*value=""/);
});

test('1 つでも入れたら例は消えて自分の答えになり、空に戻しても例は戻らない。例の家族は保存されない', () => {
  const p = openPage();
  p.type(0, 'name', '私');
  assert.equal(p.$('np-example').hidden, true);
  assert.equal(p.$('np-example').textContent, '');
  assert.match(p.$('np-head').innerHTML, /<th scope="col">私<\/th>/);
  assert.doesNotMatch(p.$('np-head').innerHTML, /長女/);
  assert.deepEqual(JSON.parse(p.store[KEY]).people, [{ name: '私', birth: '', retire: '' }]);
  p.type(0, 'name', '');
  assert.equal(p.$('np-example').hidden, true);
  assert.doesNotMatch(p.$('np-head').innerHTML, /長女/);
});

test('保存して在る家族があれば例は出さず、保存は上書きしない', () => {
  const saved = { people: [{ name: '祖父', birth: '1957-03-01', retire: '' }] };
  const p = openPage(saved);
  assert.equal(p.$('np-example').hidden, true);
  assert.match(p.$('np-head').innerHTML, /<th scope="col">祖父<\/th>/);
  assert.doesNotMatch(p.$('np-head').innerHTML, /長女/);
  assert.equal(p.store[KEY], JSON.stringify(saved));
});
