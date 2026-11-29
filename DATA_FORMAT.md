# 編集データ形式（M1）

## 目的と範囲

この文書は、本文・レビュー編集ツールの画面、ページ生成、保存データが共有する契約を定める。初版はローカルHTML/CSS/JavaScriptで扱えるJSONとし、外部依存やサーバーを必要としない。自由配置DTP、表紙、PDF/X、CMYK変換は対象外。

v3の移行元は [`examples/document-v3.json`](examples/document-v3.json)、旧v2の例は [`examples/document-v2.json`](examples/document-v2.json)、v1の移行元と結果は [`examples/legacy-review-v1.json`](examples/legacy-review-v1.json) と [`examples/legacy-review-v1.migrated-v2.json`](examples/legacy-review-v1.migrated-v2.json)。デザインパッケージの例は [`editor/design-template.example.json`](editor/design-template.example.json)。

## 文書ルート

`formatVersion` は整数 `6`。トップレベルは `formatVersion`, `document`, `sections`, `customDesignTemplates` を持つ。

- `document`: `title`, `volume`, `language`, `designTemplateId`, `pageSettings` を持つ。
- `pageSettings`: `trimSize`（`widthMm`, `heightMm`）、`bleedMm`、`marginsMm`（`inside`, `outside`, `top`, `bottom`）、`binding`（初期値 `left`）、`colorMode`（初期値 `unspecified`）、`startPage`、`printProfileId`、`minSafeMarginMm`、`colorResolutionDpi`、`monochromeResolutionDpi` を持つ。`marginsMm.inside`は綴じ側ののど余白で、綴じ方向・ページ順に従って左右へ適用する。カラー方式`monochrome`は画面・ブラウザー印刷の紙面をグレースケール表示し、PDFパッケージ内の配置画像と独立PDFの色トークンもグレースケール化する。解像度・安全域設定はv5で追加された。
- `designTemplateId`: 内蔵または `customDesignTemplates` に含まれるデザインID。初期値は `literary-editorial`。
- `customDesignTemplates`: 利用者が作成・読込したデザインテンプレート定義の配列。空配列も有効。
- `sections`: 表示・組版順の配列。配列順が文書順であり、別の順序番号は持たない。各要素は一意の文書内 `id`、`type`、`title` を持つ。

見開きプレビューは `startPage` からの文書順で2ページずつ組にする。左綴じは左ページから右ページへ、右綴じは右ページから左ページへ並べる。開始ページが偶数でもこの順序を保ち、ページ番号の奇偶で組の境界をずらさない。印刷DOMはプレビューと同じ文書順を使う。

## デザインテンプレートパッケージ

デザインは `{ schemaVersion: 2, type: "doujin-page-design", id, name, description, layout, components, colors, typography }` のJSONオブジェクト。v1を読み込むと、既定の7書体ロール（`body`, `title`, `heading1`, `heading2`, `label`, `caption`, `folio`）を追加してv2へ移行する。各ロールで同梱日本語フォントと100刻みの太さを選ぶ。文書に埋め込む定義と単独で交換するJSONパッケージは同じ形式。

- `id`: 3〜64文字の英数字・ハイフン。内蔵IDと同じIDや同一文書内の重複は不可。
- `name`: 1〜48文字。`description` は最大180文字。
- `layout.header`: `rule`（罫線）、`centered`（中央）、`banner`（色面）。`layout.articleColumns`: `1` または `2`。
- `components.reviewCard`: `rail`, `plain`, `poster`。
- `components.heading`: `rule`, `index`, `banner`。
- `components.quote`: `rail`, `pull`, `boxed`。
- `components.image`: `frame`, `captioned`, `rounded`。
- `components.qa`: `card`, `minimal`, `tagged`。
- `components.footer`: `line`, `quiet`, `accent`。
- `colors`: `ink`, `muted`, `line`, `paper`, `canvas`, `accent`, `accentSoft`, `warm`, `danger` を持ち、すべて `#RRGGBB` 形式。

任意HTML/CSS/JavaScriptは受け付けず、アプリが提供する部品の構成と色だけを選択する。デザインの編集は内蔵定義を複製したカスタム定義に対して行う。2段組は列ごとにブロックを測定し、各ページで左列から右列へ流す。見開きと印刷用DOMは同じページ記録を描画する。

初期寸法はA5縦 148×210 mm、塗り足し3 mm、内外余白各12 mm、上下余白各10 mm、左綴じ、カラー方式未指定、開始ページ1、標準プロファイル。用紙幅・高さは各50〜500 mm、塗り足しは0〜20 mm、各余白は0〜100 mm、安全域は0〜50 mm、解像度目安は72〜1200 dpiに制限する。印刷PDFのページ寸法は仕上がり寸法に塗り足しを上下左右分加え、本文ページをその内側に配置する。記事本文と画像は裁ち落とし領域には拡張しない。プレビューと印刷用ページは仕上がり寸法および綴じ方向に応じた内外余白を使う。

プロファイルは `standard`, `eikou`, `printon`, `starbooks`, `hope21`, `custom`。各プロファイルは塗り足し幅、安全域、カラー・モノクロ画像の解像度目安を初期値として提供し、利用者は数値を変更できる。編集値は文書JSONに保存する。プロファイルは各社の公開案内を比較した目安値で、商品・方式・データ形式ごとの全条件を網羅しない。出力前チェックは本文領域、各余白と安全域の差、塗り足し寸法、カラー方式、配置画像の実効解像度を表示する。プロファイルを選択してもカラー変換、裁ち落とし図柄の生成、PDF/X作成は行わない。`unspecified` のカラー方式は出力時に方式確認を要する状態を示す。

### 代表プロファイルの根拠

- 栄光: 3 mm塗り足し、A5本文カラー350 dpi・モノクロ600 dpi。内側余白18 mmは同社の縦式案内にある17〜20 mmを参考にした初期値。[本文サイズ・解像度](https://eikou.com/selfcheck/) / [ノド余白の案内](https://eikou.com/making/tateshiki/)
- プリントオン: 3 mm塗り足し、カラー350 dpi・モノクロ600 dpi。安全域10 mmは文字を仕上がりより約1 cm内側にする同社チェック案内を目安値に採用。[データ作成](https://www.print-on.jp/doujin/company/order/manual/photoshop.htm) / [入稿前チェック](https://www.print-on.jp/doujin/image/order/chumonsho/date_iraisho.pdf)
- STARBOOKS: 3 mm塗り足し、カラー350 dpiのテンプレート、安全域5 mm。[本文テンプレート・断裁安全域](https://www.starbooks.jp/manual/pdf/check_temp.pdf)
- ホープツーワン: 5 mm塗り足し推奨（3 mmも受付）、安全域2 mm以上、カラー350 dpi・グレースケール/モノクロ600 dpi。[原稿作成](https://hope21.jp/creative-guide/data-guide/) / [推奨解像度](https://hope21.jp/creative-guide/general-rules/)
- 標準: 上記に共通する3 mm塗り足しとカラー350 dpi・モノクロ600 dpiを使い、安全域はSTARBOOKSの5 mmを初期値にする。

## セクション

初期 `type` は `review` と `article`。

- レビューセクション: `{ id, type: "review", title, template: "review", reviewLayout: { pattern, rows, columns }, header: { kicker, intro }, items: [...] }`。`items` は既存試作のレビュー項目構造を引き継ぎ、項目順を保持する。項目フィールドは `title`, `artist`, `circle`, `event`, `album`, `difficulty`, `tags`, `comment`, `url`, `qrImage`。
- 記事セクション: `{ id, type: "article", title, template, blocks: [...] }`。`template` は `column`, `interview`, `feature` のいずれか。

レビューは記事テンプレートの一種として扱わず、既存データとの互換性を保つ専用セクションとする。各セクションはそれぞれ独立してページを開始する。セクション間でページ領域を共用・混在させない。

## 記事ブロック

すべてのブロックは一意な文書内 `id` と `type` を持つ。ブロック配列順が本文順。初期 `type` は次の6種に限定する。

- `heading`: `level`（1または2）, `text`
- `paragraph`: `text`
- `quote`: `text`, 任意の `attribution`
- `image`: `src`（埋め込みデータURL）, `alt`。任意の説明文は `caption` ブロックで表す
- `caption`: `text`。直前が画像ブロックの場合、その画像のキャプションとして扱う。画像以外のブロック直後には置かない。
- `qa`: `question`, `answer`。質問と回答は一体のブロックで、分割しない。

空文字の任意フィールドは省略可能。画像を使う場合、画像データは文書に埋め込む。初期実装ではPNG/JPEG/WebPを対象とし、外部URL参照はしない。M1では容量上限、寸法の自動補正や解像度適合判定を定めない。

## テンプレートとページ規則

テンプレートは `review`, `column`, `interview`, `feature` に限定する。テンプレートはページ内の固定領域とブロック種別ごとの配置を選ぶもので、ユーザーが要素を自由配置するものではない。見本の具体的な装飾、段組数、画像比率、書体は各テンプレートのレイアウト設計時に決める。

- セクション開始時に新しいページを割り当てる。文書先頭はページ1ではなく `pageSettings.startPage` から番号を付ける。
- レビューの紙面はセクション単位で選択する。`reviewLayout.pattern` は `grid`（見出しを先頭セルに配置）、`feature`（先頭セルを大見出しとして配置）。`rows` は2〜4、`columns` は1〜2、合計は8枠以下。
- 初ページは先頭セルを見出しに使い、残りのセルをレビューにする。後続ページは全セルをレビューにする。見出し枠とレビュー枠は共通グリッドの枠線位置を使う。
- 空き枠は末尾でも枠位置を詰めず、枠線は印刷しない。先頭見出し枠とレビュー枠は同じ行列グリッドに置き、セルの罫線をページ間で揃える。
- 記事はブロック順にページ領域へ流す。ブロック全体が空き領域に収まらない場合は次ページへ送る。`qa` は一体で次ページへ送る。ページ先頭に送られたブロックが1ページ分の本文領域より大きい場合は縮小・切捨てせず、はみ出し警告を出す。
- 明示改ページはブロックの任意プロパティ `breakBefore: true` で表し、そのブロックを次ページ先頭から開始する。連続する明示改ページは空白ページを作らず、空ページが必要な場合は後続マイルストーンで独立した仕様を追加する。
- 記事の各ページには記事タイトルとページ番号を表示する。継続ページでは継続中であることが分かる表示を付ける。ノンブルは文書全体で連番とし、空きページを作らない限りセクション順と一致する。

ページ流し込みの高さ測定はブラウザー描画後の実寸で行う。測定誤差を理由に内容を黙って欠落させず、実装ではブロック超過を警告する。

### M3で確定するテンプレート配置と測定ルール

- `review`: M2の固定グリッドを使う。
- `column`: 一段組み。見出し・本文を順に流し、引用は字下げ枠、画像は本文幅内の図版として置く。
- `interview`: 一段組み。`qa` は質問と回答を一体のQ&Aカードにする。他のブロックは順序を保って間に配置する。
- `feature`: 一段組み。見出しを大きく見せ、引用と画像に特集用の強調枠を付ける。
- 記事ページは共通の固定タイトル帯とノンブルを持ち、2ページ目以降に「続き」を示す。テンプレートによって本文領域の高さは変えない。
- ページ送り単位は一つのブロック。画像と直後の `caption` は一つのまとまりとして測り、別ページに分けない。`qa` も質問と回答を分けない。
- 描画後の実寸をページ本文領域と比較し、入らないブロックは次ページへ送る。`breakBefore` は現在ページが空でなければ次ページから始める指示として扱う。
- 一つのまとまりが本文領域より高い場合は単独ページに置き、自然な高さのまま全文を表示してオーバーフロー警告を出す。縮小や切捨てはしない。警告が解消されるまで印刷操作を止める。
- 記事画像はPNG/JPEG/WebPを1ファイル8MiB以下で読み込み、データURLとしてJSONに含める。外部URL画像は読み込まない。

## 旧バージョンの移行

現行試作の `{ formatVersion: 1, settings, reviews }` は読み込み時にv6へ移行する。`settings.bookTitle` と `settings.volume` は `document.title` / `document.volume`、`settings.startPage` は `pageSettings.startPage` に移す。`sectionTitle` はレビューセクションの `title`、`season` は `header.kicker`、`intro` は `header.intro` に移す。`itemsPerPage` は `reviewLayout.rows` に移し、`columns: 1`, `pattern: "grid"` を補う。A5縦、一般余白、`designTemplateId: "literary-editorial"` などv1に存在しない設定は初期値を補う。

`reviews` は配列順のままレビューセクション `items` に移し、各項目の全フィールド（QR画像データURLを含む）を保持する。文字列タグは既存形式に合わせて分割・前後空白除去し、配列タグは配列順を保つ。未知の difficulty は `★☆☆` に正規化する。レビュー配列が配列でない場合、必須の設定オブジェクトが欠落している場合、またはJSON構文エラーの場合は読み込みエラーにし、元データを置き換えない。空のレビュー配列は有効とする。既存試作と同じく文字列項目へ正規化し、認識しない項目フィールドは移行対象にしない。

v2 JSONは文書とセクションを保持して読み込む。v3 JSONの `document.stylePreset` は次のように内蔵デザインへ移す: `editorial` → `literary-editorial`、`monochrome` → `field-notes`、`festival` → `festival-poster`。未設定・未知の値は `literary-editorial` に戻す。どちらも移行後に保存するまでは元ファイルを変更しない。

v4/v5 JSONではカスタム定義を検証し、選択中IDが内蔵・カスタムのどちらにも存在しない場合は `literary-editorial` に戻す。旧レビューセクションの `itemsPerPage` は `reviewLayout.rows` に移し、`columns: 1`, `pattern: "grid"` を補う。未対応の `reviewLayout.pattern` は `grid` に読み替え、行数・列数は保持する。v5までのカスタムデザインは既定書体ロールを補ってschemaVersion 2へ移行する。保存時は `formatVersion: 6` を出力する。v1〜v6以外の未知バージョンは推測して読み込まず、対応バージョンを示すエラーにする。

## M1以降で確定すること

プロファイルは同人誌印刷各社の公開仕様から代表値をまとめた一般的な初期値である。実際の注文内容に合わせて各値を調整する。商品固有のテンプレート・塗り足し・余白・ファイル形式は注文前に印刷所の最新案内を確認する。PDF/X、CMYK変換、完全な入稿保証は対象外。
