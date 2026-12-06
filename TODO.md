# プロジェクト・やることリスト（TODO LIST）

最終更新: 2026年12月2日

---

## 📌 完了済みマイルストーン

- [x] **デザインシステム刷新・漆黒モノトーン統一**
  - ベース背景 `#000000`・交互帯 `#08090b`・角丸役割分担（アクション `9999px` / メタ `0` / カード `4px`）・赤グロー影撤廃
  - `DESIGN_MANUAL.md` および `tokens.css` / `theme.css` 最新同期完了
- [x] **全主要ページのモダンAstro化 ＆ リダイレクト整備**
  - `/corporate`・`/philosophy`・`/esg_sdgs`・`/customer-policy`・`/privacystatement`・`/contact`・5大事業会社ページ（`/corporate/nicole-*`）
  - `/bmw`, `/mini` は各公式ディーラーサイトへの恒久301リダイレクトへ移行済み
- [x] **サイト全体 デザイン・UI・レスポンシブ総点検（P0〜P3）完了**
  - CMS編集ボタンの開発環境限定化、キャンペーン4ブランドの正規写真・窓口番号動的化、見出し階層・SPレイアウト整備
- [x] **全マガジン記事（88公開本）の品質・構造・注釈一斉整備**
  - コード/Markdown露出解消、未登録ブロック正規化、連続CTA解消、全記事末尾の単一 `notes` ブロック配備＆記事種別整合性確立
- [x] **中長期リファクタリング ＆ 公開前スラッグ整備（全4項目）完了**
  - 日本語スラッグ3記事の英数字スラッグ化（`202610_bmw-*`）＋ `src/middleware.ts` 恒久301リダイレクト整備
  - 共通ページヒーロー（`PageHero.astro`）＆パンくず（`Breadcrumbs.astro`）のコンポーネント化と主要ページ適用
  - 5大事業会社ページ（計4,340行）の共通テンプレート統合（`CorporateSubsidiaryTemplate.astro` ＋ `corporateSubsidiaries.ts`）
  - `public/css/nicole-core.css` の旧WordPress / Elementor未使用CSS削減（348KB → 78KB、77.6%削減）

---

## 📋 今後の対応バックログ（優先度順）

### 1. 本番公開前チェック（必須）
- [ ] **デフォルトOGP画像（`public/images/og-default.png`）の差し替え**（1200×630px の本番用ビジュアルへ）
- [ ] **Cloudflare本番環境変数の最終確認**
  - `PUBLIC_ALLOW_INDEXING=true`（検索エンジン公開時）
  - `FORMRUN_ENDPOINT_*`（全6ブランド分のお問い合わせ送信先）
- [ ] **ESG記事16本の仮画像（`/images/placeholder-replace.jpg`）の実写真差し替え**
- [ ] **川崎本社オフィス・横浜本社オフィスの詳細ページ作成**（完成後に `src/pages/locations.astro` の詳細ボタン有効化 ＆ `src/pages/sitemap.xml.ts` のオフィス除外解除）

### 2. 開発環境（会社のWindows）
- [ ] `.claude/skills` と `.claude/rules` のシンボリックリンク動作確認
