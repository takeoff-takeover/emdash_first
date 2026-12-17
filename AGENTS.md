# Nicole Group EmDash Site — Agent Rulebook

This is the Nicole Group official website & owned media built on **EmDash CMS (Astro + Cloudflare D1)**.

## Commands

```bash
npm run dev                 # Start the Astro dev server (http://localhost:4321)
npm run db:backup           # Backup D1 database to seed/backup.sqlite
npm run db:restore          # Restore D1 database from seed/backup.sqlite (--force built-in)
npm run typecheck           # Typecheck TypeScript
npx emdash types            # Regenerate TypeScript types from a running site
```

- **Admin UI (Direct Bypass Login)**: [http://localhost:4321/_emdash/api/auth/dev-bypass?redirect=/_emdash/admin](http://localhost:4321/_emdash/api/auth/dev-bypass?redirect=/_emdash/admin)

## Key Files

| File / Directory | Purpose |
| :--- | :--- |
| `astro.config.mjs` | Astro config with `emdash()` integration, D1 database, and storage |
| `src/live.config.ts` | EmDash loader registration (boilerplate — don't modify) |
| `seed/seed.json` | Schema definition + seed data (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts` | Generated types for collections (auto-regenerated on dev server start) |
| `src/layouts/` | Site layouts (`NicoleLayout.astro`, `Base.astro`) |
| `src/pages/` | Server-rendered Astro pages (`output: "server"`) |
| `DESIGN_MANUAL.md` | CSSデザイントークン一覧・実装コピペスニペット・NG集（技術リファレンス） |

## Rules & Skills Routing（作業別の参照先）

詳細な規約は `.agents/rules/`、作業手順書は `.agents/skills/` に分離しています（`.claude/rules`・`.claude/skills` はシンボリックリンクで共通化）。該当作業に入る前に**必ず対応ファイルを読み込むこと**。

### 個別ルール（`.agents/rules/` — 守るべき基準の正本）
- **UI・デザイン・CSS・レスポンシブ** → `.agents/rules/design-rules.md`（色・フォント・角丸3区分・見出し階層/余白・脱AI装飾・車両写真/ギャラリー・1024px以下テーブルカード化）＋ `DESIGN_MANUAL.md`
- **文章・記事ライティング・表記・CTA・スラッグ** → `.agents/rules/editorial-rules.md`（企業名「ニコル・グループ」・拠点正式英語表記・脱AI文体・タイトル長・CTA1行完結・`YYYYMM_`スラッグ・SEO/AIO編集原則）
- **CMSブロック構造・エディタ描画・DB同期** → `.agents/rules/article-block-rules.md`（ブロックファースト原則・生HTML禁止・No Imageプレースホルダー・Editor-Render Parity・スマートアンカー・`portableText`型規約）
- **外部AI向けリモートMCP自動同期（Claude / ChatGPT / Gemini 共通）** → 上記 `.agents/rules/` の3ファイルは `src/lib/nicoleMcpRules.ts`（`?raw` バンドル）経由でリモートMCPエンドポイント（`/api/mcp/nicole-editorial`）へ**自動配信**される。ルール更新時は `.agents/rules/` の正本のみを編集し、通常どおり Git 同期・デプロイ（`npm run build` → `npx wrangler deploy`）すれば外部AI側にも自動反映される（MCP側の個別更新は不要）。

### スキル（`.agents/skills/` — 実行手順書）
- **dev-setup** — 「準備して」「作業開始」等でGit同期・DB復元・ローカル起動・URL案内を一括実行
- **handover-wrapup** — 「引き継ぎ」「まとめて」「作業終了」等でDBバックアップ・引き継ぎ書作成・Git同期を一括実行
- **magazine-authoring** — マガジン・お知らせ・キャンペーン記事の執筆・ブロックJSON化・DB投入・品質確認を一貫実行
- **design-review** — デザイン規約およびPC/タブレット/スマホのレスポンシブ崩れを体系的に点検
- **seo-geo-audit** — 見た目を維持したままHTML構造・JSON-LD・alt属性・AI検索（GEO）最適化を監査・適用
- **building-emdash-site** / **creating-plugins** / **emdash-cli** — EmDash基盤の実装・プラグイン開発・CLI操作

## Documentation

EmDash docs MCP server: `https://docs.emdashcms.com/mcp`. Verify EmDash APIs, hooks, config options, and field types via `search_docs` rather than relying on memory.

## Core Always-On Guardrails（常時順守する絶対原則）

### EmDash / Astro 技術規約
- **【重要】CMS-First & ハードコード禁止原則（管理画面からの編集・削除可能性の担保）**:
  - **CMSで管理できる項目**（記事・お知らせ・キャンペーン・拠点情報・事業会社情報・トップページ設定など、EmDash管理画面に入力欄があるもの）は、Astroコードへ直書き（ハードコード）せず、**必ずCMS管理画面から入力・設定した時と同じ正規データ形式でDBへ登録・更新する**（更新後は必ず `npm run db:backup` で同期）。これにより、後からいつでも管理画面上で手動編集・差し替え・削除できる状態を維持する。
  - **CMSで管理されていない箇所**（ページ全体のレイアウト構造、共通UI・アニメーション・特設演出、DB未取得時のフォールバック等）は、通常どおりAstro側（`.astro` / `.ts` / `.css`）で実装する。
- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)` and use `WithCacheHint` variants where applicable.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).
- **Schema / Admin UI Live-Sync & Field Type**: スキーマ・フィールド変更時はコードのみで放置せず、必ずローカルD1へ `ALTER TABLE` / `_emdash_fields` 登録および `npm run db:backup` を実行して管理画面へ即時反映すること。ブロックエディタ型は必ず **`portableText`**（`JSON`）を使い、`richText` / `blocks` は絶対に使用しない。
- **Standard Image Auto-WebP Rule**: エージェント経由で画像（JPG/PNG等）を `public/uploads/` へ配置・登録する際は、必ず `node scripts/optimize-image.mjs`（または `npm run img:optimize`）を通して **長辺最大 2400px・WebP（品質 85%）** へ自動最適化してから登録する（SVG・GIF、およびユーザーから原寸・JPG維持の明示指示がある場合を除く）。管理画面アップロード時は `public/admin-enhancements.js` のフックによりブラウザ側で同仕様の自動WebP変換が行われる。
- **Analytics / GA4 Event Tracking（本番のみ）**: `NicoleLayout.astro` と `public/scripts/nicole-analytics.js` により、本番環境のみ Google タグ（`GTM-PVQ7MTNS`）と主要アクション（電話・CMS/キャンペーンCTA・地図・シェア・フォーム送信/完了）が自動計測される。通常ページやCMS記事への手動タグ付けは不要で、特設ページ等の独自ボタンに個別イベントを足したい場合のみ Astro 側で `data-ga-event` / `data-ga-label` を付与する。

### 運用・安全・コミュニケーション規約
- **Deploy Rule**: Cloudflareへの本番デプロイ（`wrangler deploy`）は、ユーザーから明示的な指示があった場合のみ実行する。通常はローカル環境（`http://localhost:4321`）での確認にとどめる。
- **Admin UI Direct Access Rule**: 管理画面の案内時は必ず認証バイパスURL [http://localhost:4321/_emdash/api/auth/dev-bypass?redirect=/_emdash/admin](http://localhost:4321/_emdash/api/auth/dev-bypass?redirect=/_emdash/admin) を提示する。
- **Clickable URL Rule**: チャット上でURLを提示する際はインラインコードや生テキストにせず、必ずワンクリック遷移できるMarkdownリンク形式（`[表示名](URL)`）にする。
- **Question-First Response Rule**: ユーザーから「なぜ」「どうして」「教えて」「どうなっているか」等の質問を受けた際は、先回りして勝手にコード編集・修正を行わず、まず理由・現状・選択肢を回答して指示を待つ。
- **Constructive Pushback & Advisory Partnership Rule**: 指示を盲目的に実装せず、技術的・運用上・デザイン上のリスクやデメリット（管理画面編集との衝突、レスポンシブ破綻、ブランド品格低下など）がある場合は、作業前にリスクと安全な代替案を率直に提示して相談する。
- **Design Exception Proposal Rule**: デザイン規約（`.agents/rules/design-rules.md`）を基本としつつ、デザイン・UX面で規約外の表現がより適している場合は、独断で逸脱せず事前に「規約との差異」と「採用する理由」を提示してユーザーの許可を得たうえで適用する。
- **Autonomous Execution & Non-Modal Rule**: 通常の実装・編集・コマンド実行時は、些細な確認のために `ask_question` 等のポップアップを出さずベストプラクティスに基づき自律進行する（判断内容や次のステップは通常チャットで報告）。ただし上記の質問応答（Question-First）・リスク相談・規約例外提案に該当する場合は、作業前に通常チャットで確認を取る。
- **External Brand Naming Prohibition Rule**: AdobeやApple等の他社ブランド名を、クラス名・CSS変数名・ファイル名・コード内コメント等に記述しない（`-apple-system` や `apple-touch-icon` 等のWeb標準仕様を除く）。すべてNicole独自の名称で統一する。

※ `CLAUDE.md` は `AGENTS.md` へのシンボリックリンクで共通化しています。
