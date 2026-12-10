import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";
import { getSiteUrl } from "../utils/siteUrl";

export const GET: APIRoute = async ({ site }) => {
	const siteUrl = getSiteUrl(site);

	// 最新のマガジン記事を自動取得
	let magazineLines: string[] = [];
	try {
		const res = await getEmDashCollection("magazine" as any, { limit: 30 });
		if (res?.entries?.length) {
			const sorted = [...res.entries].sort((a: any, b: any) => {
				const da = new Date(a.data?.publishedAt || a.data?.published_at || 0).getTime();
				const db = new Date(b.data?.publishedAt || b.data?.published_at || 0).getTime();
				return db - da;
			});
			magazineLines = sorted.slice(0, 15).map((e: any) => {
				const title = (e.data?.title || e.id).replace(/\s+/g, " ").trim();
				return `  - ${title}: ${siteUrl}/magazine/${e.id}`;
			});
		}
	} catch {}

	// 最新のキャンペーンを自動取得
	let campaignLines: string[] = [];
	try {
		const res = await getEmDashCollection("campaigns" as any, { limit: 15 });
		if (res?.entries?.length) {
			campaignLines = res.entries.slice(0, 10).map((e: any) => {
				const title = (e.data?.title || e.id).replace(/\s+/g, " ").trim();
				return `  - ${title}: ${siteUrl}/campaigns/${e.id}`;
			});
		}
	} catch {}

	const lines = [
		"# ニコル・グループ (Nicole Group)",
		"",
		"> 東京・神奈川エリアを中心に、BMW、MINI、ロールス・ロイス、フェラーリの正規ディーラーおよび認定サービス工場を展開するプレミアムカー・ディーラーグループ。",
		"",
		"## 概要 (Overview)",
		"ニコル・グループ（Nicole Group）は、1977年創業の正規ディーラーグループです。新車販売、認定中古車（Certified Pre-Owned）、メーカー認定サービス工場による車検・点検・整備・レストレーション、および車両の下取り・買取・委託販売を行っています。",
		"※ BMW ALPINA の日本総輸入元としての役割は2025年末をもって終了しています。",
		"",
		"## 取り扱いブランド・正規ディーラー屋号 (Authorized Dealerships)",
		"- **BMW**: BMW正規ディーラー Nicole BMW（各ショールーム / Nicole BMW Service Centre）",
		"- **MINI**: MINI正規ディーラー Nicole MINI（MINI港北 / MINI都筑 / MINI新百合ヶ丘）",
		"- **Rolls-Royce**: ロールス・ロイス・モーター・カーズ正規ディーラー ロールス・ロイス・モーター・カーズ横浜",
		"- **Ferrari**: フェラーリ正規ディーラー Nicole Competizione（2025年度フェラーリ・サービス部門世界一受賞）",
		"",
		"## 公式主要ページ (Main Sections)",
		`- ホーム: ${siteUrl}/`,
		`- 拠点・サービス工場一覧 (Locations): ${siteUrl}/locations`,
		`- オウンドメディア Nicole Connect (Magazine): ${siteUrl}/magazine`,
		...(magazineLines.length > 0 ? magazineLines : []),
		`- キャンペーン・フェア (Campaigns): ${siteUrl}/campaigns`,
		...(campaignLines.length > 0 ? campaignLines : []),
		`- お知らせ (News): ${siteUrl}/news`,
		`- 50周年特設ページ: ${siteUrl}/50th`,
		`- 企業情報 (Corporate): ${siteUrl}/corporate`,
		`- お問い合わせ・試乗/査定予約 (Contact): ${siteUrl}/contact`,
		"",
		"## 完全版ナレッジファイル (Full LLM Knowledge Base)",
		`- 全拠点・ショールーム・サービス工場の詳細情報: ${siteUrl}/llms-full.txt`,
		`- サイトマップ: ${siteUrl}/sitemap.xml`,
		"",
	];

	return new Response(lines.join("\n"), {
		status: 200,
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
