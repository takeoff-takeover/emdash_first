// お知らせ（posts）専用の分類「お知らせ区分（notice_type）」を追加し、
// マガジン用の「カテゴリー（category）」をお知らせの編集画面から外すSQLを出力する（再実行可）
// 使い方: node scripts/setup-notice-type-taxonomy.mjs [--assign-existing] > notice-type.sql
//   --assign-existing: 掲載中で区分が未設定のお知らせに、自動判定と同じ区分を設定する
const terms = [
	{ slug: "important", label: "重要なお知らせ" },
	{ slug: "hours", label: "営業日案内" },
	{ slug: "notice", label: "お知らせ" },
];

const sql = [
	`INSERT OR IGNORE INTO _emdash_taxonomy_defs (id, name, label, label_singular, hierarchical, collections, locale, translation_group) VALUES ('taxdef_notice_type', 'notice_type', 'お知らせ区分', 'お知らせ区分', 0, '["posts"]', 'ja', 'taxdef_notice_type');`,
	`INSERT OR IGNORE INTO _emdash_taxonomy_def_groups (id, name, hierarchical, collections) VALUES ('taxdef_notice_type', 'notice_type', 0, '["posts"]');`,
	...terms.map(
		(t, i) =>
			`INSERT OR IGNORE INTO taxonomies (id, name, slug, label, locale, translation_group, sort_order) VALUES ('term_notice_${t.slug}', 'notice_type', '${t.slug}', '${t.label}', 'ja', 'term_notice_${t.slug}', ${i + 1});`,
	),
	// 定義は2つのテーブルにあり、管理画面は _emdash_taxonomy_def_groups を優先するため両方を更新する
	`UPDATE _emdash_taxonomy_defs SET collections = '["magazine"]' WHERE name = 'category';`,
	`UPDATE _emdash_taxonomy_def_groups SET collections = '["magazine"]' WHERE name = 'category';`,
];

if (process.argv.includes("--assign-existing")) {
	// 判定語と優先順は src/utils/noticeCategory.ts の自動判定と揃える
	const has = (words) => words.map((w) => `(p.slug || ' ' || p.title) LIKE '%${w}%'`).join(" OR ");
	sql.push(`INSERT OR IGNORE INTO content_taxonomies (collection, entry_id, taxonomy_id, locale)
SELECT 'posts', COALESCE(p.translation_group, p.id), CASE
	WHEN ${has(["重要", "注意", "法改正", "閉鎖", "停止"])} THEN 'term_notice_important'
	WHEN ${has(["定休日", "営業時間", "営業日", "休業", "年末年始", "gw", "ゴールデンウィーク"])} THEN 'term_notice_hours'
	ELSE 'term_notice_notice' END, 'ja'
FROM ec_posts p
WHERE p.status = 'published' AND p.deleted_at IS NULL AND NOT EXISTS (
	SELECT 1 FROM content_taxonomies c JOIN taxonomies t ON t.id = c.taxonomy_id
	WHERE c.collection = 'posts' AND c.entry_id = COALESCE(p.translation_group, p.id) AND t.name = 'notice_type');`);
}

console.log(sql.join("\n"));
