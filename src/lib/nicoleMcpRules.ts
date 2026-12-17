// src/lib/nicoleMcpRules.ts
// .agents/rules/ の正本規約をビルド時に自動バンドルし、
// リモートMCP経由で Claude / ChatGPT / Gemini すべてのAIへ最新ルールを提供する共通モジュール。

import editorialRulesRaw from "../../.agents/rules/editorial-rules.md?raw";
import articleBlockRulesRaw from "../../.agents/rules/article-block-rules.md?raw";
import designRulesRaw from "../../.agents/rules/design-rules.md?raw";

export type EditorialCollection = "magazine" | "campaigns" | "posts";

const CUSTOM_BLOCK_MAP: Record<string, string> = {
	column_cards: "editorial-tools:column_cards",
	"editorial-tools:column_cards": "editorial-tools:column_cards",
	split_media: "editorial-tools:split_media",
	"editorial-tools:split_media": "editorial-tools:split_media",
	table: "editorial-tools:table",
	"editorial-tools:table": "editorial-tools:table",
	faq: "editorial-tools:faq",
	"editorial-tools:faq": "editorial-tools:faq",
	cta: "editorial-tools:cta",
	"editorial-tools:cta": "editorial-tools:cta",
	notes: "editorial-tools:notes",
	"editorial-tools:notes": "editorial-tools:notes",
	slider: "editorial-tools:slider",
	"editorial-tools:slider": "editorial-tools:slider",
	bg_band_start: "editorial-tools:bg_band_start",
	"editorial-tools:bg_band_start": "editorial-tools:bg_band_start",
	bg_band_end: "editorial-tools:bg_band_end",
	"editorial-tools:bg_band_end": "editorial-tools:bg_band_end",
};

const VALID_CAMPAIGN_CATEGORIES = ["新車", "認定中古車", "サービス", "イベント"];

function makeKey(prefix = "blk"): string {
	return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getCurrentYearMonth(): string {
	const now = new Date();
	return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function normalizeSlug(rawSlug: unknown, fallback = "article"): string {
	const ym = getCurrentYearMonth();
	const cleaned = String(rawSlug || "")
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9_-]+/g, "-")
		.replace(/-+/g, "-")
		.replace(/^[-_]+|[-_]+$/g, "");

	if (!cleaned) {
		return `${ym}_${fallback}-${Math.random().toString(36).slice(2, 6)}`;
	}
	if (/^\d{6}_[a-z0-9-]+$/.test(cleaned)) {
		return cleaned;
	}
	const withoutDate = cleaned.replace(/^\d{6,8}[_-]?/, "");
	return `${ym}_${withoutDate || fallback}`;
}

export function normalizePortableTextForEmDash(rawBlocks: unknown): any[] {
	if (!Array.isArray(rawBlocks)) return [];

	const out: any[] = [];
	for (const item of rawBlocks) {
		if (!item || typeof item !== "object") continue;
		const b = item as Record<string, any>;
		const rawType = String(b._type || "block").trim();
		const mappedType = CUSTOM_BLOCK_MAP[rawType] || rawType;
		const key = typeof b._key === "string" && b._key.trim() ? b._key.trim() : makeKey("b");

		if (mappedType === "block") {
			const style = ["h2", "h3", "h4", "normal", "note", "blockquote"].includes(b.style)
				? b.style
				: "normal";
			const rawChildren = Array.isArray(b.children) ? b.children : [];
			const children =
				rawChildren.length > 0
					? rawChildren.map((c: any) => ({
							_type: "span",
							_key: typeof c?._key === "string" && c._key.trim() ? c._key : makeKey("sp"),
							text: String(c?.text ?? ""),
							marks: Array.isArray(c?.marks) ? c.marks : [],
						}))
					: [{ _type: "span", _key: makeKey("sp"), text: String(b.text ?? ""), marks: [] }];

			const blockObj: Record<string, any> = {
				_type: "block",
				_key: key,
				style,
				children,
				markDefs: Array.isArray(b.markDefs) ? b.markDefs : [],
			};
			if (b.listItem === "bullet" || b.listItem === "number") {
				blockObj.listItem = b.listItem;
				blockObj.level = typeof b.level === "number" ? b.level : 1;
			}
			out.push(blockObj);
			continue;
		}

		if (mappedType === "image") {
			const src = String(b.src || b.url || "").trim() || "/images/no-image.svg";
			out.push({
				_type: "image",
				_key: key,
				src,
				alt: String(b.alt || ""),
				caption: String(b.caption || ""),
				alignment: ["left", "center", "right", "wide", "full"].includes(b.alignment) ? b.alignment : "wide",
			});
			continue;
		}

		if (mappedType === "editorial-tools:column_cards") {
			const items = Array.isArray(b.items)
				? b.items.map((it: any) => ({
						_key: typeof it?._key === "string" && it._key.trim() ? it._key : makeKey("ci"),
						image: typeof it?.image === "string" ? it.image : "",
						title: String(it?.title ?? ""),
						text: String(it?.text ?? ""),
						button_label: String(it?.button_label ?? ""),
						button_url: String(it?.button_url ?? ""),
					}))
				: [];
			if (items.length === 0) continue;
			const hasImg = items.some((it: any) => it.image && it.image.trim() !== "");
			const cardStyle = b.card_style === "step" ? "step" : b.card_style === "flat" && hasImg ? "flat" : "box";
			out.push({
				_type: "editorial-tools:column_cards",
				_key: key,
				columns: ["auto", "2", "3", "4"].includes(String(b.columns)) ? String(b.columns) : "auto",
				card_style: cardStyle,
				items,
			});
			continue;
		}

		if (mappedType === "editorial-tools:split_media") {
			const items = Array.isArray(b.items)
				? b.items.map((it: any) => ({
						_key: typeof it?._key === "string" && it._key.trim() ? it._key : makeKey("sm"),
						image: typeof it?.image === "string" && it.image.trim() ? it.image.trim() : "/images/no-image.svg",
						title: String(it?.title ?? ""),
						text: String(it?.text ?? ""),
						button_label: String(it?.button_label ?? ""),
						button_url: String(it?.button_url ?? ""),
					}))
				: [];
			if (items.length === 0) continue;
			out.push({
				_type: "editorial-tools:split_media",
				_key: key,
				image_position: ["zigzag", "left", "right"].includes(b.image_position) ? b.image_position : "zigzag",
				media_ratio: ["50-50", "60-40", "65-35", "40-60"].includes(b.media_ratio) ? b.media_ratio : "50-50",
				media_fit: b.media_fit === "cover" ? "cover" : "contain",
				items,
			});
			continue;
		}

		if (mappedType === "editorial-tools:table") {
			const rawCsv = String(b.raw_csv ?? "").trim();
			if (!rawCsv) continue;
			out.push({
				_type: "editorial-tools:table",
				_key: key,
				title: String(b.title ?? ""),
				raw_csv: rawCsv,
				caption: String(b.caption ?? ""),
			});
			continue;
		}

		if (mappedType === "editorial-tools:faq") {
			const items = Array.isArray(b.items)
				? b.items
						.map((it: any) => ({
							_key: typeof it?._key === "string" && it._key.trim() ? it._key : makeKey("fq"),
							question: String(it?.question ?? "").trim(),
							answer: String(it?.answer ?? "").trim(),
						}))
						.filter((it: any) => it.question && it.answer)
				: [];
			if (items.length === 0) continue;
			out.push({
				_type: "editorial-tools:faq",
				_key: key,
				style: b.style === "simple" ? "simple" : "qa",
				items,
			});
			continue;
		}

		if (mappedType === "editorial-tools:cta") {
			out.push({
				_type: "editorial-tools:cta",
				_key: key,
				label: String(b.label || "お問い合わせ").slice(0, 24),
				action_type: b.action_type === "quick_modal" ? "quick_modal" : "link",
				url: String(b.url || "/contact"),
				modal_title: String(b.modal_title ?? ""),
				modal_description: String(b.modal_description ?? ""),
				lead_text: String(b.lead_text ?? ""),
				subtitle: String(b.subtitle ?? ""),
				align: ["center", "left", "full"].includes(b.align) ? b.align : "center",
				style: ["primary", "secondary", "border-red"].includes(b.style) ? b.style : "primary",
				has_arrow: b.has_arrow === "false" ? "false" : "true",
				target_blank: ["auto", "self", "blank"].includes(b.target_blank) ? b.target_blank : "auto",
			});
			continue;
		}

		if (mappedType === "editorial-tools:notes") {
			const content = String(b.content ?? "").trim();
			if (!content) continue;
			out.push({
				_type: "editorial-tools:notes",
				_key: key,
				content,
			});
			continue;
		}

		if (mappedType === "editorial-tools:slider") {
			const items = Array.isArray(b.items)
				? b.items.map((it: any) => ({
						_key: typeof it?._key === "string" && it._key.trim() ? it._key : makeKey("sl"),
						image: typeof it?.image === "string" && it.image.trim() ? it.image.trim() : "/images/no-image.svg",
						caption: String(it?.caption ?? ""),
					}))
				: [];
			if (items.length === 0) continue;
			out.push({
				_type: "editorial-tools:slider",
				_key: key,
				gallery_style: b.gallery_style === "grid" ? "grid" : "filmstrip",
				items,
			});
			continue;
		}

		if (mappedType === "editorial-tools:bg_band_start") {
			out.push({
				_type: "editorial-tools:bg_band_start",
				_key: key,
				color: String(b.color || "#141418"),
				end_color: String(b.end_color || b.color || "#141418"),
				gradient_type: ["vertical", "diagonal", "spotlight", "solid"].includes(b.gradient_type)
					? b.gradient_type
					: "vertical",
				text_color: ["auto", "light", "dark"].includes(b.text_color) ? b.text_color : "auto",
			});
			continue;
		}

		if (mappedType === "editorial-tools:bg_band_end") {
			out.push({
				_type: "editorial-tools:bg_band_end",
				_key: key,
				marker: "end",
			});
			continue;
		}
	}

	return out;
}

export function normalizeCampaignCategory(raw: unknown): string {
	const s = String(raw || "").trim();
	return VALID_CAMPAIGN_CATEGORIES.includes(s) ? s : "イベント";
}

export function buildEditorialRulesBundle(collection: EditorialCollection): string {
	const ym = getCurrentYearMonth();
	const todayIso = new Date().toISOString().slice(0, 10);

	return `# ニコル・グループ公式Webサイト（EmDash CMS）AI執筆ガイドライン
現在日付: ${todayIso} / 推奨スラッグ年月プレフィックス: ${ym}_
対象コレクション: ${collection}

## 執筆・下書き保存の標準フロー（必須）

### STEP 1：ヒアリング開始時の導入（共通）
- ユーザーの最初の指示や添付資料だけで前提情報が不足している場合は、いきなり書き始めず、まず次の一言を添えてから質問に入ること：
  「事前にお預かりできる情報が多いほど、記事の精度や構成の完成度が高まります。分かる範囲だけで構いませんので、以下の項目をお聞かせください（未定・空欄の項目はおまかせで補完します）。」
- **ヒアリング時の厳守事項**:
  - ブランド・記事タイプ・対象拠点・テーマなど「ユーザーが事実として選ぶ項目」に対して、**「（おすすめ）」「推奨」「(Recommended)」などの優劣・推奨ラベルを一切付けないこと**（全ブランド・全選択肢を対等に並べる）。
  - 選択式ポップアップUIを何度も出さず、**通常のチャット文面（箇条書き）で1回にまとめて質問すること**。
- すでに最初のメッセージや添付資料（PPT／PDF／画像）に書かれている項目は重複して聞き返さないこと。
- ユーザーが「おまかせ」「質問なしで一気に作って」と指示した場合は、聞き返さずそのまま作成へ進むこと。

### STEP 2：記事タイプ別のヒアリング項目
- **キャンペーン記事（\`campaigns\`）**:
  - まず未添付の場合に素材を回収する：
    - 企画書・PPTラフ・チラシ案などはありますか？（PDFやスクショ添付で内容を読み取り、不足分だけ伺います）
    - キービジュアル（メイン写真）やサブカットの写真はありますか？（手元素材／公式画像／仮枠のまま）
  - 資料がない場合、または資料から読み取れなかった項目のみ確認する：
    1. 主役（ブランド・フィーチャーするモデルまたはサービス内容）
    2. 開催期間（**日付＋時間も必須**。時間は \`10:00am - 6:00pm\` 形式、曜日の括弧は全角 \`（）\`、月を跨がない場合は終了時の月を省略、2〜3日間は中黒「・」でつなぎ、4日以上で「〜」を使う。例：\`2027年1月2日（土）・3日（日）・4日（月・祝） 10:00am - 6:00pm\` / \`2027年1月1日（金・祝）〜20日（水） 10:00am - 6:00pm\`）＆ 対象拠点
    3. **記念品・特典・目玉企画**（**来場記念品・試乗記念品・成約記念品などの有無・内容・条件を必ず確認**、限定展示など）
    4. 一番伝えたいこと ＆ 申込方法（事前予約／当日来場OK／問い合わせ等）
    5. タイトル案（**タイトルのみ**記載。日付・期間は \`period_text\` へ分離しタイトルには含めない）
    6. 条件・注意点（任意：要予約、先着順、対象外モデルなど）
  - **キャンペーン記事の保存・構成ルール（厳守）**:
    - \`title\` にはタイトル名のみを入れ、開催期間・日付を含めない（ページ上でタイトル直下に改行して \`期間：XXXX\` と自動表示される）。
    - \`period_text\` および開催概要には **日付と時間の両方** を必ず入れ、時間は **\`10:00am - 6:00pm\` 形式**（ページ側で日付の80%サイズ表示）、**本文・抜粋・FAQ内の具体的な日付も含めて曜日の括弧は必ず全角 \`（）\`**、**月を跨がない場合は終了時の月を省略**、**2〜3日間は中黒（・）でつなぎ、4日以上で「〜」** を使う。
    - CTAは本文中の \`editorial-tools:cta\` ブロックへ一本化し、同目的のCTAを2個以上重複配置しない（テンプレート側のカード形式CTAは廃止済み）。
    - 開催概要はカードではなく、2列（\`項目\\t内容\`）の \`editorial-tools:table\` で記述する（フロント側で横罫線の定義リスト形式で自動描画される）。
- **マガジン記事（\`magazine\`）**:
  1. テーマ・主役の車種
  2. 一番伝えたいこと・切り口（一言でOK）
  3. 読後のゴール（試乗・商談 ／ 認定中古車相談 ／ 車検・整備入庫 ／ 読み物）
  4. 現場ならではの一次情報・小ネタ（任意：よくある質問、展示車仕様、現場視点など）
  5. キービジュアル・サブカット写真の有無（手元素材／公式画像／仮枠 NO IMAGE）
  6. レイアウト希望（任意：指定なければ標準2カラム \`2col\`、特設特集なら1カラム \`1col\`）
- **ニュース・お知らせ（\`posts\`）**:
  1. 対象ブランド・拠点
  2. 確定している要点・日時（実施日・休業日・営業時間・変更内容など）
  3. 読者のアクション（ご案内のみ ／ 予約・問い合わせが必要か）
  4. 写真の有無（任意）

### STEP 3：一次情報確認・PPTラフ再現・下書き保存
1. メーカー公式サイトやプレスサイト等の一次情報をWeb検索し、最新の正確なスペック・仕様を確認すること（推測禁止）。
2. 関連拠点（\`related_location\`）や拠点表記が必要な場合は、必ず \`list_locations\` ツールで最新拠点マスタを確認し、該当する拠点スラッグを設定すること。
3. **PPTラフ・PDF・スライド画像が添付された場合**: ラフの構成・配置を読み取り、ニコル・グループのデザイン規約と EmDash 正規ブロック（3列枠→\`column_cards\`、写真＋横解説→\`split_media\`、強調色帯→\`bg_band_start\`〜\`bg_band_end\`、日程/比較→\`table\`、Q&A→\`faq\`、ボタン→\`cta\`）へ翻訳し、文言は編集規約に沿って品格ある文章へ清書すること。
4. 写真URLがある場合は \`import_image_from_url\` で取り込み、写真がない場合は仮枠（\`/images/no-image.svg\`）を配置してレイアウトを完成させること。
5. ブランド（\`brand\`：単一ブランドは1件、2〜3ブランド対象は各スラッグの配列、4ブランド以上・全ブランド対象は \`all-brands\`）・マガジンカテゴリ（\`magazine_category\`: \`cars\` / \`buyers-guide\` / \`people\` / \`esg\` / \`announcement\`）・関連拠点（\`related_location\`）・レイアウト（\`layout\`: デフォルト \`2col\`、特設指定時は \`1col\`）を自動判定し、\`save_article_draft\` で必ず **下書き（draft）** として保存すること。

### STEP 4：下書き保存後の完了報告＆公開前チェック案内（必須）
下書き保存が完了したら、毎回必ず以下の5点をセットでユーザーへ伝えること：
1. **管理画面の編集URL**（\`editUrl\`）
2. **自動設定したメタ情報**（ブランド・カテゴリ・関連拠点・レイアウト・スラッグ）
3. **要確認ポイントの明示**（仮置きした日程・価格・スペック・特典条件など「ここは必ず確認してください」リスト）
4. **未設定画像の案内**（\`NO IMAGE\` プレースホルダーになっている箇所の一覧と、管理画面からの写真差し替えのお願い）
5. **編集と公開前チェックの喚起**（気になる文章・表現は管理画面で直接修正またはチャットで調整依頼できること、**必ず全文・事実関係・画像をご確認のうえ公開してください**という注意喚起）

### STEP 5：下書きの修正指示を受けたとき（新規重複作成の禁止・厳守）
- 一度下書きを保存したあとでユーザーから修正・加筆・レイアウト変更の指示を受けた場合は、**絶対に新しい下書きをもう1件作ってはならない**。
- 必ず **前回の \`save_article_draft\` が返した \`id\` を \`draft_id\` 引数に指定して \`save_article_draft\` を呼び出し、同じ下書きを上書き更新** すること（同じ \`slug\` のまま更新され、重複記事は作られない）。
- 別チャットから既存の下書きを修正したい場合は、まず \`list_recent_drafts\` で対象の下書きIDを特定し、\`get_article_draft\` で現在の内容を取得したうえで \`draft_id\` 付きで \`save_article_draft\` を呼ぶこと。
- ※すでに公開済み（\`published\`）になった記事は安全のためMCPから直接上書きできない。管理画面から編集するよう案内すること。

## 代表的な内部リンク先
- 拠点一覧（各店舗の正確なスラッグは \`list_locations\` で取得）: \`/locations\`
- 総合お問い合わせ: \`/contact\`

## EmDash 正規 Portable Text ブロック仕様（\`save_article_draft\` の \`content\` 配列）
- 標準見出し・段落: \`{ "_type": "block", "style": "h2"|"h3"|"normal"|"note"|"blockquote", "children": [{ "_type": "span", "text": "本文", "marks": [] }], "markDefs": [] }\`
- 内部リンク付き段落: \`markDefs: [{ "_key": "lnk1", "_type": "link", "href": "/location/...", "blank": false }]\`、該当 span の \`marks: ["lnk1"]\`
- 単体画像: \`{ "_type": "image", "src": "/_emdash/api/media/file/...", "alt": "説明", "caption": "左揃えキャプション", "alignment": "wide" }\`
- カラムカード（2〜4枚）: \`{ "_type": "editorial-tools:column_cards", "columns": "auto", "card_style": "box", "items": [{ "image": "", "title": "見出し", "text": "本文" }] }\`
- 左右分割（写真＋解説）: \`{ "_type": "editorial-tools:split_media", "image_position": "zigzag", "media_ratio": "50-50", "media_fit": "contain", "items": [{ "image": "/_emdash/api/media/file/...", "title": "見出し", "text": "本文" }] }\`
- 背景色帯（開始〜終了）: \`{ "_type": "editorial-tools:bg_band_start", "color": "#141418", "end_color": "#141418", "gradient_type": "solid", "text_color": "auto" }\` 〜 \`{ "_type": "editorial-tools:bg_band_end", "marker": "end" }\`
- 比較・スペック表: \`{ "_type": "editorial-tools:table", "title": "表タイトル", "raw_csv": "列1\\t列2\\n値1\\t値2", "caption": "※注記" }\`
- FAQ: \`{ "_type": "editorial-tools:faq", "style": "qa", "items": [{ "question": "質問", "answer": "回答" }] }\`
- CTAボタン: \`{ "_type": "editorial-tools:cta", "label": "10〜15文字", "action_type": "link", "url": "/contact", "lead_text": "24文字以内1行", "align": "center", "style": "primary", "has_arrow": "true" }\`
- 末尾注釈（単一集約）: \`{ "_type": "editorial-tools:notes", "content": "※注釈1\\n※注釈2" }\`

## タクソノミー＆レイアウト値
- ブランド（\`brand\`）: \`bmw\` | \`mini\` | \`rolls-royce\` | \`ferrari\` | \`alpina\` | \`all-brands\` | \`nicole\`
- マガジンカテゴリ（\`magazine_category\`）: \`cars\`（モデル紹介・技術解説） | \`buyers-guide\`（購入ガイド・中古車選び・比較・車検/整備） | \`people\`（スタッフ・インタビュー） | \`esg\`（ESG・地域活動） | \`announcement\`（お知らせ）
- マガジンレイアウト（\`layout\`）: \`2col\`（標準・2カラム・関連記事サイドバーあり） | \`1col\`（1カラム・特設特集用）

================================================================================
【正本1: Editorial & Writing Rules】
================================================================================
${editorialRulesRaw}

================================================================================
【正本2: Block-First Article Authoring Rules】
================================================================================
${articleBlockRulesRaw}

================================================================================
【正本3: Design & Visual Rules（写真・カード・ギャラリー抜粋参照）】
================================================================================
${designRulesRaw}`;
}
