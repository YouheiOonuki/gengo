'use strict';
// 家族の年表の画面の形（yorozu-plans Q-2568・D2223）: 面（1 行と主のボタン 1 つ）→ 主な入力 → 見本 → 折りたたみの設定。紙の枚数の数え方
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const N = require('../nenpyo/nenpyo-calc.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'nenpyo', 'index.html'), 'utf8');

test('面 → 主な入力 → 見本 → 折りたたみの設定 → そのほか → 紙の順。主のボタンは 1 つで面の中。h1 と JSON-LD の name が同じ', () => {
  const at = ['<main class="v3-make">', '<h1>', 'class="v3-out"', 'id="made"', 'class="btn-primary"', 'class="v3-set"', 'id="people"', 'class="v3-sample"', 'class="v3-fold"', 'id="opt-range"', 'id="opt-family"', 'class="v3-rest"', 'id="opt-save"', '</main>', 'class="print-area np-paper"'].map((s) => html.indexOf(s));
  assert.ok(at[0] > 0);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.equal(html.split('btn-primary').length - 1, 1);
  assert.equal(html.match(/<h1>([^<]+)<\/h1>/)[1], html.match(/"name": "([^"]+)"/)[1]);
  assert.ok(html.indexOf('../skin-v3.css') > html.indexOf('../style.css') && html.indexOf('./nenpyo.css') > html.indexOf('../skin-v3.css'));
  assert.doesNotMatch(html, /app-header|app-main|app-footer/);
});
test('面の 1 行: 枚数・生年月日の入った人の数・年の数', () => {
  assert.equal(N.madeOf(2, 4, 30).join(''), 'A4 2枚。4人 × 30年');
  assert.equal(N.madeOf(1, 0, 30).join(''), 'A4 1枚。30年');
});
test('pageCount: 行の途中で切らず次の紙へ。次の紙では表の頭を繰り返す', () => {
  const rows = (n) => Array.from({ length: n }, (_, i) => ({ top: i * 10, bottom: i * 10 + 10, head: 10 }));
  assert.equal(N.pageCount(rows(10), 100), 1);
  assert.equal(N.pageCount(rows(11), 100), 2);
  assert.equal(N.pageCount(rows(19), 100), 2);   // 2 枚目は頭 10 と 9 行
  assert.equal(N.pageCount(rows(20), 100), 3);
  assert.equal(N.pageCount([...rows(10), { top: 100, bottom: 104, head: 0 }], 100), 2);
  assert.ok(Math.abs(N.A4_INNER - 1046.9) < 0.1);
});

let hasPw = true;
try { require.resolve('playwright'); } catch (e) { hasPw = false; }
// 本物の画面: NODE_PATH=<playwright を入れた node_modules> node --test tests/v3-make.test.js
test('打つ間・設定を選ぶ間に、触っている欄が動かない。横にはみ出さない', { skip: !hasPw && 'playwright が無い' }, async () => {
  const b = await require('playwright').chromium.launch();
  try {
    for (const [width, height] of [[320, 568], [390, 664], [390, 844], [1280, 800]]) {
      const p = await b.newPage({ viewport: { width, height } });
      await p.route(/^https?:/, (r) => r.abort());
      await p.goto(require('node:url').pathToFileURL(path.join(__dirname, '..', 'nenpyo', 'index.html')).href);
      const top = (s) => p.evaluate((q) => document.querySelector(q).getBoundingClientRect().top, s);
      const put = (s, v, type) => p.evaluate(([q, t, ty]) => { const e = document.querySelector(q); e.value = t; e.dispatchEvent(new Event(ty, { bubbles: true })); }, [s, v, type || 'input']);
      const still = async (see, act, name) => {
        await p.focus(see);
        await p.waitForTimeout(50);
        const y = await top(see);
        await act();
        await p.waitForTimeout(100);
        assert.ok(Math.abs(await top(see) - y) <= 1, `${width}x${height} ${name}: ${y} → ${await top(see)}`);
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}x${height} ${name}: 横にはみ出す`);
      };
      if (width === 390) assert.ok(await p.isHidden('#side'), '例の 4 人が見本に収まる');
      await still('#name-0', () => put('#name-0', '父'), '呼び名（例が消える）');
      await still('#birth-0', () => put('#birth-0', '1985'), '生年月日の途中');
      await still('#birth-0', () => put('#birth-0', '昭和60年3月5日'), '生年月日');
      await still('#retire-0', () => put('#retire-0', '65'), '定年');
      await p.evaluate(() => document.querySelectorAll('.v3-fold details').forEach((d) => { d.open = true; }));
      await still('#span', () => put('#span', '60', 'change'), '60 年分');
      await still('#span', () => put('#span', '10', 'change'), '10 年分');
      await still('#pension', () => p.click('#pension'), '年金');
      await still('#credit', () => p.click('#credit'), '作成元');
      await p.close();
    }
  } finally { await b.close(); }
});

test('「横にスクロール」は、表が見本に入らない時だけ、紙の外（上）に出る。印刷には出ない', { skip: !hasPw && 'playwright が無い' }, async () => {
  assert.ok(html.indexOf('id="side"') < html.indexOf('id="paper"'));
  const b = await require('playwright').chromium.launch();
  try {
    for (const width of [320, 390, 1280]) {
      const p = await b.newPage({ viewport: { width, height: 844 } });
      await p.route(/^https?:/, (r) => r.abort());
      await p.goto(require('node:url').pathToFileURL(path.join(__dirname, '..', 'nenpyo', 'index.html')).href);
      const see = () => p.evaluate(() => { const s = document.getElementById('side'), q = document.getElementById('paper'); return { shown: s.getClientRects().length > 0, over: q.scrollWidth > q.clientWidth + 1, above: s.getBoundingClientRect().bottom <= q.getBoundingClientRect().top, inside: q.textContent.includes('横にスクロール') || document.getElementById('sheet').textContent.includes('横にスクロール'), page: document.documentElement.scrollWidth <= innerWidth }; });
      for (let i = 0; i < 8; i++) {
        if (i) await p.click('#add-person');
        await p.fill('#name-' + i, '家族' + i); await p.fill('#birth-' + i, (1950 + i * 9) + '-06-10');
        const m = await see();
        assert.equal(m.shown, m.over, `${width} ${i + 1} 人`);
        assert.deepEqual([m.inside, m.page], [false, true], `${width} ${i + 1} 人`);
      }
      const m = await see();
      if (width < 800) assert.deepEqual([m.shown, m.above], [true, true], String(width));
      await p.emulateMedia({ media: 'print' });
      assert.equal(await p.isVisible('#side'), false);
      await p.close();
    }
  } finally { await b.close(); }
});

test('日付の欄は max を持つ（無いと、8 けたを続けて打った時に年が 6 けたになって空になる）', () => {
  for (const file of ['en/school-grades/index.html']) {
    const inputs = fs.readFileSync(path.join(__dirname, '..', file), 'utf8').match(/<input type="date"[^>]*>/g);
    assert.ok(inputs.length);
    for (const t of inputs) assert.match(t, / max="2099-12-31"/);
  }
});

test('splitColumns・pageCount: 1 枚に入らない列は次の紙から', () => {
  assert.deepEqual(N.splitColumns([10, 10, 10], 30), [3]);
  assert.deepEqual(N.splitColumns([10, 10, 10, 10], 30), [2, 2]);
  assert.equal(N.pageCount([{ top: 0, bottom: 20, head: 5 }, { top: 20, bottom: 40, head: 5, next: true }], 100), 2);
});
test('紙: 縮めても入らない人の列は次の紙へ。年の列はどの紙にも出し、面の枚数は刷った枚数と同じ', { skip: !hasPw && 'playwright が無い' }, async () => {
  const b = await require('playwright').chromium.launch();
  try {
    const p = await b.newPage();
    await p.route(/^https?:/, (r) => r.abort());
    const url = require('node:url').pathToFileURL(path.join(__dirname, '..', 'nenpyo', 'index.html')).href;
    for (const [n, len, span, split] of [[4, 2, 30, false], [8, 6, 40, false], [8, 12, 30, true], [8, 12, 60, true]]) {
      await p.goto(url);
      const names = Array.from({ length: n }, (_, i) => 'あいうえおかきくけこさ'.slice(0, len - 1) + (i + 1));
      await p.evaluate((s) => localStorage.setItem('gengo_nenpyo', JSON.stringify(s)), { start: 2026, span, people: names.map((name, i) => ({ name, birth: (1950 + i * 9) + '-06-10', retire: '' })), events: [] });
      await p.reload();
      await p.evaluate(() => { const c = document.getElementById('credit'); c.click(); c.click(); });   // 描き直しても、分けた表が残らない
      const r = await p.evaluate(() => ({ made: document.getElementById('made').textContent,
        tables: [...document.querySelectorAll('#sheet table')].map((t) => ({ head: [...t.tHead.rows[0].cells].map((c) => c.textContent), rows: t.tBodies[0].rows.length })) }));
      assert.equal(r.tables.length > 1, split, n + '人 ' + len + '字');
      assert.deepEqual(r.tables.flatMap((t) => t.head.slice(1)), names);
      r.tables.forEach((t) => { assert.equal(t.head[0], '年'); assert.equal(t.rows, span); });
      const pdf = (await p.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
      assert.equal(Number(r.made.match(/A4 (\d+)枚/)[1]), (pdf.match(/\/Type\s*\/Page\b(?!s)/g) || []).length, n + '人 ' + len + '字 ' + span + '年');
    }
  } finally { await b.close(); }
});
