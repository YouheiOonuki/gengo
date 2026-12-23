// ===========================
// 学年早見表（gakunen/index.html）の画面
// 計算は ../calc.js（gradeTable・gradeNumber・gradeByAge）、修業年限と法令は ../constants.js
// 入力した生年月日は保存も送信もしない。英語版の学年早見表は ../en/school-grades/（同じ calc.js の関数を使う）
// ===========================
(function () {
  'use strict';

  var C = window.Calc;
  function $(id) { return document.getElementById(id); }
  var esc = C.esc;
  function today() { var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; }
  function ymd(o) { return o.y + '年' + o.m + '月' + o.d + '日'; }
  function wareki(o) { return C.formatWareki(o); }
  function nb(s) { return '<span class="v3-nb">' + esc(s) + '</span>'; }   // 日付の途中で折らない
  function dot(o) { return o.y + '.' + o.m + '.' + o.d; }
  function dotWa(o) { var w = C.eraOf(o); return w ? w.era.kanji + w.year + '.' + o.m + '.' + o.d : ''; }
  function eraYear(o) { var w = C.eraOf(o); return w ? C.formatEraYear(w.era, w.year) : ''; }

  var ERR = {
    format: '読み取れませんでした。「平成12年5月1日」「2000-05-01」のように入れてください。',
    needDate: '年・月・日まで入れてください。', date: 'ありえない日付です。',
    lunar: '明治5年12月2日までは旧暦のため、月日は変換できません。', year: 'その元号にその年はありません。', era: '元号が分かりませんでした。'
  };
  /** 生年月日の欄を読む。空なら null、読めなければ { error } */
  function readBirth(input) {
    if (!input.value.trim()) return null;
    var b = C.inputToDate(input.value);
    if (b.ok) return { date: b.date };
    var msg = ERR[b.error] || ERR.format;
    if (b.error === 'outOfEra' && b.correct) msg = ERR.date + ' → ' + wareki(b.date);
    return { error: msg };
  }
  function hayaText(b) {
    return C.isHayaumare(b) ? '早生まれ（1月1日〜4月1日生まれ）' : '4月2日〜12月31日生まれ';
  }

  var SAMPLE = { y: 2016, m: 10, d: 1 };   // 生年月日が空のときに面へ出す例。学年はその年度で計算する

  // 学年の名前（calc.js の gradeTable のキー）
  var GRADE_NAME = {
    k3: '年少（3 歳児）', k4: '年中', k5: '年長',
    e1: '小学 1 年', e2: '小学 2 年', e3: '小学 3 年', e4: '小学 4 年', e5: '小学 5 年', e6: '小学 6 年',
    j1: '中学 1 年', j2: '中学 2 年', j3: '中学 3 年', h1: '高校 1 年', h2: '高校 2 年', h3: '高校 3 年',
    u1: '大学 1 年', u2: '大学 2 年', u3: '大学 3 年', u4: '大学 4 年',
    m1: '修士 1 年', m2: '修士 2 年', d1: '博士 1 年', d2: '博士 2 年', d3: '博士 3 年'
  };
  var STAGE_START = { k3: 1, e1: 1, j1: 1, h1: 1, u1: 1, m1: 1 };

  /** 年度の名前: 2026年度（令和8年度）。4 月〜12 月に改元があった年は 2019年度（平成31年度・令和元年度） */
  function fyLabel(fy) {
    var names = C.erasOfYear(fy).filter(function (x) { return x.to.m >= 4; }).map(function (x) { return C.formatEraYear(x.era, x.year) + '度'; });
    return fy + '年度（' + names.join('・') + '）';
  }

  // ===== 何歳は何年生（きょうの年度） =====
  var ageBody = $('age-body');
  if (ageBody) {
    var ga = C.gradeByAge(today());
    var gname = function (g) { return g ? (GRADE_NAME[g.key] || '—') : '—'; };
    $('age-hayami-title').textContent = fyLabel(ga.fy) + ' 何歳は何年生';
    ageBody.innerHTML = ga.rows.map(function (r) {
      var cls = r.age === 6 || r.age === 12 || r.age === 15 ? ' class="stage-start"' : '';
      return '<tr' + cls + '><th scope="row">' + r.age + ' 歳</th><td>' + esc(gname(r.a)) + '</td><td>' + esc(gname(r.b)) + '</td></tr>';
    }).join('');
  }

  // ===== 学年早見表 =====
  var body = $('gk-body');
  if (body) {
    var fySel = $('fy'), birthIn = $('birth'), err = $('birth-err'), creditChk = $('credit');
    var fy0 = C.fiscalYearOf(today());
    var opts = [];
    for (var y = fy0 + 10; y >= 1990; y--) opts.push('<option value="' + y + '">' + esc(fyLabel(y)) + '</option>');
    fySel.innerHTML = opts.join('');
    fySel.value = String(fy0);

    var bar = window.YorozuScreen.fixedBar({ bar: 'fixbar', watch: 'result-main', jump: 'result-card', text: 'fixbar-text' });

    var render = function () {
      var fy = Number(fySel.value) || fy0;
      var rows = C.gradeTable(fy);
      var b = readBirth(birthIn);
      var mine = b && b.date ? C.gradeNumber(b.date, fy) : null;
      $('sheet-title').textContent = fyLabel(fy) + ' 学年早見表';
      body.innerHTML = rows.map(function (r) {
        var me = r.n === mine;
        var cls = (STAGE_START[r.key] ? 'stage-start' : '') + (me ? ' me' : '') + (r.n >= 17 ? ' grad' : '');
        return '<tr' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') + (me ? ' aria-current="true"' : '') + '>' +
          '<th scope="row">' + esc(GRADE_NAME[r.key]).replace('（3 ', '<wbr>（3&nbsp;') + (me ? ' <span class="me-mark">◀</span>' : '') + '</th>' +
          // 画面の狭いときは短い形（2019.4.2〜2020.4.1 と 平成31.4.2〜令和2.4.1 を 2 行）、印刷と広い画面は西暦・和暦の 2 列
          '<td><span class="gk-long">' + esc(ymd(r.from)) + '〜<wbr>' + esc(ymd(r.to)) + '</span>' +
          '<span class="gk-short">' + esc(dot(r.from)) + '〜<wbr>' + esc(dot(r.to)) + '<br>' + esc(dotWa(r.from)) + '〜<wbr>' + esc(dotWa(r.to)) + '</span></td>' +
          '<td class="gk-wa">' + esc(wareki(r.from)) + '〜<wbr>' + esc(wareki(r.to)) + '</td>' +
          '<td>' + r.age + '〜' + (r.age + 1) + '歳</td></tr>';
      }).join('');
      $('credit-line').hidden = !creditChk.checked;

      // 面: 入れた生年月日の学年。空のときは例（表の印と上端の 1 行には出さない）。語は 1 行に収めるので、字の間を空けない（小学4年生）
      var who = b ? b.date : SAMPLE, no = b ? mine : C.gradeNumber(SAMPLE, fy);
      var row = rows.filter(function (r) { return r.n === no; })[0];
      var what = '';
      if (row) what = GRADE_NAME[row.key].replace(/ /g, '') + (row.n >= 1 && row.n <= 16 ? '生' : '');
      else if (no !== null) what = no < -2 ? '年少より前' : '博士3年より上';
      $('r-lead').textContent = b ? fy + '年度は' : '例: ' + ymd(SAMPLE) + '生まれなら';
      window.ScreenV3.word('r-big', what || '—');
      if (what) {
        var entry = C.schoolEntryYear(who);
        $('r-next').innerHTML = (b ? esc(hayaText(who)) + '。' : fy + '年度。') + '同じ学年は' + nb(ymd({ y: entry - 7, m: 4, d: 2 }) + '〜') + nb(ymd({ y: entry - 6, m: 4, d: 1 })) + '生まれ';
      } else $('r-next').textContent = '生年月日を入れると、学年が出ます。';
      err.textContent = b && b.error ? b.error : '';
      err.hidden = !err.textContent;
      birthIn.setAttribute('aria-invalid', String(!err.hidden));
      bar.set(b && what ? fy + '年度は ' + what : '');
      window.yzUsed?.();
    };
    fySel.addEventListener('change', render);
    birthIn.addEventListener('input', render);
    creditChk.addEventListener('change', render);
    $('print').addEventListener('click', doPrint);
    render();
    document.documentElement.classList.remove('js-loading');
  }
  function doPrint() { window.print(); }
})();
