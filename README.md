# 和暦・西暦 変換と年齢早見表

公開 URL: **https://yorozu-craft.com/gengo/** （英語版: https://yorozu-craft.com/gengo/en/）

明治・大正・昭和・平成・令和と西暦をすぐ変換。満年齢・干支・入学卒業年、印刷できる年齢早見表つき。
yorozu-craft のツールの1つです（共通ルールは [youheioonuki.github.io の README](https://github.com/YouheiOonuki/youheioonuki.github.io) を参照）。企画は yorozu-plans の `docs/GLOBAL.md`（K59）。

## 機能

- **和暦 ⇄ 西暦**: 1 つの入力欄で「昭和60年3月5日」「S60.3.5」「H31/4/30」「令和元年五月一日」（漢数字・全角も）「Showa 60」「Taishō 1」「1989」「1985-03-05」を読む。改元の年は 2 つの元号と期間を出す。元号の期間の外（昭和64年1月8日など）は正しい和暦を案内
- 明治5年12月2日（1872-12-31）までは旧暦なので、年だけ目安を出し月日は変換しない
- **年齢**: 生年月日（和暦・西暦）と基準日から満年齢・数え年・次の誕生日・法律上その年齢に達する日（誕生日の前日）・生まれてからの日数・干支
- **学年**: 基準日の学年（年少〜大学・目安）、早生まれかどうか、小学校〜大学の入学・卒業の年月（西暦・和暦、履歴書用）
- **年齢早見表**: 年を選んで A4 縦 1 枚で印刷（0〜100 歳・0〜80 歳）。生まれ年・和暦・干支・誕生日後／前の満年齢。改元の年は色つき。クレジット「yorozu-craft.com/gengo/print/ で作成」は既定で入り、外せる（着地ページ `print/` は noindex・sitemap に載せない）
- 元号の一覧（`constants.js` から作る）
- **学年早見表**（`gakunen/`。K79）: 年度を選ぶと、年少〜大学 4 年・修士・博士の学年ごとに生年月日の範囲（西暦・和暦）と年度中の年齢。生年月日（任意）を入れるとその学年に印と早生まれの判定。A4 縦 1 枚で印刷（クレジットは年齢早見表と同じ `print/` へ）。画面が狭いときは生年月日を短い形（2019.4.2〜2020.4.1／平成31.4.2〜令和2.4.1）で出す
- **学年早見表の英語版**（`en/school-grades/`。K79 の英語、yorozu-plans の企画書 49）: 「Japan school grades by age」。年度（April–March）を選ぶと、kindergarten〜doctoral の学年ごとに生年月日の範囲と年齢、日本語の呼び方（ローマ字: shōgakkō 1 など）。生年月日（`<input type="date">`）で学年・小学校の入学年・早生まれ。A4・Letter のどちらでも 1 枚で印刷。使い方ページに 4 月 2 日の区切りの理由（学校教育法 17 条ほか。英訳は法務省の日本法令外国語訳、`constants.js` の `schoolLawEn`）
- **履歴書の学歴 計算**（`gakunen/rireki.html`）: 生年月日と最終学歴（高校・専門 2 年・短大 2 年・高専 5 年・大学 4 年／6 年・修士・博士（修士の後・6 年制の後））から入学・卒業（修了）の年月を西暦・和暦で。浪人（高校の後）と学校ごとの在学年数（留年・休学・定時制）を結果の後ろの `<details>` で変える。西暦・和暦でコピー（年・月・学歴をタブ区切り）
- **厄年・還暦 早見表**（`yakudoshi/`。K99）: 年を選ぶと、男女の前厄・本厄・後厄（25・42・61／19・33・37・61）と還暦・古希・喜寿・傘寿・米寿・卒寿・白寿・百寿の生まれ年（西暦・和暦・干支）。年祝いは数え年で祝う場合と満年齢で祝う場合を並べる。生年月日（任意）で曜日・干支・その年の数え年・厄年・年祝い。数え方は「数え年（神社本庁・成田山・西新井大師など）」と「その年の満年齢（川崎大師）」を選べる。A4 縦 1 枚で印刷。トップの年齢の欄にも、その年の厄年・年祝いを 1 行
- **回忌の計算**（`kaiki/`。K110）: 命日（和暦・西暦）から一周忌〜五十回忌の年月日・和暦・曜日、次の法要。四十九日・百か日（亡くなった日を 1 日目／逮夜で前日から）、二十三・二十五・二十七回忌の選び方、三十七〜四十七回忌、印刷用の名前（保存しない）、年ごとの回忌早見表（没年から）。A4 1 枚で印刷。**広告なし**（高齢者向けのページ。yorozu-plans の D118。AdSense は所有確認の meta だけ）
- **家族の年表**（`nenpyo/`。K16、yorozu-plans の企画書 66）: 家族 8 人までの呼び名・生年月日（和暦・西暦）と定年の年齢（任意）から、10〜60 年分の年表（1 行 1 年）。人ごとに その年の誕生日後の満年齢・4 月からの学年（年少〜大 4。ストレートの場合）・節目（入園 3/2/1 年保育・小中高大の入学・大学卒業・成人 18 歳・年祝い（数え年）・定年・年金 65 歳）。家の予定（ローン完済など）を年の列に。A4 縦で印刷。「○歳に達する年」は誕生日の前日の年（民法 143 条。1 月 1 日生まれは前の年）。計算は `nenpyo/nenpyo-calc.js`（`calc.js` の `schoolEntryYear`・`gradeNumber`・`anniversary`・`toshiiwaiOf` を使う）
- 保存するのは家族の年表だけ（localStorage の `gengo_nenpyo`。ファイルへの書き出し・読み込み `gengo-backup-YYYYMMDD.json`、消すボタン `reset-storage.js`）。ほかのページは保存しない

文章の量は yorozu-plans の `docs/WRITING.md`（道具）に合わせている。直したら `python3 tools/writing/measure.py --type tool index.html guide.html gakunen/index.html gakunen/rireki.html gakunen/guide.html yakudoshi/index.html yakudoshi/guide.html kaiki/index.html kaiki/guide.html nenpyo/index.html nenpyo/guide.html` と `--en en/index.html en/guide.html en/school-grades/index.html en/school-grades/guide.html` で OK を確かめる。詳しい表・条文・出典の URL は使い方ページの `<details>` の中。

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
- **干支**: 1 月 1 日で切り替える一般的な数え方（立春で切り替える考え方もあることを使い方ページに書いた）
- 確認日 2026-09-24（e-Gov 法令 API で条文を取得して確認）
- **厄年・年祝い・回忌**（`yakudoshi-calc.js` の `yakudoshi`・`toshiiwai`〈`constants.js` は指すだけ〉と `constants.js` の `kaiki`・`chuin`。2026-09-25 に各ページを開いて確認）: 法令ではなく慣習で、決まった一つの規則は無い。寺社・宗派の公式ページで確かめた「例」として `sources` に名前・URL・確かめたことを持つ。厄年は神社本庁・成田山新勝寺・西新井大師（数え年）と川崎大師（その年の満年齢。男女 60）、年祝いは神社本庁（数え年・満年齢のどちらでも差し支えない）・愛知県神社庁・川崎大師、回忌は浄土宗・曹洞宗（SOTOZEN-NET）・浄土真宗本願寺派 正宣寺・真宗大谷派 三宝寺、四十九日ははせがわと SOTOZEN-NET（亡くなった日を 1 日目。関西は前日から）。テストの期待値は各ページの令和8年の表と SOTOZEN-NET の計算結果
- **修業年限**（`gakunen-calc.js` の `schoolLength`・`gradSchoolLength`。`constants.js` は指すだけ。2026-09-25 に e-Gov 法令 API で確認）: 学校教育法 32 条（小 6）・47 条（中 3）・56 条（高 全日制 3）・87 条（大学 4、医・歯・薬の臨床・獣医 6）・108 条（短大 2 または 3）・117 条（高専 5、商船 5 年 6 月）・124 条（専修学校 1 年以上。**画面の既定の 2 年は法令の値ではない**）、大学院設置基準 3 条（修士 2）・4 条（博士 5＝前期 2＋後期 3）・45 条（医・歯・薬 6 年制・獣医の博士 4）。入学 4 月・卒業 3 月で数える（大学の学年は施行規則 163 条で学長が定める。秋入学・高専からの編入・飛び級・商船の 9 月卒業は出さない）

## 保守

| 時期 | 確認すること | 直す場所 |
|------|------------|---------|
| 改元のとき | 政令の公布・施行日 | `constants.js` の `ERAS`（末尾に足し、直前の元号に `end`）、`tests/calc.test.js` の境目、`guide.html`・`en/guide.html` の早見・更新履歴 |
| 年に 1 回 | 年齢早見表の年の選択肢（今年＋10 年まで自動）が足りているか | `main.js` |
| 毎年 12 月 | 厄年・還暦 早見表の `<title>` の年（今は「2027・2028（令和9・10年）」）を翌年と翌々年に。表そのものは今日の日付から自動 | `yakudoshi/index.html` |
| 年に 1 回 | 厄年・年祝い・回忌の出典のページ（`sources`）が変わっていないか。特に各寺社の令和 N 年の厄年表 | 厄年・年祝いは youheioonuki.github.io の `tools/common/calc/yakudoshi.js`（正本。`node tools/sync-common.mjs --calc` で配る）、回忌は `constants.js` の `checked`、`yakudoshi/guide.html`・`kaiki/guide.html` |
| 毎年 3 月（新年度の前） | 学年早見表の `<title>` の年度（「2026年度（令和8年度）」）と、使い方ページの FAQ「2026年度の小学 1 年生は何年生まれ？」の年と答え（表そのものは今日の日付から自動）。英語版の FAQ「Which grade is a child born in 2019 in Japan?」（2026–27 の答え）も | `gakunen/index.html`・`gakunen/guide.html`・`en/school-grades/guide.html`（JSON-LD と本文の両方）、`tests/school-grades-en.test.js` |

## ファイル

| ファイル | 役割 |
|---------|------|
| `index.html` / `en/index.html` | ツール本体（日本語 / 英語） |
| `guide.html` / `en/guide.html` | 使い方・早見・よくある質問（FAQPage）・根拠・注意・更新履歴。英語版は書類の日付の読み方も |
| `print/index.html` | 印刷物（年齢早見表・学年早見表）のクレジットから来た人の着地ページ（`noindex`、sitemap に載せない） |
| `gakunen/index.html` / `gakunen/rireki.html` / `gakunen/guide.html` | 学年早見表 / 履歴書の学歴 計算 / その使い方・根拠（履歴書の学歴は日本語だけ） |
| `en/school-grades/index.html` / `en/school-grades/guide.html` / `en/school-grades/school-grades.js` | 学年早見表の英語版「Japan school grades by age」/ その使い方・出典（4 月 2 日の区切り・学校の名前）/ 画面と英語の表示（計算は `calc.js` の `gradeTable`・`gradeNumber`・`schoolEntryYear`。値を持たない）。hreflang で `gakunen/`・`gakunen/guide.html` と対。印刷は A4・Letter のどちらでも 1 枚（`@page { size: auto }`） |
| `yakudoshi/index.html` / `yakudoshi/guide.html` / `yakudoshi/yakudoshi.js` | 厄年・還暦 早見表 / その使い方・出典 / 画面の制御（計算は `calc.js` の `yakuTable`・`yakuOf`・`toshiiwaiTable`・`toshiiwaiOf`） |
| `kaiki/index.html` / `kaiki/guide.html` / `kaiki/kaiki.js` | 回忌の計算（広告なし）/ その使い方・出典（広告なし）/ 画面の制御（計算は `calc.js` の `kaikiList`・`chuinList`・`kaikiYearTable`） |
| `nenpyo/index.html` / `nenpyo/guide.html` / `nenpyo/nenpyo-calc.js` / `nenpyo/nenpyo.js` / `nenpyo/nenpyo.css` | 家族の年表 / その使い方・条文 / 計算（純粋関数）/ 画面・保存 / 見た目と印刷 |
| `reset-storage.js` | 「保存した内容をすべて消す」ボタン（サイト共通の部品の写し。家族の年表だけが使う） |
| `gakunen/gakunen.js` | 学年早見表と履歴書の学歴の画面の制御（計算は `calc.js` の `gradeTable`・`gradeNumber`・`resumeHistory`） |
| `calc.js` | 和暦・年齢・干支・早見表（純粋関数。日英共通）。学年と厄年・年祝いの関数は下の 2 つから受けて同じ名前で出す |
| `gakunen-calc.js` / `yakudoshi-calc.js` | 学年（4 月 2 日の区切り・学年早見表・履歴書の学歴）と厄年・年祝いの計算と値（値・出典・確認日）。**生成物**: 正本は youheioonuki.github.io の `tools/common/calc/gakunen.js`・`yakudoshi.js`（yorozu-plans D484。seido-keisan と共通）。直すときは正本を直して `node tools/sync-common.mjs --calc <このリポジトリ>`。画面は `constants.js` の前に読む |
| `constants.js` | 元号の境目と法令（値・出典・確認日）。家族の年表の成年 18・年金 65・定年 60 もここ |
| `main.js` | 画面の制御。日英の文言（`STR`）を `<html lang>` で切り替える |
| `screen.js` | 画面の部品（折りたたみの状態表示。yorozu-template と同じ） |
| `style.css` | 見た目（和紙風の配色、ダークモード、印刷は早見表だけを A4 縦 1 枚）。先頭の `yorozu-common:begin`〜`end` はサイト共通の部品とトークン（手で直さない。正本は youheioonuki.github.io の `tools/common/yorozu-common.css`、`tools/sync-common.mjs` で配る） |
| `404.html` | ツール配下の存在しない URL で出るページ（サイト共通のもの） |
| `favicon.svg` / `apple-touch-icon.png` / `og-image.png` | アイコン / ホーム画面用アイコン / SNS 共有用画像（1200×630） |
| `sitemap.xml` | サイトマップ（日英 4 ページは hreflang つき、`gakunen/`・`yakudoshi/`・`kaiki/`・`nenpyo/` の 9 ページは日本語だけ。`print/` は載せない） |
| `data/gengo.json` / `data/gakunen.json` / `tools/build-data.mjs` | 元号表と学年早見表（2020〜2035 年度）の公開データ（**CC0**。`data/README.md`）。`constants.js` と `calc.js` の `gradeTable` から機械で書き出す。元号・法令を直したら `node tools/build-data.mjs`（`tests/data.test.js` がずれを見張る。yorozu-plans ROADMAP 7.17 の K133） |
| `tests/*.test.js` | テスト（`node --test tests/*.test.js`） |

## ライセンス

MIT License（`LICENSE`）。
