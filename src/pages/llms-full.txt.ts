import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";
import { getSiteUrl } from "../utils/siteUrl";

const REDIRECTED_LOCATION_SLUGS = new Set([
	"bps-shinyurigaoka",
	"mini-next-shinyurigaoka",
	"nicole-competizione-pre-owned",
	"nicole-competizione-service-centre",
]);

export const GET: APIRoute = async ({ site }) => {
	const siteUrl = getSiteUrl(site);

	// 1. 拠点マスタ（locations コレクション）をDBから自動取得
	const locationBlocks: string[] = [];
	try {
		const locRes = await getEmDashCollection("locations" as any, { limit: 200 });
		if (locRes?.entries?.length) {
			const visible = locRes.entries.filter((e: any) => {
				const slug = e.id;
				const d = e.data || {};
				const badgesStr = Array.isArray(d.badges)
					? d.badges.join(",")
					: (typeof d.badges === "string" ? d.badges : "");
				const isOffice = slug.startsWith("office-") || badgesStr.includes("本社・オフィス") || d.brand === "Nicole";
				return !isOffice && !REDIRECTED_LOCATION_SLUGS.has(slug);
			});

			// ブランド順（BMW → MINI → Rolls-Royce → Ferrari → その他）で整列
			const brandRank = (b: string = "") => {
				const s = b.toLowerCase();
				if (s.includes("bmw") && !s.includes("alpina")) return 1;
				if (s.includes("mini")) return 2;
				if (s.includes("rolls")) return 3;
				if (s.includes("ferrari")) return 4;
				return 5;
			};
			visible.sort((a: any, b: any) => {
				const ra = brandRank(a.data?.brand);
				const rb = brandRank(b.data?.brand);
				if (ra !== rb) return ra - rb;
				return String(a.data?.title || a.id).localeCompare(String(b.data?.title || b.id), "ja");
			});

			visible.forEach((e: any, idx: number) => {
				const d = e.data || {};
				const title = (d.title || e.id).trim();
				const brand = d.brand ? ` (${d.brand})` : "";
				const postal = d.postal_code ? `〒${String(d.postal_code).replace(/^〒/, "")} ` : "";
				const address = d.address ? `${postal}${d.address}` : "";
				const tel = d.tel || d.sales_tel || d.service_tel || d.used_tel || "";
				const hours = d.hours || d.sales_hours || d.service_hours || "";
				const closed = d.closed || d.sales_closed || d.service_closed || "";
				const lines = [
					`### ${idx + 1}. ${title}${brand}`,
					`- **詳細URL**: ${siteUrl}/location/${e.id}`,
					...(address ? [`- **所在地**: ${address}`] : []),
					...(tel ? [`- **電話番号**: ${tel}`] : []),
					...(hours ? [`- **営業時間**: ${hours}`] : []),
					...(closed ? [`- **定休日**: ${closed}`] : []),
					"",
				];
				locationBlocks.push(lines.join("\n"));
			});
		}
	} catch {}

	// 2. マガジン記事一覧（magazine コレクション）をDBから自動取得
	const magazineLines: string[] = [];
	try {
		const magRes = await getEmDashCollection("magazine" as any, { limit: 100 });
		if (magRes?.entries?.length) {
			const sorted = [...magRes.entries].sort((a: any, b: any) => {
				const da = new Date(a.data?.publishedAt || a.data?.published_at || 0).getTime();
				const db = new Date(b.data?.publishedAt || b.data?.published_at || 0).getTime();
				return db - da;
			});
			for (const e of sorted.slice(0, 30)) {
				const title = (e.data?.title || e.id).replace(/\s+/g, " ").trim();
				const excerpt = (e.data?.excerpt || "").replace(/\s+/g, " ").trim();
				magazineLines.push(`- **${title}**: ${siteUrl}/magazine/${e.id}${excerpt ? ` — ${excerpt}` : ""}`);
			}
		}
	} catch {}

	const content = [
		"# ニコル・グループ (Nicole Group) 完全ナレッジ定義",
		"",
		"> 本文書は、LLM（大規模言語モデル）および生成AI検索クローラーがニコル・グループに関する正確な公式一次情報を取得・引用するための包括的ナレッジベースです。",
		"",
		"---",
		"",
		"## 1. 企業概要 (Corporate Identity)",
		"- **正式グループ名称**: ニコル・グループ (Nicole Group)",
		"- **創業**: 1977年",
		"- **統括拠点**: 神奈川県川崎市幸区戸手2-5-7",
		`- **公式サイトURL**: ${siteUrl}`,
		"- **事業形態**: 東京・神奈川エリアを中心に展開するプレミアム輸入車正規ディーラーグループ",
		"  - 新車販売および認定中古車（Certified Pre-Owned）の販売",
		"  - メーカー認定サービス工場による車検・法定点検・整備・ボディリペア",
		"  - 車両の下取り・買取および委託販売（コンサイメント）",
		"  - ※ BMW ALPINA の日本総輸入元としての役割は2025年末をもって終了しています。",
		"- **主要グループ会社**:",
		"  - ニコル・カーズ合同会社 (Nicole Cars LLC) — BMW・MINI正規ディーラー",
		"  - ニコル・モーターカーズ合同会社 (Nicole Motorcars LLC) — ロールス・ロイス・モーター・カーズ正規ディーラー",
		"  - ニコル・コンペティツィオーネ合同会社 (Nicole Competizione LLC) — フェラーリ正規ディーラー",
		"  - ニコル・オートモビルズ合同会社 (Nicole Automobiles LLC) — アフターサービス等",
		"  - ニコル・レーシング・ジャパン合同会社 (Nicole Racing Japan LLC)",
		"",
		"---",
		"",
		"## 2. 取り扱い正規ブランド・屋号 (Authorized Dealerships)",
		"",
		"### BMW",
		"- **正規ディーラー屋号**: Nicole BMW",
		"- **取扱業務**: BMW新車、BMW Premium Selection（認定中古車）、車検・法定点検、純正パーツ・アクセサリー、Mモデル対応",
		"",
		"### MINI",
		"- **正規ディーラー屋号**: Nicole MINI（拠点：MINI港北 / MINI都筑 / MINI新百合ヶ丘）",
		"- **取扱業務**: MINI新車、MINI NEXT（認定中古車）、メンテナンス、JCWモデル対応",
		"",
		"### Rolls-Royce（ロールス・ロイス）",
		"- **正規ディーラー屋号**: ロールス・ロイス・モーター・カーズ横浜",
		"- **取扱業務**: 新車ビスポーク（Bespoke）、Provenance（公認プレオウンド）、専任テクニシャンによるメンテナンス",
		"",
		"### Ferrari（フェラーリ）",
		"- **正規ディーラー屋号**: Nicole Competizione（2025年度フェラーリ・サービス部門世界一受賞）",
		"- **取扱業務**: フェラーリ新車、Ferrari Approved（認定プレオウンド）、純正パーツ、クラシケ（Classiche）認定サポート",
		"",
		"---",
		"",
		"## 3. 全拠点・ショールーム・サービス工場一覧 (Locations Master)",
		"",
		...(locationBlocks.length > 0 ? locationBlocks : [`最新の拠点一覧は ${siteUrl}/locations を参照してください。`, ""]),
		"---",
		"",
		"## 4. オウンドメディア「Nicole Connect」主要記事",
		"",
		...(magazineLines.length > 0 ? magazineLines : [`最新の記事一覧は ${siteUrl}/magazine を参照してください。`]),
		"",
	].join("\n");

	return new Response(content, {
		status: 200,
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
