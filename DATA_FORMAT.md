# 編集データ形式

この文書はエディタ、ページ表示、PDF出力が共有する現行JSON契約を説明します。初版はローカルHTML/CSS/JavaScriptで扱う本文・レビュー編集ツールです。自由配置DTP、表紙制作、PDF/X、CMYK変換は対象外です。

## 形式と互換性

編集データのルートは `formatVersion: 6` を持ち、`document`、`sections`、`customDesignTemplates` を含みます。エディタはこの形式だけを読み込みます。旧形式の読み込み・自動移行や、将来の形式との後方互換性は保証しません。形式変更が必要になった場合、旧データを読み込めなくなる可能性があります。

デザイン定義は `schemaVersion: 2`、PDF受け渡しパッケージは `packageVersion: 1` を使います。各形式のスキーマは `schemas/` にあります。

## 文書

- `document`: `title`、`volume`、`language`、`designTemplateId`、`pageSettings` を持ちます。
- `pageSettings`: `trimSize`（`widthMm`, `heightMm`）、`bleedMm`、`marginsMm`（`inside`, `outside`, `top`, `bottom`）、`binding`、`colorMode`、`startPage`、`printProfileId`、`minSafeMarginMm`、`colorResolutionDpi`、`monochromeResolutionDpi` を持ちます。
- `marginsMm.inside` は綴じ側の余白です。綴じ方向とページ順に従って左右に適用します。
- `colorMode: "monochrome"` はプレビューと対応するPDF出力で色をグレースケール化します。`unspecified` は出力前にカラー方式の確認が必要な状態です。
- `customDesignTemplates` は利用者が作成・読み込みしたデザイン定義の配列です。空配列も有効です。
- `sections` の配列順が文書順です。各要素は文書内で一意な `id`、`type`、`title` を持ちます。

見開きは `startPage` から文書順に2ページずつ組みます。左綴じは左から右、右綴じは右から左へ並べます。印刷用ページも同じ文書順です。

### ページ設定の範囲

初期値はA5縦 148×210 mm、塗り足し3 mm、内外余白各12 mm、上下余白各10 mm、左綴じ、カラー方式未指定、開始ページ1です。用紙幅・高さは50〜500 mm、塗り足しは0〜20 mm、余白は0〜100 mm、安全域は0〜50 mm、解像度目安は72〜1200 dpiです。

PDFのページ寸法は仕上がり寸法に塗り足しを上下左右分加えます。本文と画像は裁ち落とし領域へ拡張しません。印刷所プロファイルは公開案内を参考にした調整可能な目安で、商品ごとの入稿条件を保証しません。注文する商品の最新仕様を確認してください。

## デザインテンプレート

デザイン定義は `{ schemaVersion: 2, type: "doujin-page-design", id, name, description, layout, components, colors, typography }` です。任意のHTML/CSS/JavaScriptは受け付けず、アプリ内の部品と選択肢を指定します。

- `id`: 3〜64文字の英数字・ハイフン。内蔵IDとの重複や同一文書内の重複は不可。
- `name`: 1〜48文字。`description`: 最大180文字。
- `layout.header`: `rule`、`centered`、`banner`。`layout.articleColumns`: `1` または `2`。
- `components.reviewCard`: `rail`、`plain`、`poster`。
- `components.heading`: `rule`、`index`、`banner`。
- `components.quote`: `rail`、`pull`、`boxed`。
- `components.image`: `frame`、`captioned`、`rounded`。
- `components.qa`: `card`、`minimal`、`tagged`。
- `components.footer`: `line`、`quiet`、`accent`。
- `colors`: `ink`, `muted`, `line`, `paper`, `canvas`, `accent`, `accentSoft`, `warm`, `danger`。値は `#RRGGBB`。
- `typography`: `body`, `title`, `heading1`, `heading2`, `label`, `caption`, `folio` の各ロールに書体IDとウェイトを指定します。

内蔵デザインを複製してカスタム定義を編集できます。2段組は列ごとにブロックを測定し、各ページで左列から右列へ流します。見開きと印刷用表示は同じページ記録を使います。

## セクションと記事ブロック

`type` は `review` または `article` です。

- レビュー: `{ id, type: "review", title, template: "review", reviewLayout, header, items }`。`reviewLayout` は `pattern`（`grid` または `feature`）、`rows`（2〜4）、`columns`（1〜2）を持ちます。レビュー項目は `title`, `artist`, `circle`, `event`, `album`, `difficulty`, `tags`, `comment`, `url`, `qrImage` を使います。
- 記事: `{ id, type: "article", title, template, blocks }`。`template` は `column`、`interview`、`feature` のいずれかです。
- `heading`: `level`（1または2）と `text`。
- `paragraph`: `text`。
- `quote`: `text` と任意の `attribution`。
- `image`: 埋め込み `src` データURLと `alt`。
- `caption`: `text`。直前の画像に付け、画像と一体で配置します。
- `qa`: `question` と `answer`。一体で配置し、分割しません。

すべてのブロックは一意な文書内 `id` と `type` を持ちます。画像はPNG/JPEG/WebPをデータURLで埋め込み、外部URL参照はしません。記事画像は1ファイル8 MiB以下、レビューQR画像は2 MiB以下です。

## ページ配置

- 各セクションは新しいページから開始します。ノンブルは `startPage` から付けます。
- レビューの初ページは先頭セルを見出しに使い、残りにレビューを配置します。後続ページは全枠をレビューに使います。空き枠の位置は詰めません。
- 記事はブロック順に本文領域へ流します。ブロックが残り領域に収まらなければ次ページへ送ります。
- `breakBefore: true` は、そのブロックを次ページから開始する指定です。
- 画像と直後のキャプション、Q&Aは一体で扱います。
- 1ブロックが本文領域より大きい場合は縮小・切り捨てせず、オーバーフロー警告を表示します。
- 記事ページには固定のタイトル帯とノンブルを表示し、継続ページには継続中であることを示します。

## PDF受け渡しパッケージ

`.tqpub.json` はPDF生成器へ渡すスナップショットです。編集データとは別の形式で、パッケージルートに `packageType: "doujinshi-book-publication"`、`packageVersion: 1`、`sourceFormatVersion: 6`、`document`、解決済み `design`、`renderContract`、`fontManifest` を含みます。JSON Schemaと例は `schemas/tqpub-package-v1.schema.json` と `examples/sample.tqpub.json` を参照してください。

パッケージは現行形式だけを受け付けます。未対応のパッケージ・レンダー契約・デザイン値・書体はエラーにします。本文や画像はパッケージ内に保持し、外部ファイルへ依存させません。

## 印刷上の制約

プロファイルは印刷所の公開案内を参照した参考値です。印刷所や商品ごとの条件を網羅せず、入稿保証にはなりません。現状はPDF/X、CMYK変換、完全な日本語禁則処理、全件PDFプリフライトに対応していません。
