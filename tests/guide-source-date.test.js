// 出典ごとの確かめた日を、画面の確認日と突き合わせる（yorozu-plans D1633・Q-1980。seido-keisan の Q-1979 と同じ形）。
//   (1) 使い方の頁の出典の一覧: 頁の枝の checked が、頁の「最終確認日」より新しい出典の行にだけ、
//       「確認日 <time datetime="その日">その日</time>」が在る。同じ日の行には日付を置かない（頁の最終確認日がその行の日付）。
//       頁の最終確認日より古い行が在れば落ちる（頁の日付は、いちばん古い確かめた日。D1634・Q-1983）。1 つの url が複数の枝の出典なら古いほう（D1635）
//   (2) 計算の画面の 1 つの確認日: 対になる使い方の頁の枝のうち、いちばん古い checked と同じ
// gengo の値は constants.js の枝（最上位の名前）ごとに url・checked を持つ（gakunen-calc.js・yakudoshi-calc.js の値も constants.js が指す）。
// 同じ url（e-Gov の民法・学校教育法など）を複数の枝が持つので、頁と枝の対応は url では決めず、同じフォルダの guide-source-date.values.json が名前で持つ:
//   scan    … 値のファイル（repo の最上位から）。ここに在る出典の url を href に持つ頁は、rows か skip に無いと落ちる
//   rows    … 使い方の頁 → [枝の名前]。決め方: 頁の id="basis" の出典の一覧に、その枝の url の href が在り、その行が枝の条を挙げている
//             一覧の行は「url → その url を持つ頁の枝の checked のいちばん古い日」で見る。一覧に在る定数の url は、どれかの枝が持たないと落ちる
//   screens … 計算の画面 → 対になる使い方の頁（rows の名前）。画面の「最終確認日は」の後の日付が、その頁の枝のいちばん古い checked と同じ
//   skip    … 出典の url を href に持つ、または「最終確認日は」を持つが、ここで見ない頁 → 理由
// 頁の最終確認日と、外のリンクが指す値の checked の突き合わせは guide-date-links.test.js が持つ。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const V = JSON.parse(fs.readFileSync(path.join(__dirname, 'guide-source-date.values.json'), 'utf8'));
const KEYS = ['scan', 'rows', 'screens', 'skip'];
const SKIP_DIRS = new Set(['node_modules', 'tests', 'test', 'tools', '.git', '.github']);
const C = require('../constants.js');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(2, '0');
const isoOf = (s) => {
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return s;
  m = s.match(/^(\d{4}) ?年 ?(\d{1,2}) ?月 ?(\d{1,2}) ?日$/);
  return m ? `${m[1]}-${pad(m[2])}-${pad(m[3])}` : null;
};
const unamp = (u) => u.replace(/&amp;/g, '&');

// 枝の名前 → url を持つ物の並び（ERAS は 5 つ）。urls は自分の url と sources の url
function branch(name) {
  const v = C[name];
  assert.ok(v && typeof v === 'object', `constants.js に枝 ${name} が無い`);
  return (Array.isArray(v) ? v : [v]).map((o) => {
    assert.match(o.url || '', /^https?:\/\//, `${name} に url が無い`);
    assert.match(o.checked || '', ISO, `${name} の checked`);
    return { checked: o.checked, urls: [...new Set([o.url, ...(o.sources || []).map((s) => s.url)])] };
  });
}
// 定数のどこかの url（頁の一覧の href が定数の出典かどうかを見る）
const constUrls = new Set();
(function walk(o, seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  if (typeof o.url === 'string') constUrls.add(o.url);
  Object.values(o).forEach((x) => walk(x, seen));
})(C);

// 値の木の中の、url と checked を両方持つ物の url
function checkedUrlsOf(file) {
  const out = [], seen = new Set();
  (function walk(o) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (typeof o.url === 'string' && /^https?:\/\//.test(o.url) && typeof o.checked === 'string') out.push(o.url);
    Object.values(o).forEach(walk);
  })(require(path.join(ROOT, file)));
  return out;
}

function basisOf(p) {
  const h = read(p);
  const i = h.indexOf('id="basis"');
  assert.ok(i >= 0, `${p} に id="basis" の節が無い`);
  return h.slice(i, h.indexOf('</article>', i));
}
function handList(p) {
  const uls = [...basisOf(p).matchAll(/<ul\b[^>]*>([\s\S]*?)<\/ul>/g)].map((m) => m[1]);
  assert.ok(uls.length, `${p} の id="basis" に出典の一覧（<ul>）が無い`);
  return uls.join('\n');
}
const pageDate = (p) => {
  const m = basisOf(p).match(/最終確認日 (\d{4}-\d{2}-\d{2})/);
  assert.ok(m, `${p} の id="basis" に最終確認日が無い`);
  return m[1];
};

// 一覧の字から、行ごと・href ごとの「確認日」を拾う。区切りは href から次の <a か行の終わりまで
function datesInList(list) {
  const found = {};
  let times = 0;
  for (const li of list.match(/<li\b[\s\S]*?<\/li>/g) || []) {
    times += (li.match(/<time\b/g) || []).length;
    const as = [...li.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"/g)];
    as.forEach((a, k) => {
      const seg = li.slice(a.index, k + 1 < as.length ? as[k + 1].index : li.length);
      for (const m of seg.matchAll(/確認日 <time datetime="([^"]*)">([^<]*)<\/time>/g)) {
        assert.equal(isoOf(m[2]), m[1], `行の日付「${m[2]}」が datetime ${m[1]} と違う`);
        const u = unamp(a[1]);
        assert.ok(!(u in found), `${u} の行に確認日が 2 つ`);
        found[u] = m[1];
      }
    });
  }
  return { found, times };
}

const rows = V.rows || {}, screens = V.screens || {}, skip = V.skip || {};
// 頁の枝の url → いちばん古い checked
function wantOf(p) {
  const want = {};
  for (const name of rows[p]) for (const o of branch(name)) for (const u of o.urls) {
    if (!(u in want) || o.checked < want[u]) want[u] = o.checked;
  }
  return want;
}

test('guide-source-date.values.json は決まった名前だけを、決まった形で持つ', () => {
  for (const k of Object.keys(V)) assert.ok(KEYS.includes(k), `名前 ${k}`);
  for (const [p, names] of Object.entries(rows)) {
    assert.ok(Array.isArray(names) && names.length, `rows の ${p}`);
    for (const n of names) branch(n);
  }
  for (const [p, g] of Object.entries(screens)) assert.ok(g in rows, `screens の ${p} の対 ${g} が rows に無い`);
  for (const [p, why] of Object.entries(skip)) assert.ok(typeof why === 'string' && why, `skip の ${p} に理由が無い`);
});

test('出典の url を href に持つ頁と「最終確認日は」を持つ頁は、全部 rows・screens・skip のどれかにある（増えたらここに足す）', () => {
  const urls = new Set(V.scan.flatMap(checkedUrlsOf));
  const hit = [], dated = [];
  (function walk(d) {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      if (SKIP_DIRS.has(e.name) || e.name.startsWith('.')) continue;
      const p = d ? `${d}/${e.name}` : e.name;
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) {
        const h = read(p);
        if ([...urls].some((u) => h.includes(`href="${u}"`))) hit.push(p);
        if (/最終確認日は/.test(h)) dated.push(p);
      }
    }
  })('');
  for (const p of hit) assert.ok(p in rows || p in skip, `${p} は定数の出典を挙げるが、rows にも skip にも無い`);
  for (const p of dated) assert.ok(p in screens || p in skip, `${p} は「最終確認日は」を持つが、screens にも skip にも無い`);
});

for (const p of Object.keys(rows)) {
  test(`${p}: 枝の checked が頁の最終確認日より新しい出典の行にだけ、その確認日が在る（古い行は無い）`, () => {
    const want = wantOf(p);
    const list = handList(p);
    const hrefs = new Set([...list.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => unamp(m[1])));
    for (const u of hrefs) if (constUrls.has(u)) assert.ok(u in want, `${p} の一覧の ${u} は定数の出典だが、rows のどの枝も持たない`);
    for (const [u, d] of Object.entries(want)) {
      assert.ok(d <= today(), `${u} の checked ${d} が今日 ${today()} より先`);
    }
    const listed = Object.fromEntries(Object.entries(want).filter(([u]) => hrefs.has(u)));
    assert.ok(Object.keys(listed).length, `${p}: rows の枝の url が一覧に 1 つも無い`);
    for (const name of rows[p]) {
      assert.ok(branch(name).some((o) => o.urls.some((u) => hrefs.has(u))), `${p} の一覧に枝 ${name} の url の行が無い（rows から外す）`);
    }
    const pd = pageDate(p);
    for (const [u, d] of Object.entries(listed)) assert.ok(d >= pd, `${p} の ${u} の行は ${d} に確かめた出典で、頁の最終確認日 ${pd} より古い（頁の日付を古いほうに合わせる）`);
    const expect = Object.fromEntries(Object.entries(listed).filter(([, d]) => d > pd));
    const { found, times } = datesInList(list);
    assert.deepEqual(found, expect, `${p}: 頁の最終確認日 ${pd}`);
    assert.equal(times, Object.keys(found).length, `${p}: 出典の一覧に「確認日」の付かない <time> が在る`);
  });
}

for (const [p, g] of Object.entries(screens)) {
  test(`${p}: 画面の確認日が、${g} の枝のいちばん古い checked と同じ`, () => {
    const oldest = rows[g].flatMap((n) => branch(n).map((o) => o.checked)).sort()[0];
    const shown = [...read(p).matchAll(/最終確認日は\s?(?:<(?:span|time)\b[^>]*>)?(\d{4}-\d{2}-\d{2}|\d{4} ?年 ?\d{1,2} ?月 ?\d{1,2} ?日)/g)].map((m) => isoOf(m[1]));
    assert.ok(shown.length, `${p} に確認日が無い`);
    assert.deepEqual(shown, shown.map(() => oldest), `${p}: 画面の確認日 ${shown.join('・')}、出典のいちばん古い checked ${oldest}`);
  });
}
