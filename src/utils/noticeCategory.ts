// お知らせ（posts）の区分表示。トップページ・一覧・記事詳細で共通利用する

/** 標準の区分（一覧ページの絞り込みボタンの並び順） */
export const NOTICE_CATEGORIES = ["重要なお知らせ", "営業日案内", "お知らせ"];

/**
 * 管理画面で選んだ「お知らせ区分」を優先し、未選択のときだけスラッグとタイトルから判定する。
 * 複数選ばれている場合は「重要なお知らせ」を優先し、それ以外は先頭の1つを使う。
 */
export function getNoticeCategory(slug: string, title: string, terms?: Record<string, any[]> | null): string {
	const selected = terms?.notice_type ?? [];
	if (selected.length > 0) {
		const term = selected.find((t) => t.slug === "important") ?? selected[0];
		if (term.label) return term.label;
	}

	const combined = `${slug} ${title}`.toLowerCase();
	if (/重要|注意|法改正|閉鎖|停止/.test(combined)) return "重要なお知らせ";
	if (/定休日|営業時間|営業日|休業|夏季休業|年末年始|gw|ゴールデンウィーク/.test(combined)) return "営業日案内";
	return "お知らせ";
}
