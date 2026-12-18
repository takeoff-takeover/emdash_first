import { isESGArticle } from "../lib/magazinePolicy";

// 記事・お知らせ・画像の表示で共通に使う処理。ページごとに同じ関数を作らない。

/** 管理画面の画像フィールド（オブジェクト・JSON文字列・パス）を表示用URLに変換する。 */
export function resolveMediaUrl(img: unknown, fallback: string = ""): string {
	if (!img) return fallback;
	let target: any = img;
	if (typeof target === "string") {
		const trimmed = target.trim();
		if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
			try {
				target = JSON.parse(trimmed);
			} catch {
				return trimmed;
			}
		} else {
			return trimmed || fallback;
		}
	}
	if (typeof target === "object" && target !== null) {
		if (typeof target.src === "string" && target.src.trim()) {
			return target.src.trim();
		}
		const storageKey = target.meta?.storageKey || target.storageKey || target.id;
		if (storageKey) {
			return `/_emdash/api/media/file/${storageKey}`;
		}
	}
	return fallback;
}

/** 本文ブロックの画像指定をURLに変換する。 */
export function resolveBlockImage(val: any): string {
	if (!val) return "";
	if (typeof val === "object") return val.src || val.url || "";
	if (typeof val === "string" && val.trim().startsWith("{")) {
		try { return JSON.parse(val).src || ""; } catch { return ""; }
	}
	return String(val).trim();
}

/** お知らせの日付を「2026.12.19」形式にする。日付がなければ空文字を返す（仮の日付は出さない）。 */
export function formatNoticeDate(raw: any): string {
	if (!raw) return "";
	const d = new Date(raw);
	if (isNaN(d.getTime())) return "";
	return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

/** 分類が登録されていない記事を、スラッグと題名から推測して分類する。 */
function inferArticleCategory(p: any): string {
	const slug = (p.slug || p.id || "").toLowerCase();
	const title = (p.title || p.data?.title || "").toLowerCase();
	const topic = (p.topic || "").toLowerCase();

	// Campaign 判定
	if (slug.includes("campaign") || slug.includes("fair") || slug.includes("debut") || title.includes("フェア") || title.includes("キャンペーン")) {
		return "Campaign";
	}

	// Buyer's Guide 判定
	if (slug.includes("guide") || slug.includes("buyer") || title.includes("ガイド") || title.includes("選び方") || title.includes("購入") || topic === "guide") {
		return "Buyer's Guide";
	}

	// ESG 判定
	const esgKeywords = [
		"tamagawa", "cleanup", "japanesenight", "inspire_hub", "traffic-safety",
		"food-for-community", "sustainable", "emergency", "kids-mechanic", "haruhinofes",
		"norimonofes", "sdgs", "summerconference", "esg", "美化活動", "クリーンアップ", "交通安全", "防災", "寄付"
	];
	if (esgKeywords.some(kw => slug.includes(kw) || title.includes(kw)) || topic.includes("esg") || topic.includes("sdgs")) {
		return "ESG";
	}

	// People 判定
	const peopleKeywords = [
		"people", "interview", "staff", "mechanic", "craft", "職人", "社員", "インタビュー",
		"ストーリー", "story", "マイスター", "junior_high", "work-experience", "international-employee",
		"fire-department", "mochitsuki", "餅つき", "交流会", "感謝状", "職場体験", "alpina-heritage", "rolls-royce-bespoke"
	];
	if (peopleKeywords.some(kw => slug.includes(kw) || title.includes(kw)) || topic === "people") {
		return "People";
	}

	// デフォルトは Cars
	return "Cars";
}

/**
 * 記事の分類を決める。ESG活動 → 管理画面で登録した分類 → 推測 の順で優先する。
 * 新世代MINIデビューフェアだけは Cars で登録されているが、キャンペーンとして扱う。
 */
export function resolveArticleCategory(article: any, assignedCategories: string[] = []): string {
	const slug = (article.slug || article.id || "").toLowerCase();
	if (isESGArticle(article)) return "ESG";
	if (slug.includes("mini-new-generation-debut-fair")) return "Campaign";
	return assignedCategories[0] || inferArticleCategory(article);
}
