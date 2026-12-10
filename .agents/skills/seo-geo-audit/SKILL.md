---
name: seo-geo-audit
description: >-
  AstroおよびEmDashサイトにおけるSEOおよび生成AI検索最適化（GEO / LLMO）の監査と適用を行うスキル。
  ユーザーから「SEOチェックして」「SEO対策」「検索最適化して」「AI検索対策」「GEO対策」などの指示があった時に使用する。
---

# SEO & Generative Engine Optimization (GEO / LLMO) Audit

本スキルは、既存のビジュアル・デザイン・CSSレイアウトに一切悪影響を与えずに（**見た目変更厳禁・Visual Regression Zero**）、HTMLの構造化、セマンティクス、テクニカルSEO、メタデータ、AI検索（GEO / AIO）向けの最適化を実施するためのガイドラインおよび点検手順です。

---

## 基本方針（鉄則）
* **Visual Regression Zero（見た目変更ゼロ）**:
  * スタイリング用のクラス名や Flexbox / Grid のレイアウト構造は維持します。
  * 見た目のサイズ調整を見出しタグの階層（h1, h2など）で行ってはいけません。見出しレベルは構造に合わせ、スタイルはCSSクラスで制御します。
* **記事・コンテンツ面の正本連携**:
  * マガジン記事やコピーのSEO / AIO編集原則（即答性・データ構造化・FAQ連動・一次情報E-E-A-T）は `.agents/rules/editorial-rules.md`（セクション7）を正本として準拠します。

---

## 監査 & 実装チェックリスト

### 1. セマンティックHTMLの厳格化
- [ ] **ランドマークタグの適切な配置**:
  - 意味のあるセクションに `<header>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<nav>`, `<footer>` を割り当てているか。
- [ ] **見出し階層（Heading Hierarchy）の整合性**:
  - 1ページにつき `h1` は原則1つのみ存在するか。
  - `h1` → `h2` → `h3` と階層を飛ばさずに順序通りマークアップされているか（装飾目的の見出しタグ使用を排除）。

### 2. メタデータ・クロール制御・サイト全体テクニカルSEO
- [ ] **`title` / `meta description` の最適化と重複排除**:
  - 全ページで固有の `title`（目安30〜35文字、最重要キーワードを前方配置）と `description`（目安90〜120文字）が設定され、デフォルト値（`HOME - ニコル・グループ` 等）の使い回しや重複がないか。
- [ ] **`canonical` とURL正規化（重複コンテンツ防止）**:
  - 全ページに正規URL（末尾スラッシュ有無・ドメイン統一）の `<link rel="canonical">` が正しく出力されているか。
  - 旧URLや別経路（例：`/pages/*` と `/corporate/*`、`/posts/*` と `/news/*`、`/location/` と `/locations`）が重複インデックスされないよう、301リダイレクトまたは `canonical` 統合が行われているか。
- [ ] **OGP / SNSシェア設定**:
  - `og:title`, `og:description`, `og:url`, `og:type`, `og:image`, `twitter:card` が正しく出力され、デフォルトOG画像（`/images/og-default.png` 等）が実在するか。
- [ ] **`robots.txt`・`noindex`・本番公開スイッチ**:
  - 開発/管理/確認用ページ（`/_emdash/`, `/admin`, `/design-system`, `/gallery-preview`, `/search`, `/contact-thanks`, `/404` 等）が確実に `noindex` または `Disallow` されているか。
  - 本番環境で `PUBLIC_ALLOW_INDEXING=true` および本番 `SITE_URL` が正しく適用される設計になっているか。
- [ ] **`sitemap.xml` の網羅性**:
  - すべての公開主要ページ（トップ・ブランド紹介・特設ページ・拠点・記事・お知らせ・キャンペーン）が漏れなく含まれ、`noindex` ページやリダイレクト元URLが除外されているか。
- [ ] **Core Web Vitals / パフォーマンス基本**:
  - ファーストビュー画像（LCP）に `fetchpriority="high"` を付与し、それ以降の画像には `loading="lazy"` と明示的な `width` / `height`（または `aspect-ratio`）でCLSを防いでいるか。

### 3. AIクローラー（LLM / GEO / AIO）向け最適化
- [ ] **曖昧リンクの排除と内部リンク設計**:
  - 「こちら」「詳細」「クリック」などの単一語リンクを排除し、遷移先の内容が明確なアンカーテキストにするか、`aria-label` で文脈を補完しているか。
  - 記事（`Nicole Connect`）↔ 拠点ページ（`/location/*`）↔ ブランド/キャンペーンページ間で、文脈に沿った相互内部リンクが張られているか。
- [ ] **構造化テーブル & リストの活用**:
  - スペック、比較表、価格表、定義データが単なる `div` の羅列になっていないか。
  - AIが直接引用（RAG）しやすいよう、`<table>`, `<dl><dt><dd>`, `<ul>/<ol>` を使用して構造化されているか。
- [ ] **`llms.txt` / `llms-full.txt` の鮮度と表記整合**:
  - `/llms.txt` および `/llms-full.txt` の社名・正規ディーラー屋号・事業形態・主要URL一覧が `.agents/rules/editorial-rules.md`（セクション2）および最新の公開ページ構成と一致しているか。

### 4. 構造化データ（JSON-LD）と画像 `alt` の標準実装
- [ ] **JSON-LD（Schema.org）の網羅的出力**:
  - 共通: `AutoDealer`（Organization、`sameAs` 含む）、`WebSite`（`SearchAction`）
  - 記事・お知らせ: `Article`、`FAQPage`（FAQブロック存在時）、`BreadcrumbList`
  - 拠点ページ: `AutoDealer` / `AutoRepair` / `LocalBusiness`（NAP・営業時間・座標）、`BreadcrumbList`
  - キャンペーン・特設ページ: `Event` / `Offer` / `WebPage`、`BreadcrumbList`
- [ ] **画像（`<img>`）の `alt` 属性**:
  - すべての意味ある画像に、ファイル名ではなく「何が写っているか・車種/グレード/シーン」を説明する具体的な日本語 `alt` を記述しているか。
  - 純粋な装飾目的のアイコンや背景装飾画像には明示的に `alt=""` を指定しているか。

---

## 監査・修正の手順

1. **対象範囲の特定**:
   - 指定ページ（`src/pages/`、`src/components/`）またはサイト全体（`src/layouts/NicoleLayout.astro`、`src/pages/sitemap.xml.ts`、`src/pages/robots.txt.ts`、`public/llms.txt` 等）を読み込みます。
2. **上記チェックリストに沿った診断**:
   - HTML構造、見出し階層、メタデータ、重複URL、JSON-LD、`sitemap.xml` / `llms.txt`、画像 `alt` を検査します。
3. **安全な修正の適用**:
   - CSSクラスやデザインを一切崩さないように注意しながら、タグ置換・属性追記・JSON-LD・サイトマップ等の修正を行います。
4. **検証と報告**:
   - ビジュアル崩れがないことと型チェック（`npm run typecheck`）を確認し、最適化した項目をユーザーにレポートします。
