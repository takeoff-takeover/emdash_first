# プロジェクト・やることリスト（TODO LIST）

最終更新: 2026年12月19日

---

## 📌 完了済みマイルストーン

- [x] **デザインシステム刷新・漆黒モノトーン統一**
  - ベース背景 `#000000`・交互帯 `#08090b`・角丸役割分担（アクション `9999px` / メタ `0` / カード `4px`）・赤グロー影撤廃
  - `DESIGN_MANUAL.md` および `tokens.css` / `theme.css` 最新同期完了
- [x] **昼間モード・ナイトモードの全ページ対応**（2026-12-19・50周年特設ページは専用配色のため対象外）
  - 色は `--nicole-*`（`src/styles/connect-theme.css`）に統一、CTA3種類・影3段階・赤1系統へ整理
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

### 0. ニコルエディトリアル（Nicole Editorial リモートMCP）のバグ調査・検証
- [ ] **ニコルエディトリアル（`/api/mcp/nicole-editorial`）でのバグ調査**
  - コネクタ（Claude / ChatGPT / Gemini）からの新規作成・修正指示（`draft_id` および同一スラッグでの同一下書き上書き更新、`get_article_draft` 取得）の通し動作確認。
  - `magazine` / `campaigns` / `posts` 各コレクションでの保存後に、管理画面でエラーなく編集・保存・公開できるか全フィールド検証（`related_location`、`featured_image`、`period_start`/`period_end`、`brand`、`layout_type` 等）。
  - `brand` タクソノミーへ `ALL BRANDS`（`all-brands`）・`Nicole Group`（`nicole`）を追加するかの最終確認・適用。

### 1. 本番公開前チェック（必須）
- [ ] **デフォルトOGP画像（`public/images/og-default.png`）の差し替え**（1200×630px の本番用ビジュアルへ）
- [ ] **Cloudflare本番環境変数の最終確認**
  - `PUBLIC_ALLOW_INDEXING=true`（検索エンジン公開時）
  - `FORMRUN_ENDPOINT_*`（全6ブランド分のお問い合わせ送信先）
- [ ] **ESG記事16本の仮画像（`/images/placeholder-replace.jpg`）の実写真差し替え**
- [ ] **本番メディアライブラリ（R2）一括同期用の API トークン設定（`EMDASH_TOKEN`）**
  - 本番管理画面（`https://my-emdash-site.kaz130.workers.dev/_emdash/admin`）で API トークンを発行し、ローカルの `.env`（Git管理外）へ `EMDASH_TOKEN=...` を設定する。
  - 設定後に `npm run sync:media`（または `npm run sync`）を実行し、`public/uploads/` の拠点写真・マガジン記事画像を本番 R2 メディアライブラリへ一括登録する（`scripts/sync-to-remote.mjs` は Win / Mac 両対応済み）。
- [x] **川崎本社オフィス・横浜本社オフィスの詳細ページ作成**（完成後に `src/pages/locations.astro` の詳細ボタン有効化 ＆ `src/pages/sitemap.xml.ts` のオフィス除外解除）

### 1-2. Googleマップ・口コミ（Google Cloudを設定できる環境で着手）

**現状（2026-12-19）**: 開発環境で口コミの取得が利用回数の上限に達し（HTTP 429）、拠点ページに評価・口コミが出ていない。取得に失敗すると口コミ欄ごと消える。本番の状況は未確認。

- [ ] **Google Cloudの確認と設定（手作業）**
  - [ ] Places API (New) の使用量・請求額・上限（1分単位か1日単位か）を確認する。12月18〜19日の表示確認で多数の問い合わせが発生している。
  - [ ] 1日の上限回数と予算アラートを設定する。
  - [ ] 「Maps JavaScript API」を有効にし、地図用のキーを口コミ用とは別に作る。使えるサイトは本番ドメインと `localhost:4321` に限定する（このキーは公開ページから見えるため）。
  - [ ] キーは `.env` と本番の環境変数へ直接入れる（チャットやGitには載せない）。
- [ ] **拠点詳細：口コミ欄に近づいたときだけ読み込む**（`src/pages/location/[slug].astro`。実装はキー設定なしでも可能、表示確認は上限の解消後）
  - 拠点スラッグだけを受け取るサーバー側の窓口を作り、APIキーを画面に出さない。登録済みの拠点以外は受け付けない。
  - 取得できないときは欄を消さず、「Googleマップで口コミを見る」のリンクを出す。
  - ページ上部の評価（★と件数）は、口コミ欄へ移動するリンクに変える。検索エンジン向けの評価データ（`aggregateRating`）は外す。
  - 口コミ投稿者名の文字色（昼夜とも修正済み）を、実際の口コミで確認する。
- [ ] **拠点一覧：OpenStreetMapをGoogleマップへ変更**（`src/pages/locations.astro`）
  - ブランドロゴのピン、絞り込み、拠点の吹き出し、昼夜の配色を引き継ぐ。昼夜の切り替えには地図の作り直しが必要。
  - 評価は、ピンを押した拠点だけ取得して吹き出しに出し、一覧の行からは外す案。今は一覧を1回開くたびに16件問い合わせている（口コミ本文の取得は停止済み）。
- **守る規約と料金の目安（2026-12-19に公式ページで確認）**
  - 評価・口コミは短時間でもキャッシュ禁止（保存できるのはプレイスIDなど一部のみ）。Places APIの内容をGoogle以外の地図と一緒に表示することは原則禁止。[規約](https://cloud.google.com/maps-platform/terms)・[Placesのポリシー](https://developers.google.com/maps/documentation/places/web-service/policies)
  - 評価・件数は月1,000件まで無料、以降1,000件20ドル。口コミ本文を含むと月1,000件まで無料、以降25ドル。地図の表示は月10,000回まで無料、以降1,000回7ドル。[料金表](https://developers.google.com/maps/billing-and-pricing/pricing)

### 1-3. 閲覧数・ランキングの実数化

**現状（2026-12-19）**: ランキング表示のテスト用に、記録のない記事へ計算で作った「750〜1,199 views」を入れている（トップページ・マガジン一覧・ESGページ）。記事ページのおすすめ欄にも仮の数字がある（`src/pages/magazine/[slug].astro` の `s.viewsCount || (2400 - …)`）。

- [ ] サイト内の閲覧数をリアルタイムの実数で表示する（`article_views` テーブルと `/api/views`）。
- [ ] GA4と1日1回連携し、閲覧数とランキングを見直す。
- [ ] **公開前に、テスト用の仮の数字をすべて外す。** `article_views` に入っているテスト用の数値も実数に置き換える。

### 2. 50周年フォトコンテスト（自宅作業の再開点）

- [ ] **新規応募のテーマタイトル・Instagramユーザー名・投稿文の冒頭1〜2行を、受付台帳から写真カードへ自動反映する。**
  - [公開中の50周年ページ](https://my-emdash-site.kaz130.workers.dev/50th#stories)で、既存の背景・見出しを維持したまま実応募3件（004・005・006）を表示済み。テーマタイトルは仮で、ユーザー名と本文は公開投稿を照合して設定してある。
  - 作業先は共有フォルダの「03 SNSコンテスト／DM受付検証」。Metaの取得範囲を確認し、取得できない場合は応募者に掲載用の情報を入力してもらう方法を検討する。新しい応募1件で、掲載同意後の自動表示と二重登録防止を確認する。

### 3. 50周年記念クイズ

- [ ] **クイズの問題文・選択肢の文字数バランス確認とレイアウト相談**
  - 現状の推奨目安：問題文 **35〜65文字**（PCで2〜3行）、選択肢 **10〜18文字**（PC2列で1行）。
  - 80〜100文字以上の長文問題を入れる場合は、PCの写真横を上揃え（`align-items: start`）にする・文字サイズを抑えるなど、間延び防止のレイアウト調整を検討する（対象：`src/pages/50th/index.astro` / `src/pages/50th/quiz.astro`）。

---

## 📝 formrun 連携メモ（発行済みアクション・設定仕様）

### 0. 発行済み formrun アクション（2026-12-11 記録）

- **CONTACT用アクション**（`src/pages/contact.astro` へ反映・デプロイ済み）
  ```html
  <form class="formrun" action="https://form.run/api/v1/r/dri4tktprshcncepufuwiqu8" method="post">
  ```
- **モーダル用アクション**
  ```html
  <form class="formrun" action="https://form.run/api/v1/r/fbfbon72wrxi9npesbd0lued" method="post">
  ```
- **共通 `<head>` 設置スクリプト**
  ```html
  <script src="https://sdk.form.run/js/v2/formrun.js"></script>
  ```
  ※ Astro ページ（`.astro`）の `<head>` へ貼る際はバンドル防止のため `is:inline` を付与する（`<script is:inline src="https://sdk.form.run/js/v2/formrun.js"></script>`）。
- ※ 備考：Cloudflare Workers からのサーバー中継（`/api/contact`）は formrun 側で `403` ブロックされるため、ブラウザからの直接 POST（`<form class="formrun" ...>`＋`_formrun_gotcha`）方式を採用。

### 1. formrun 管理者への依頼文（そのままコピペ用）

```text
お疲れ様です。
新しいニコル・グループ公式サイトのお問い合わせフォームを formrun と連携させたく、以下のご対応をお願いできますでしょうか。

■ ご依頼内容
formrun にて「コード型フォーム」を新規作成いただき、発行されたエンドポイントURL（https://form.run/api/v1/r/xxxxxxxx のようなURL）をご共有ください。

■ 作成いただきたいフォーム（計6つ）と通知先メールアドレス
ブランドごとに担当窓口のメールアドレスへ通知を振り分けたいため、
以下の6ブランドそれぞれで「コード型フォーム」を作成し、各フォームの通知先メールアドレスを設定いただけますでしょうか。

1. Nicole Group（総合窓口） → 通知先：〇〇@nicole.co.jp
2. BMW → 通知先：〇〇@nicole.co.jp
3. MINI → 通知先：〇〇@nicole.co.jp
4. Rolls-Royce → 通知先：〇〇@nicole.co.jp
5. ALPINA → 通知先：〇〇@nicole.co.jp
6. Ferrari → 通知先：〇〇@nicole.co.jp

（※契約プランのフォーム作成上限等で6つ作れない場合は、同じ担当のブランドを1つにまとめる形でもサイト側は対応可能です）

■ 作成時の設定ポイント（2点）
1. フォーム形式は必ず「コード型」を選択してください（「クリエイター型」ではサイトからの直接送信ができません）。
2. reCAPTCHA 設定は「オフ」にしてください（新サイトのサーバー経由で転送する仕組みのため、オンだと送信がブロックされてしまいます。スパム対策はサイト側で実装済みです）。

■ サイト側から送信される項目（全11項目）
コード型フォームのため、URLをいただいた後にこちらから1回テスト送信を行えば formrun 側で自動認識される想定です。
- 受付番号
- お問い合わせ種別
- 対象ブランド
- ご検討モデル
- お名前
- フリガナ
- メールアドレス
- 電話番号
- ご希望の連絡方法
- お問い合わせ内容
- 遷移元URL

URLをご共有いただき次第、こちらで接続してテスト送信を行いますので、受信確認（および自動返信メールを使う場合はその動作確認）までご協力いただけますと幸いです。

よろしくお願いいたします。
```

### 2. サイト側（Cloudflare 環境変数）の設定仕様
- 実装ファイル：`src/pages/api/contact.ts`（D1非保存・ステートレス中継）
- 環境変数（未設定ブランドは自動で `FORMRUN_ENDPOINT_NICOLE` へフォールバック）：
  - `FORMRUN_ENDPOINT_NICOLE`（Nicole Group 総合窓口）
  - `FORMRUN_ENDPOINT_BMW`（BMW）
  - `FORMRUN_ENDPOINT_MINI`（MINI）
  - `FORMRUN_ENDPOINT_ROLLSROYCE`（Rolls-Royce）
  - `FORMRUN_ENDPOINT_ALPINA`（ALPINA）
  - `FORMRUN_ENDPOINT_FERRARI`（Ferrari）
