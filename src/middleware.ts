import { defineMiddleware } from "astro:middleware";

/**
 * 旧日本語スラッグから新英数字スラッグへの恒久301リダイレクトマップ
 */
const LEGACY_MAGAZINE_REDIRECTS: Readonly<Record<string, string>> = {
	"/magazine/2026最新新型bmw-7シリーズ徹底解説比較と失敗しない選び方":
		"/magazine/202610_bmw-7-series-comparison-guide",
	"/magazine/i7740徹底比較新型7シリーズ後悔しない選び方":
		"/magazine/202610_bmw-i7-740-comparison",
	"/magazine/世界初の助手席画面も新型bmw-7シリーズ先進装備の衝撃":
		"/magazine/202610_bmw-7-series-advanced-features",
};

export const onRequest = defineMiddleware(async (context, next) => {
	// 旧日本語スラッグURLへのアクセスを新スラッグへ301リダイレクト
	try {
		const rawPath = context.url.pathname;
		const decodedPath = decodeURIComponent(rawPath).replace(/\/+$/, "");
		const targetPath = LEGACY_MAGAZINE_REDIRECTS[decodedPath];
		if (targetPath) {
			const destination = `${targetPath}${context.url.search}`;
			return context.redirect(destination, 301);
		}
	} catch {
		// 不正なパーセントエンコーディングは通常ルーティングへフォールバック
	}

	const response = await next();
	// 本番公開フラグ（PUBLIC_ALLOW_INDEXING === 'true'）が未設定の場合は検索除外ヘッダーを付与
	const allowIndexing = import.meta.env.PUBLIC_ALLOW_INDEXING === "true";
	if (!allowIndexing) {
		response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
	}
	return response;
});
