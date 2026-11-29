# Doujinshi Book Typesetter

同人誌の本文と楽曲レビューを編集し、紙面を確認してPDFを作るローカルツールです。HTML/CSS/JavaScriptの編集アプリと、独立したPDF生成CLIで構成しています。編集データと画像はローカルで扱います。

## 必要なもの

- Node.js 20以降
- npm
- Windowsではダブルクリック起動用に `start-doujinshi-typesetter.cmd` を利用できます

## 起動

```powershell
npm ci
npm run dev
```

ブラウザーで <http://127.0.0.1:4173/editor/index.html> を開きます。Windowsでは依存関係をインストール後、`start-doujinshi-typesetter.cmd` から起動できます。画面の「サーバー停止」または起動コンソールで Ctrl+C を押すと終了します。

## 基本操作

1. 文書のページ設定を調整し、レビューまたは記事セクションを編集します。
2. デザイン・印刷設定を選び、中央の見開きプレビューを確認します。
3. JSONを保存して編集データを保管します。
4. `PDF生成器で検証`で対応状況を確認し、`PDFを生成`でPDFを保存します。

保存済み `.tqpub.json` をCLIで処理する場合:

```powershell
npm run pdf:validate -- .\examples\sample.tqpub.json
npm run pdf:render -- .\examples\sample.tqpub.json --output .\out\sample.pdf
```

## 機能と制約

- レビュー、コラム、インタビュー、特集の編集と、記事ブロック・画像の操作
- 見開きプレビュー、左綴じ／右綴じ、用紙・余白・塗り足し・カラー設定
- 現行JSON形式での保存・読み込み。旧形式からの移行は行いません
- レビューと1段／2段記事の独立PDF出力、継続ページ、PNG/JPEG画像、同梱日本語フォント
- WebPは編集データに読み込めますが、現行PDF生成CLIでは描画できません
- PDF/X、CMYK変換、完全な日本語禁則処理、全件PDFプリフライト、印刷所の入稿保証には対応していません
- 印刷所プロファイルは公開案内を参考にした目安です。注文する商品の最新仕様を確認してください

詳しくは [ロードマップ](ROADMAP.md)、[編集データ形式](DATA_FORMAT.md)、[PDF出力設計](PDF_EXPORT_DESIGN.md)、[エディタ手順](editor/README.md)、[PDF生成器の手順](pdf-generator/README.md)を参照してください。

## データ形式の方針

編集データは `formatVersion: 6`、デザイン定義は `schemaVersion: 2`、PDF受け渡しパッケージは `packageVersion: 1` の現行形式だけを読み込みます。旧形式との後方互換性や自動移行は重視せず、保証しません。将来の形式変更で既存ファイルが読めなくなる場合があります。必要な文書は、形式を変更する前に現行アプリから書き出して保管してください。

## 開発・確認

```powershell
npm ci
npm run test:e2e
```

テストにはPlaywrightのChromiumが必要です。必要に応じて `npm run install:browsers` を実行してください。

## ライセンス

この配布用スナップショットには、プロジェクト全体を対象とするライセンスはまだ設定されていません。公開・再配布前に、プロジェクトのライセンスを決めて `LICENSE` を追加してください。同梱フォントのライセンスは `pdf-generator/` 内の各ライセンスファイルを参照してください。
