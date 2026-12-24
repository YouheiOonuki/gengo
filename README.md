# 学年早見表と家族の年表（gengo）

公開 URL: **https://yorozu-craft.com/gengo/gakunen/**（英語版: https://yorozu-craft.com/gengo/en/school-grades/）・**https://yorozu-craft.com/gengo/nenpyo/**

`/gengo/` の入口・`/gengo/en/`・`gakunen/rireki.html`・`yakudoshi/`・`kaiki/` の頁は持たない（転送は youheioonuki.github.io の `_redirects`）。和暦の計算（`calc.js`・`constants.js`）は、学年早見表・家族の年表と yorozu-api（`vendor/gengo/`）が使う。
yorozu-craft のツールの1つです（共通ルールは [youheioonuki.github.io の README](https://github.com/YouheiOonuki/youheioonuki.github.io) を参照）。

## 機能

- **学年早見表**（`gakunen/`。K79）: 年度を選ぶと、年少〜大学 4 年・修士・博士の学年ごとに生年月日の範囲（西暦・和暦）と年度中の年齢。生年月日（任意）を入れるとその学年に印と早生まれの判定。画面は v3 の皮（`skin-v3.css`、`main.gk-main`）で、学年を出す面 → 年度と生年月日 → 表の順。生年月日が空のときの面は例（2016-10-01 をその年度で計算）。印刷は「学年早見表」の見出しの下の副のボタン。A4 縦 1 枚で印刷（クレジットは `print/` へ。着地ページ `print/` は noindex・sitemap に載せない）。画面が狭いときは生年月日を短い形（2019.4.2〜2020.4.1／平成31.4.2〜令和2.4.1）で出す
- **学年早見表の英語版**（`en/school-grades/`。K79 の英語、yorozu-plans の企画書 49）: 「Japan school grades by age」。年度（April–March）を選ぶと、kindergarten〜doctoral の学年ごとに生年月日の範囲と年齢、日本語の呼び方（ローマ字: shōgakkō 1 など）。生年月日（`<input type="date">`）で学年・小学校の入学年・早生まれ。A4・Letter のどちらでも 1 枚で印刷。使い方ページに 4 月 2 日の区切りの理由（学校教育法 17 条ほか。英訳は法務省の日本法令外国語訳、`constants.js` の `schoolLawEn`）
- **家族の年表**（`nenpyo/`。K16、yorozu-plans の企画書 66）: 家族 8 人までの呼び名・生年月日（和暦・西暦）と定年の年齢（任意）から、10〜60 年分の年表（1 行 1 年）。人ごとに その年の誕生日後の満年齢・4 月からの学年（年少〜大 4。ストレートの場合）・節目（入園 3/2/1 年保育・小中高大の入学・大学卒業・成人 18 歳・年祝い（数え年）・定年・年金 65 歳）。家の予定（ローン完済など）を年の列に。A4 縦で印刷。「○歳に達する年」は誕生日の前日の年（民法 143 条。1 月 1 日生まれは前の年）。画面は、出来上がる物の 1 行（「A4 2枚。4人 × 30年」）と印刷ボタン → 家族の入力 → 紙の見本 → 折りたたみの設定の順（幅 800px 以上は左に入力と設定、右に見本。`skin-v3.css` の `main.v3-make`）。紙に出す物は `body` の直下の `#sheet`（見た目は `nenpyo/nenpyo.css` の `.np-paper`）で、枚数はそれを紙と同じ幅で組んだ行の高さから数える（`pageCount`）。計算は `nenpyo/nenpyo-calc.js`（`calc.js` の `schoolEntryYear`・`gradeNumber`・`anniversary`・`toshiiwaiOf` を使う）
- 保存するのは家族の年表だけ（localStorage の `gengo_nenpyo`。ファイルへの書き出し・読み込み `gengo-backup-YYYYMMDD.json`、消すボタン `reset-storage.js`）。ほかのページは保存しない

文章の量は yorozu-plans の `docs/WRITING.md`（道具）に合わせている。直したら `python3 tools/writing/measure.py --type tool gakunen/index.html gakunen/guide.html nenpyo/index.html nenpyo/guide.html` と `--en en/school-grades/index.html en/school-grades/guide.html` で OK を確かめる。詳しい表・条文・出典の URL は使い方ページの `<details>` の中。

## 計算の仕様・根拠

- 元号の境目は `constants.js` の `ERAS` にだけ持つ（日本語・英語のページとテストが同じ値を読む。GLOBAL.md 3.2「値を 2 か所に持たない」）
  - 明治: 1868-01-25（慶応4年1月1日にさかのぼる）〜 1912-07-29。国立公文書館「日本のあゆみ」
  - 大正: 1912-07-30 〜 1926-12-24。国立公文書館「日本のあゆみ」
  - 昭和: 1926-12-25 〜 1989-01-07。国立公文書館デジタルアーカイブ（改元の詔書）
  - 平成: 1989-01-08 〜 2019-04-30。元号を改める政令（昭和64年政令第1号。1989-01-07 公布、翌日施行）
  - 令和: 2019-05-01 〜。元号を改める政令（平成31年政令第143号。「平成三十一年四月三十日の翌日から施行」）
  - 新暦: 1873-01-01（改暦ノ布告）
  - 明治より前（慶長〜慶応の 36、1596〜1867）: 年の対応だけ（改元の日は旧暦なので月日は直さない）。`constants.js` の `preMeiji`。日本大百科全書（ニッポニカ）「日本年号一覧」（コトバンク、2026-10-11 確認）。yorozu-plans K158
- **満年齢**: 年齢計算ニ関スル法律（出生の日から起算）＋民法 143 条（応当日の前日に満了）により、誕生日の前日の終わりに年をとる。表示する「満年齢」は誕生日の当日から＋1（同じこと）で、「達する日」は誕生日の前日。2 月 29 日生まれは平年は 2 月 28 日の終わり（143 条 2 項ただし書き）で、3 月 1 日から＋1
- **学年**: 学校教育法 17 条（満 6 歳に達した日の翌日以後の最初の学年の初めに入学）と施行規則 59 条（4 月 1 日始まり）。4 月 2 日〜翌 4 月 1 日生まれが同じ学年
- 確認日 2026-09-24（e-Gov 法令 API で条文を取得して確認）
- **年祝い**（家族の年表の節目。`yakudoshi-calc.js` の `toshiiwai`〈`constants.js` は指すだけ〉）: 法令ではなく慣習で、寺社の公式ページで確かめた「例」として `sources` に名前・URL・確かめたことを持つ
- **修業年限**（`gakunen-calc.js` の `schoolLength`・`gradSchoolLength`。`constants.js` は指すだけ。2026-09-25 に e-Gov 法令 API で確認）: 学校教育法 32 条（小 6）・47 条（中 3）・56 条（高 全日制 3）・87 条（大学 4、医・歯・薬の臨床・獣医 6）・108 条（短大 2 または 3）・117 条（高専 5、商船 5 年 6 月）・124 条（専修学校 1 年以上。**画面の既定の 2 年は法令の値ではない**）、大学院設置基準 3 条（修士 2）・4 条（博士 5＝前期 2＋後期 3）・45 条（医・歯・薬 6 年制・獣医の博士 4）。入学 4 月・卒業 3 月で数える（大学の学年は施行規則 163 条で学長が定める。秋入学・高専からの編入・飛び級・商船の 9 月卒業は出さない）

## 保守

| 時期 | 確認すること | 直す場所 |
|------|------------|---------|
| 改元のとき | 政令の公布・施行日 | `constants.js` の `ERAS`（末尾に足し、直前の元号に `end`）、`tests/calc.test.js` の境目、`data/gengo.json`（`node tools/build-data.mjs`） |
| 年に 1 回 | 年祝いの出典のページ（`sources`）が変わっていないか | youheioonuki.github.io の `tools/common/calc/yakudoshi.js`（正本。`node tools/sync-common.mjs --calc` で配る） |
| 毎年 3 月（新年度の前） | 学年早見表の `<title>` の年度（「2026年度（令和8年度）」）と、使い方ページの FAQ「2026年度の小学 1 年生は何年生まれ？」の年と答え（表そのものは今日の日付から自動）。英語版の FAQ「Which grade is a child born in 2019 in Japan?」（2026–27 の答え）も | `gakunen/index.html`・`gakunen/guide.html`・`en/school-grades/guide.html`（JSON-LD と本文の両方）、`tests/school-grades-en.test.js` |

## ファイル

| ファイル | 役割 |
|---------|------|
| `print/index.html` | 印刷物（学年早見表・家族の年表）のクレジットから来た人の着地ページ（`noindex`、sitemap に載せない） |
| `gakunen/index.html` / `gakunen/guide.html` | 学年早見表 / その使い方・根拠 |
| `en/school-grades/index.html` / `en/school-grades/guide.html` / `en/school-grades/school-grades.js` | 学年早見表の英語版「Japan school grades by age」/ その使い方・出典（4 月 2 日の区切り・学校の名前）/ 画面と英語の表示（計算は `calc.js` の `gradeTable`・`gradeNumber`・`schoolEntryYear`。値を持たない）。hreflang で `gakunen/`・`gakunen/guide.html` と対。印刷は A4・Letter のどちらでも 1 枚（`@page { size: auto }`） |
| `nenpyo/index.html` / `nenpyo/guide.html` / `nenpyo/nenpyo-calc.js` / `nenpyo/nenpyo.js` / `nenpyo/nenpyo.css` | 家族の年表 / その使い方・条文 / 計算（純粋関数）/ 画面・保存 / 見た目と印刷 |
| `reset-storage.js` | 「保存したデータをすべて削除」ボタン（サイト共通の部品の写し。家族の年表だけが使う） |
| `gakunen/gakunen.js` | 学年早見表の画面の制御（計算は `calc.js` の `gradeTable`・`gradeNumber`・`gradeByAge`） |
| `calc.js` | 和暦・年齢（純粋関数。日英共通。yorozu-api が写しを持つ）。学年と厄年・年祝いの関数は下の 2 つから受けて同じ名前で出す |
| `gakunen-calc.js` / `yakudoshi-calc.js` | 学年（4 月 2 日の区切り・学年早見表・履歴書の学歴）と厄年・年祝いの計算と値（値・出典・確認日）。**生成物**: 正本は youheioonuki.github.io の `tools/common/calc/gakunen.js`・`yakudoshi.js`（yorozu-plans D484。seido-keisan と共通）。直すときは正本を直して `node tools/sync-common.mjs --calc <このリポジトリ>`。画面は `constants.js` の前に読む |
| `constants.js` | 元号の境目と法令（値・出典・確認日）。家族の年表の成年 18・年金 65・定年 60 もここ |
| `screen.js` | 画面の部品（折りたたみの状態表示。yorozu-template と同じ） |
| `style.css` | 見た目（和紙風の配色、ダークモード、印刷は早見表だけを A4 縦 1 枚）。先頭の `yorozu-common:begin`〜`end` はサイト共通の部品とトークン（手で直さない。正本は youheioonuki.github.io の `tools/common/yorozu-common.css`、`tools/sync-common.mjs` で配る） |
| `404.html` | ツール配下の存在しない URL で出るページ（サイト共通のもの） |
| `favicon.svg` / `apple-touch-icon.png` / `og-image.png` | アイコン / ホーム画面用アイコン / SNS 共有用画像（1200×630） |
| `sitemap.xml` | サイトマップ（学年早見表の日英 4 ページは hreflang つき、`nenpyo/` の 2 ページは日本語だけ。`print/` は載せない） |
| `data/gengo.json` / `data/gakunen.json` / `tools/build-data.mjs` | 元号表と学年早見表（2020〜2035 年度）の公開データ（**CC0**。`data/README.md`）。`constants.js` と `calc.js` の `gradeTable` から機械で書き出す。元号・法令を直したら `node tools/build-data.mjs`（`tests/data.test.js` がずれを見張る。yorozu-plans ROADMAP 7.17 の K133） |
| `tests/*.test.js` | テスト（`node --test tests/*.test.js`） |

## ライセンス

MIT License（`LICENSE`）。
