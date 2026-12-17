// src/pages/api/mcp/nicole-editorial.ts
// Claude / ChatGPT / Gemini すべてのリモートMCPクライアントから接続可能な
// ニコル・グループ記事執筆・公式画像取り込み・下書き保存専用 Streamable HTTP MCP サーバー。

import type { APIRoute } from "astro";
import { env as cfEnv } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import {
	buildEditorialRulesBundle,
	getCurrentYearMonth,
	normalizeCampaignCategory,
	normalizePortableTextForEmDash,
	normalizeSlug,
	type EditorialCollection,
} from "../../../lib/nicoleMcpRules";

export const prerender = false;

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15MB
const ALLOWED_IMAGE_MIMES: Record<string, string> = {
	"image/jpeg": "jpg",
	"image/jpg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"image/avif": "avif",
};

const BRAND_TERM_SLUGS: Record<string, string> = {
	bmw: "bmw",
	mini: "mini",
	"rolls-royce": "rolls-royce",
	rollsroyce: "rolls-royce",
	ferrari: "ferrari",
	alpina: "alpina",
	"all-brands": "all-brands",
	nicole: "nicole",
};

const CAMPAIGN_BRAND_VALUES: Record<string, string> = {
	bmw: "BMW",
	mini: "MINI",
	"rolls-royce": "Rolls-Royce",
	rollsroyce: "Rolls-Royce",
	ferrari: "Ferrari",
	alpina: "ALPINA",
	"all-brands": "Nicole Group",
	nicole: "Nicole Group",
};

const MAGAZINE_CATEGORY_SLUGS: Record<string, string> = {
	cars: "cars",
	"buyers-guide": "buyers-guide",
	buyers_guide: "buyers-guide",
	people: "people",
	esg: "esg",
	announcement: "announcement",
};

const CORS_HEADERS: Record<string, string> = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type, Authorization, Accept, Mcp-Session-Id",
};

function resolveSecretToken(): string | null {
	const candidates = [
		(cfEnv as any)?.NICOLE_MCP_TOKEN,
		import.meta.env.NICOLE_MCP_TOKEN,
		typeof process !== "undefined" ? process.env?.NICOLE_MCP_TOKEN : undefined,
	];
	for (const c of candidates) {
		if (typeof c === "string" && c.trim().length >= 8) {
			return c.trim();
		}
	}
	return null;
}

function timingSafeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) {
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	}
	return diff === 0;
}

function extractBearerOrQueryToken(request: Request, url: URL): string | null {
	const auth = request.headers.get("authorization") || "";
	if (/^Bearer\s+/i.test(auth)) {
		const token = auth.replace(/^Bearer\s+/i, "").trim();
		if (token) return token;
	}
	const qToken = url.searchParams.get("token")?.trim();
	if (qToken) return qToken;
	return null;
}

function isSafeExternalImageUrl(rawUrl: string): boolean {
	try {
		const u = new URL(rawUrl);
		if (u.protocol !== "https:") return false;
		const host = u.hostname.toLowerCase();
		if (
			host === "localhost" ||
			host === "127.0.0.1" ||
			host === "::1" ||
			host.endsWith(".local") ||
			host.endsWith(".internal") ||
			/^10\./.test(host) ||
			/^192\.168\./.test(host) ||
			/^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
			/^169\.254\./.test(host)
		) {
			return false;
		}
		return true;
	} catch {
		return false;
	}
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function generateUlid(): string {
	let time = Date.now();
	let timePart = "";
	for (let i = 0; i < 10; i++) {
		timePart = CROCKFORD[time % 32] + timePart;
		time = Math.floor(time / 32);
	}
	let randPart = "";
	const bytes = new Uint8Array(16);
	crypto.getRandomValues(bytes);
	for (let i = 0; i < 16; i++) {
		randPart += CROCKFORD[bytes[i] % 32];
	}
	return timePart + randPart;
}

const TABLE_BY_COLLECTION: Record<EditorialCollection, string> = {
	magazine: "ec_magazine",
	campaigns: "ec_campaigns",
	posts: "ec_posts",
};

async function findExistingDraftD1(params: {
	db: any;
	collection: EditorialCollection;
	draftId?: string;
	slug: string;
}): Promise<{ id: string; slug: string; status: string; featured_image: string | null; featured_image_sp: string | null } | null> {
	const { db, collection, draftId, slug } = params;
	const table = TABLE_BY_COLLECTION[collection];
	if (draftId?.trim()) {
		const byId = await db
			.prepare(`SELECT id, slug, status, featured_image, featured_image_sp FROM ${table} WHERE id = ? AND deleted_at IS NULL LIMIT 1`)
			.bind(draftId.trim())
			.first();
		if (byId) return byId;
	}
	const bySlug = await db
		.prepare(`SELECT id, slug, status, featured_image, featured_image_sp FROM ${table} WHERE slug = ? AND status = 'draft' AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 1`)
		.bind(slug)
		.first();
	return bySlug || null;
}

async function syncDraftTaxonomiesD1(params: {
	db: any;
	collection: EditorialCollection;
	entryId: string;
	brandSlugs?: string[];
	categorySlug?: string;
	nowIso: string;
	replaceExisting?: boolean;
}) {
	const { db, collection, entryId, brandSlugs, categorySlug, nowIso, replaceExisting } = params;
	const taxGroups: Array<[string, string[]]> = [
		["brand", (brandSlugs || []).filter(Boolean)],
		["category", categorySlug ? [categorySlug] : []],
	];
	for (const [taxName, slugs] of taxGroups) {
		if (slugs.length === 0) continue;
		try {
			if (replaceExisting) {
				await db
					.prepare(
						`DELETE FROM content_taxonomies WHERE collection = ? AND entry_id = ? AND taxonomy_id IN (SELECT COALESCE(translation_group, id) FROM taxonomies WHERE name = ?)`
					)
					.bind(collection, entryId, taxName)
					.run();
			}
			for (const taxSlug of slugs) {
				const term = await db
					.prepare("SELECT COALESCE(translation_group, id) AS group_id FROM taxonomies WHERE name = ? AND slug = ? LIMIT 1")
					.bind(taxName, taxSlug)
					.first();
				if (term?.group_id) {
					await db
						.prepare(
							`INSERT OR IGNORE INTO content_taxonomies (
								collection, entry_id, taxonomy_id, status, locale, created_at
							) VALUES (?, ?, ?, 'draft', 'ja', ?)`
						)
						.bind(collection, entryId, String(term.group_id), nowIso)
						.run();
				}
			}
		} catch {
			// タクソノミー紐づけ失敗でも下書き自体は保持
		}
	}
}

async function upsertDraftDirectD1(params: {
	db: any;
	collection: EditorialCollection;
	draftId?: string;
	slug: string;
	data: Record<string, unknown>;
	brandSlugs?: string[];
	categorySlug?: string;
	authorId: string;
}): Promise<{ id: string; slug: string; mode: "created" | "updated" }> {
	const { db, collection, draftId, data, brandSlugs, categorySlug, authorId } = params;
	const table = TABLE_BY_COLLECTION[collection];
	const nowIso = new Date().toISOString();

	const existing = await findExistingDraftD1({ db, collection, draftId, slug: params.slug });
	if (existing && existing.status !== "draft") {
		throw new Error(`指定された記事 (ID: ${existing.id}) はすでに「${existing.status}」のため、MCPから直接上書きできません。管理画面から編集してください。`);
	}

	const featuredImgJson = data.featured_image
		? JSON.stringify(data.featured_image)
		: existing?.featured_image ?? null;
	const featuredImgSpJson = data.featured_image_sp
		? JSON.stringify(data.featured_image_sp)
		: existing?.featured_image_sp ?? null;
	const contentJson = JSON.stringify(data.content || []);
	const relatedLocArray = Array.isArray(data.related_location)
		? data.related_location.map((s) => String(s).trim()).filter(Boolean)
		: typeof data.related_location === "string"
			? data.related_location
					.split(",")
					.map((s) => s.trim())
					.filter(Boolean)
			: [];
	// magazine.related_location は multiSelect (JSON配列)、posts.related_location は select (単一文字列)
	const relatedLocJson = relatedLocArray.length > 0 ? JSON.stringify(relatedLocArray) : null;
	const relatedLocSingle = relatedLocArray.length > 0 ? relatedLocArray[0] : null;

	// 既存下書きが見つかった場合は同じ下書きをそのまま上書き更新
	if (existing) {
		const targetId = String(existing.id);
		const targetSlug = String(existing.slug || params.slug);
		if (collection === "magazine") {
			await db
				.prepare(
					`UPDATE ec_magazine SET
						updated_at = ?, version = COALESCE(version, 1) + 1,
						locale = 'ja', translation_group = COALESCE(translation_group, id),
						title = ?, featured_image = ?, featured_image_sp = ?, content = ?, excerpt = ?, related_location = ?, layout = ?, show_toc = ?
					WHERE id = ? AND status = 'draft'`
				)
				.bind(
					nowIso,
					String(data.title || ""),
					featuredImgJson,
					featuredImgSpJson,
					contentJson,
					String(data.excerpt || ""),
					relatedLocJson,
					data.layout === "1col" ? "1col" : "2col",
					data.show_toc === false ? 0 : 1,
					targetId
				)
				.run();
		} else if (collection === "campaigns") {
			await db
				.prepare(
					`UPDATE ec_campaigns SET
						updated_at = ?, version = COALESCE(version, 1) + 1,
						locale = 'ja', translation_group = COALESCE(translation_group, id),
						title = ?, brand = ?, category = ?, layout_type = ?, period_text = ?, featured_image = ?, featured_image_sp = ?, excerpt = ?, content = ?,
						target_locations = ?, cta_label = ?, cta_url = ?
					WHERE id = ? AND status = 'draft'`
				)
				.bind(
					nowIso,
					String(data.title || ""),
					String(data.brand || "BMW"),
					String(data.category || "イベント"),
					data.layout_type === "1col" ? "1col" : "2col",
					String(data.period_text || ""),
					featuredImgJson,
					featuredImgSpJson,
					String(data.excerpt || ""),
					contentJson,
					String(data.target_locations || ""),
					String(data.cta_label || "お問い合わせ"),
					String(data.cta_url || "/contact"),
					targetId
				)
				.run();
		} else {
			await db
				.prepare(
					`UPDATE ec_posts SET
						updated_at = ?, version = COALESCE(version, 1) + 1,
						locale = 'ja', translation_group = COALESCE(translation_group, id),
						title = ?, featured_image = ?, featured_image_sp = ?, content = ?, excerpt = ?, related_location = ?
					WHERE id = ? AND status = 'draft'`
				)
				.bind(
					nowIso,
					String(data.title || ""),
					featuredImgJson,
					featuredImgSpJson,
					contentJson,
					String(data.excerpt || ""),
					relatedLocSingle,
					targetId
				)
				.run();
		}

		await syncDraftTaxonomiesD1({
			db,
			collection,
			entryId: targetId,
			brandSlugs,
			categorySlug,
			nowIso,
			replaceExisting: true,
		});

		return { id: targetId, slug: targetSlug, mode: "updated" };
	}

	// 新規作成
	const id = generateUlid();
	let finalSlug = params.slug;
	const dup = await db.prepare(`SELECT id FROM ${table} WHERE slug = ? LIMIT 1`).bind(finalSlug).first();
	if (dup) {
		finalSlug = `${finalSlug}-${Math.random().toString(36).slice(2, 5)}`;
	}

	if (collection === "magazine") {
		await db
			.prepare(
				`INSERT INTO ec_magazine (
					id, slug, status, author_id, created_at, updated_at, version, locale, translation_group,
					title, featured_image, featured_image_sp, content, excerpt, related_location, layout, show_toc
				) VALUES (?, ?, 'draft', ?, ?, ?, 1, 'ja', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
			)
			.bind(
				id,
				finalSlug,
				authorId,
				nowIso,
				nowIso,
				id,
				String(data.title || ""),
				featuredImgJson,
				featuredImgSpJson,
				contentJson,
				String(data.excerpt || ""),
				relatedLocJson,
				data.layout === "1col" ? "1col" : "2col",
				data.show_toc === false ? 0 : 1
			)
			.run();
	} else if (collection === "campaigns") {
		await db
			.prepare(
				`INSERT INTO ec_campaigns (
					id, slug, status, author_id, created_at, updated_at, version, locale, translation_group,
					title, brand, category, layout_type, period_text, featured_image, featured_image_sp, excerpt, content,
					target_locations, cta_label, cta_url
				) VALUES (?, ?, 'draft', ?, ?, ?, 1, 'ja', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
			)
			.bind(
				id,
				finalSlug,
				authorId,
				nowIso,
				nowIso,
				id,
				String(data.title || ""),
				String(data.brand || "BMW"),
				String(data.category || "イベント"),
				data.layout_type === "1col" ? "1col" : "2col",
				String(data.period_text || ""),
				featuredImgJson,
				featuredImgSpJson,
				String(data.excerpt || ""),
				contentJson,
				String(data.target_locations || ""),
				String(data.cta_label || "お問い合わせ"),
				String(data.cta_url || "/contact")
			)
			.run();
	} else {
		await db
			.prepare(
				`INSERT INTO ec_posts (
					id, slug, status, author_id, created_at, updated_at, version, locale, translation_group,
					title, featured_image, featured_image_sp, content, excerpt, related_location
				) VALUES (?, ?, 'draft', ?, ?, ?, 1, 'ja', ?, ?, ?, ?, ?, ?, ?)`
			)
			.bind(
				id,
				finalSlug,
				authorId,
				nowIso,
				nowIso,
				id,
				String(data.title || ""),
				featuredImgJson,
				featuredImgSpJson,
				contentJson,
				String(data.excerpt || ""),
				relatedLocSingle
			)
			.run();
	}

	await syncDraftTaxonomiesD1({
		db,
		collection,
		entryId: id,
		brandSlugs,
		categorySlug,
		nowIso,
		replaceExisting: false,
	});

	return { id, slug: finalSlug, mode: "created" };
}

async function listDraftsDirectD1(params: {
	db: any;
	collection: EditorialCollection;
	limit: number;
	origin: string;
}) {
	const { db, collection, limit, origin } = params;
	const table = TABLE_BY_COLLECTION[collection];
	const rows = await db
		.prepare(
			`SELECT id, slug, status, title FROM ${table} WHERE deleted_at IS NULL ORDER BY updated_at DESC LIMIT ?`
		)
		.bind(limit)
		.all();
	return (rows?.results || []).map((it: any) => ({
		id: String(it.id),
		slug: String(it.slug || ""),
		status: String(it.status || "draft"),
		title: String(it.title || ""),
		editUrl: `${origin}/_emdash/admin/content/${collection}/${it.id}`,
	}));
}

async function resolveDefaultAdminUser(locals: App.Locals): Promise<{ id: string; role: string }> {
	const existingUser = (locals as any)?.user;
	if (existingUser?.id) {
		return { id: String(existingUser.id), role: String(existingUser.role || "admin") };
	}
	const db = (cfEnv as any)?.DB;
	if (db) {
		try {
			const row = await db
				.prepare("SELECT id, role FROM users ORDER BY created_at ASC LIMIT 1")
				.first();
			if (row?.id) {
				return { id: String(row.id), role: String(row.role || "admin") };
			}
		} catch {
			// フォールバックへ
		}
	}
	return { id: "mcp-editorial-agent", role: "admin" };
}

function createEditorialMcpServer(opts: {
	emdash: any;
	actor: { id: string; role: string };
	origin: string;
}) {
	const { emdash, actor, origin } = opts;

	const server = new McpServer({
		name: "nicole-editorial-mcp",
		version: "1.0.0",
	});

	// 1. 最新編集規約＆ブロック仕様の取得
	server.registerTool(
		"get_editorial_rules",
		{
			title: "Get Nicole Group Editorial & Block Rules",
			description:
				"ニコル・グループ公式Webサイト（EmDash CMS）の最新の編集規約・脱AI文体基準・ブロック構造規約・カスタムブロックJSON仕様を取得します。記事を作成する前に必ず最初に呼び出してください。",
			inputSchema: z.object({
				collection: z
					.enum(["magazine", "campaigns", "posts"])
					.default("magazine")
					.describe("作成する記事種別: magazine（マガジン）/ campaigns（キャンペーン）/ posts（ニュース・お知らせ）"),
			}),
			annotations: { readOnlyHint: true },
		},
		async ({ collection }) => {
			const text = buildEditorialRulesBundle(collection as EditorialCollection);
			return {
				content: [{ type: "text", text }],
			};
		}
	);

	// 2. 公式・プレスサイトの画像URLをR2へ取り込み
	server.registerTool(
		"import_image_from_url",
		{
			title: "Import Official Press Image from URL to Site Media (R2)",
			description:
				"メーカー公式サイトやプレスサイトのHTTPS画像URLを取得し、サイトのメディアストレージ（R2）へ保存します。返却された src URL はそのまま save_article_draft の featured_image_url や本文ブロックで使用できます。",
			inputSchema: z.object({
				imageUrl: z.string().url().describe("取得元のHTTPS画像URL（公式サイト・プレスサイトの高画質写真）"),
				filename: z
					.string()
					.optional()
					.describe("保存用ファイル名（英数字・ハイフン推奨。例: rr-spectre-kv）"),
				alt: z.string().optional().describe("画像の代替テキスト（alt属性）"),
			}),
		},
		async ({ imageUrl, filename, alt }) => {
			if (!isSafeExternalImageUrl(imageUrl)) {
				return {
					isError: true,
					content: [{ type: "text", text: "HTTPS の外部公開URLのみ指定できます。" }],
				};
			}

			const bucket = (cfEnv as any)?.MEDIA;
			if (!bucket || typeof bucket.put !== "function") {
				return {
					isError: true,
					content: [{ type: "text", text: "R2 メディアバケット（MEDIA）が利用できません。" }],
				};
			}

			let step = "fetch";
			try {
				const parsedImgUrl = new URL(imageUrl);
				const fetchPromise = fetch(imageUrl, {
					headers: {
						"User-Agent":
							"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
						Accept: "image/webp,image/avif,image/jpeg,image/png,*/*;q=0.8",
						Referer: `${parsedImgUrl.origin}/`,
					},
					redirect: "follow",
				});
				const timeoutPromise = new Promise<never>((_, reject) =>
					setTimeout(() => reject(new Error("画像取得がタイムアウトしました (15秒)")), 15000)
				);
				const res = await Promise.race([fetchPromise, timeoutPromise]);
				if (!res.ok) {
					return {
						isError: true,
						content: [{ type: "text", text: `画像の取得に失敗しました (HTTP ${res.status}): ${imageUrl}` }],
					};
				}

				const rawContentType = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
				const ext = ALLOWED_IMAGE_MIMES[rawContentType];
				if (!ext) {
					return {
						isError: true,
						content: [
							{
								type: "text",
								text: `未対応の画像形式です (${rawContentType || "unknown"})。JPEG / PNG / WebP / AVIF のURLを指定してください。`,
							},
						],
					};
				}

				step = "readBuffer";
				const buf = await res.arrayBuffer();
				if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) {
					return {
						isError: true,
						content: [{ type: "text", text: `画像サイズが不正または上限(15MB)を超えています (${buf.byteLength} bytes)。` }],
					};
				}

				const ym = getCurrentYearMonth();
				const safeBase = String(filename || "image")
					.toLowerCase()
					.replace(/[^a-z0-9_-]+/g, "-")
					.replace(/-+/g, "-")
					.replace(/^[-_]+|[-_]+$/g, "")
					.slice(0, 48) || "image";
				const unique = Math.random().toString(36).slice(2, 8);
				const storageKey = `mcp-imports/${ym}/${safeBase}-${unique}.${ext}`;

				step = "r2put";
				await bucket.put(storageKey, buf, {
					httpMetadata: {
						contentType: rawContentType,
					},
				});

				const publicPath = `/_emdash/api/media/file/${storageKey}`;
				const result = {
					ok: true,
					id: `mcp_${unique}`,
					storageKey,
					src: publicPath,
					absoluteUrl: `${origin}${publicPath}`,
					alt: alt || "",
					mimeType: rawContentType,
					sizeBytes: buf.byteLength,
				};

				return {
					content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
				};
			} catch (err: any) {
				return {
					isError: true,
					content: [{ type: "text", text: `画像取り込みエラー (${step}): ${err?.message || "unknown"}` }],
				};
			}
		}
	);

	// 3. EmDash へ正規 Portable Text ブロック付きで「下書き（draft）」保存（既存下書きがあれば同じ下書きを上書き更新）
	server.registerTool(
		"save_article_draft",
		{
			title: "Save or Update Nicole Article Draft in EmDash CMS",
			description:
				"ニコル・グループ編集規約に準拠した記事と Portable Text ブロック配列を、EmDash CMS へ「下書き（draft）」として保存します。修正指示を受けた場合は draft_id（前回の id）を指定すると新しい記事を作らず同じ下書きを上書き更新します（draft_id 省略時も同一スラッグの下書きがあれば自動で上書き更新します）。",
			inputSchema: z.object({
				draft_id: z
					.string()
					.optional()
					.describe("既存の下書きを修正・上書きする場合に指定（前回の save_article_draft が返した id）。新規作成時は省略"),
				collection: z
					.enum(["magazine", "campaigns", "posts"])
					.describe("保存先コレクション: magazine（マガジン）/ campaigns（キャンペーン）/ posts（ニュース）"),
				slug: z.string().describe("YYYYMM_english-kebab-slug 形式のスラッグ"),
				title: z.string().min(1).describe("記事タイトル（PC2行以内・目安40〜48文字前後）"),
				excerpt: z.string().describe("記事要約・meta description（90〜120文字目安）"),
				brand: z
					.union([z.string(), z.array(z.string())])
					.optional()
					.describe("ブランドスラッグ: bmw / mini / rolls-royce / ferrari / alpina / all-brands / nicole（2〜3ブランド時は配列またはカンマ区切りで複数指定可。4ブランド以上・全ブランドは all-brands）"),
				magazine_category: z
					.enum(["cars", "buyers-guide", "people", "esg", "announcement"])
					.optional()
					.describe("magazine / posts 用カテゴリ: cars / buyers-guide / people / esg / announcement"),
				layout: z
					.enum(["2col", "1col"])
					.optional()
					.describe("magazine 用ページレイアウト: 2col（標準・2カラム・デフォルト） / 1col（特設1カラム）"),
				related_location: z
					.union([z.string(), z.array(z.string())])
					.optional()
					.describe("magazine / posts 用関連拠点スラッグ（list_locations で取得。複数時は配列またはカンマ区切り）"),
				category: z
					.string()
					.optional()
					.describe("campaigns の場合のみ必須: 新車 / 認定中古車 / サービス / イベント"),
				featured_image_url: z
					.string()
					.optional()
					.describe("PC用アイキャッチ画像（KV）のパス（import_image_from_url の src を指定）"),
				featured_image_sp_url: z
					.string()
					.optional()
					.describe("スマホ用アイキャッチ画像のパス（省略時は featured_image_url と同じ）"),
				featured_image_alt: z.string().optional().describe("アイキャッチ画像の alt 説明文"),
				period_text: z.string().optional().describe("campaigns 用: 開催期間表記"),
				target_locations: z.string().optional().describe("campaigns 用: 対象拠点の正式表記"),
				cta_label: z.string().optional().describe("campaigns 用: CTAボタン文言（10〜15文字）"),
				cta_url: z.string().optional().describe("campaigns 用: CTA遷移先URL"),
				content: z
					.array(z.record(z.string(), z.unknown()))
					.min(1)
					.describe("正規 Portable Text ブロック配列（block / image / editorial-tools:*）"),
			}),
		},
		async (args) => {
			const collection = args.collection as EditorialCollection;
			const blocks = normalizePortableTextForEmDash(args.content);
			if (blocks.length === 0) {
				return {
					isError: true,
					content: [{ type: "text", text: "有効な本文ブロックが含まれていません。" }],
				};
			}

			const data: Record<string, unknown> = {
				title: args.title.trim(),
				excerpt: args.excerpt.trim(),
				content: blocks,
			};

			if (args.featured_image_url?.trim()) {
				const imgAlt = args.featured_image_alt?.trim() || args.title.trim();
				const pcSrc = args.featured_image_url.trim();
				const spSrc = args.featured_image_sp_url?.trim() || pcSrc;
				data.featured_image = {
					id: "",
					provider: "external",
					src: pcSrc,
					alt: imgAlt,
				};
				data.featured_image_sp = {
					id: "",
					provider: "external",
					src: spSrc,
					alt: imgAlt,
				};
			}

			const rawBrandInputs = Array.isArray(args.brand)
				? args.brand.map((b) => String(b).toLowerCase().trim()).filter(Boolean)
				: typeof args.brand === "string"
					? args.brand.split(",").map((b) => b.toLowerCase().trim()).filter(Boolean)
					: [];
			const mappedBrands = Array.from(
				new Set(rawBrandInputs.map((b) => BRAND_TERM_SLUGS[b]).filter((b): b is string => Boolean(b)))
			);
			const normalizedBrands =
				mappedBrands.includes("all-brands") || mappedBrands.length >= 4
					? ["all-brands"]
					: mappedBrands;
			const normalizedBrandKey = rawBrandInputs[0] || "";

			if (collection === "campaigns") {
				data.brand = normalizedBrands.includes("all-brands")
					? "Nicole Group"
					: (CAMPAIGN_BRAND_VALUES[normalizedBrandKey] || "BMW");
				data.category = normalizeCampaignCategory(args.category);
				data.layout_type = args.layout === "1col" ? "1col" : "2col";
				data.period_text = args.period_text?.trim() || "";
				data.target_locations = args.target_locations?.trim() || "";
				data.cta_label = args.cta_label?.trim() || "お問い合わせ";
				data.cta_url = args.cta_url?.trim() || "/contact";
			} else if (collection === "magazine") {
				data.layout = args.layout === "1col" ? "1col" : "2col";
				data.show_toc = true;
				if (args.related_location) {
					data.related_location = Array.isArray(args.related_location)
						? args.related_location.map((s) => String(s).trim()).filter(Boolean)
						: String(args.related_location)
								.split(",")
								.map((s) => s.trim())
								.filter(Boolean);
				}
			} else if (collection === "posts") {
				if (args.related_location) {
					data.related_location = Array.isArray(args.related_location)
						? args.related_location.map((s) => String(s).trim()).filter(Boolean).join(",")
						: String(args.related_location).trim();
				}
			}

			const normalizedMagCat = args.magazine_category
				? MAGAZINE_CATEGORY_SLUGS[args.magazine_category.toLowerCase().trim()]
				: undefined;
			const taxonomies: Record<string, string[]> = {};
			if (normalizedBrands.length > 0) taxonomies.brand = normalizedBrands;
			if (normalizedMagCat) taxonomies.category = [normalizedMagCat];
			let attemptSlug = normalizeSlug(args.slug, collection);

			let id = "";
			let savedSlug = attemptSlug;
			let saveMode: "created" | "updated" = "created";
			const db = (cfEnv as any)?.DB;

			// 既存の下書き（draft_id 指定 または 同一スラッグの draft）があるか先に確認し、重複作成を防ぐ
			const existingDraft = db
				? await findExistingDraftD1({
						db,
						collection,
						draftId: args.draft_id,
						slug: attemptSlug,
					})
				: null;

			if (existingDraft && existingDraft.status !== "draft") {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `指定された記事 (ID: ${existingDraft.id}) はすでに「${existingDraft.status}」のため、MCPから直接上書きできません。管理画面から編集してください。`,
						},
					],
				};
			}

			if (existingDraft && emdash?.handleContentUpdate) {
				const updateResult = await emdash.handleContentUpdate(collection, String(existingDraft.id), {
					data,
					...(Object.keys(taxonomies).length > 0 ? { taxonomies } : {}),
					actor,
				});
				if (updateResult?.success) {
					id = String(existingDraft.id);
					savedSlug = String(existingDraft.slug || attemptSlug);
					saveMode = "updated";
				} else if (db) {
					try {
						const updated = await upsertDraftDirectD1({
							db,
							collection,
							draftId: String(existingDraft.id),
							slug: attemptSlug,
							data,
							brandSlugs: normalizedBrands,
							categorySlug: normalizedMagCat,
							authorId: actor.id,
						});
						id = updated.id;
						savedSlug = updated.slug;
						saveMode = updated.mode;
					} catch (err: any) {
						return {
							isError: true,
							content: [{ type: "text", text: `下書きの更新に失敗しました: ${err?.message || "DB error"}` }],
						};
					}
				} else {
					return {
						isError: true,
						content: [
							{
								type: "text",
								text: `下書きの更新に失敗しました: ${updateResult?.error?.message || "unknown error"}`,
							},
						],
					};
				}
			} else if (!existingDraft && emdash?.handleContentCreate) {
				let result: any = null;
				for (let attempt = 0; attempt < 2; attempt++) {
					result = await emdash.handleContentCreate(collection, {
						slug: attemptSlug,
						status: "draft",
						data,
						...(Object.keys(taxonomies).length > 0 ? { taxonomies } : {}),
						authorId: actor.id,
						actor,
					});
					if (result?.success) break;
					const code = String(result?.error?.code || "");
					const msg = String(result?.error?.message || "");
					if (attempt === 0 && (code === "CONFLICT" || /slug|unique|already/i.test(msg))) {
						attemptSlug = `${attemptSlug}-${Math.random().toString(36).slice(2, 5)}`;
						continue;
					}
					break;
				}
				if (!result?.success) {
					return {
						isError: true,
						content: [
							{
								type: "text",
								text: `下書きの保存に失敗しました: ${result?.error?.message || "unknown error"}`,
							},
						],
					};
				}
				const created = result.data?.item || result.data;
				id = String(created?.id || "");
				savedSlug = String(created?.slug || attemptSlug);
				saveMode = "created";
			} else {
				if (!db) {
					return {
						isError: true,
						content: [{ type: "text", text: "D1 データベースが利用できません。" }],
					};
				}
				try {
					const saved = await upsertDraftDirectD1({
						db,
						collection,
						draftId: args.draft_id,
						slug: attemptSlug,
						data,
						brandSlugs: normalizedBrands,
						categorySlug: normalizedMagCat,
						authorId: actor.id,
					});
					id = saved.id;
					savedSlug = saved.slug;
					saveMode = saved.mode;
				} catch (err: any) {
					return {
						isError: true,
						content: [{ type: "text", text: `下書きの保存に失敗しました: ${err?.message || "DB error"}` }],
					};
				}
			}

			const editUrl = id
				? `${origin}/_emdash/admin/content/${collection}/${id}`
				: `${origin}/_emdash/admin/content/${collection}`;

			return {
				content: [
					{
						type: "text",
						text: JSON.stringify(
							{
								ok: true,
								mode: saveMode,
								id,
								collection,
								slug: savedSlug,
								status: "draft",
								blockCount: blocks.length,
								editUrl,
								message:
									saveMode === "updated"
										? "同じ下書きを上書き更新しました（新規重複作成なし）。引き続き修正する場合はこの id を draft_id に指定してください。"
										: "EmDash へ下書き保存しました。修正指示を受けた場合はこの id を draft_id に指定すると同じ下書きを上書き更新できます。",
							},
							null,
							2
						),
					},
				],
			};
		}
	);

	// 4. 既存の下書き内容を取得（別スレッドからの修正・部分編集用）
	server.registerTool(
		"get_article_draft",
		{
			title: "Get Existing Article Draft Content",
			description:
				"指定IDの下書き記事の現在のタイトル・メタ情報・Portable Text 本文ブロックを取得します。既存の下書きを部分修正して save_article_draft(draft_id=...) で上書き更新する前に使用します。",
			inputSchema: z.object({
				collection: z.enum(["magazine", "campaigns", "posts"]),
				id: z.string().min(1).describe("取得する下書きの ID（list_recent_drafts または save_article_draft の返却 id）"),
			}),
			annotations: { readOnlyHint: true },
		},
		async ({ collection, id }) => {
			const db = (cfEnv as any)?.DB;
			if (!db) {
				return {
					isError: true,
					content: [{ type: "text", text: "D1 データベースが利用できません。" }],
				};
			}
			try {
				const table = TABLE_BY_COLLECTION[collection as EditorialCollection];
				const row = await db
					.prepare(`SELECT * FROM ${table} WHERE id = ? AND deleted_at IS NULL LIMIT 1`)
					.bind(id.trim())
					.first();
				if (!row) {
					return {
						isError: true,
						content: [{ type: "text", text: `指定された記事が見つかりません (collection=${collection}, id=${id})` }],
					};
				}
				let parsedContent: unknown = [];
				try {
					parsedContent = typeof row.content === "string" ? JSON.parse(row.content) : row.content || [];
				} catch {
					parsedContent = [];
				}
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									id: row.id,
									collection,
									slug: row.slug,
									status: row.status,
									title: row.title,
									excerpt: row.excerpt,
									brand: row.brand,
									category: row.category,
									layout: row.layout || row.layout_type,
									period_text: row.period_text,
									target_locations: row.target_locations,
									related_location: row.related_location,
									cta_label: row.cta_label,
									cta_url: row.cta_url,
									content: parsedContent,
									editUrl: `${origin}/_emdash/admin/content/${collection}/${row.id}`,
								},
								null,
								2
							),
						},
					],
				};
			} catch (err: any) {
				return {
					isError: true,
					content: [{ type: "text", text: `下書きの取得に失敗しました: ${err?.message || "DB error"}` }],
				};
			}
		}
	);

	// 5. 直近の下書き・記事一覧を取得（重複回避・内部リンク参照用）
	server.registerTool(
		"list_recent_drafts",
		{
			title: "List Recent Articles and Drafts",
			description:
				"指定コレクションの直近の記事・下書き一覧を取得します。過去記事との重複確認や内部リンク先の確認に使えます。",
			inputSchema: z.object({
				collection: z.enum(["magazine", "campaigns", "posts"]).default("magazine"),
				limit: z.number().int().min(1).max(30).default(10),
			}),
			annotations: { readOnlyHint: true },
		},
		async ({ collection, limit }) => {
			if (emdash?.handleContentList) {
				const res = await emdash.handleContentList(collection, { limit });
				if (!res?.success) {
					return {
						isError: true,
						content: [{ type: "text", text: `一覧取得エラー: ${res?.error?.message || "unknown"}` }],
					};
				}
				const items = (res.data?.items || []).map((it: any) => ({
					id: it.id,
					slug: it.slug,
					status: it.status,
					title: it.data?.title || it.title || "",
					editUrl: `${origin}/_emdash/admin/content/${collection}/${it.id}`,
				}));
				return {
					content: [{ type: "text", text: JSON.stringify({ collection, count: items.length, items }, null, 2) }],
				};
			}

			const db = (cfEnv as any)?.DB;
			if (!db) {
				return {
					isError: true,
					content: [{ type: "text", text: "D1 データベースが利用できません。" }],
				};
			}
			try {
				const items = await listDraftsDirectD1({
					db,
					collection: collection as EditorialCollection,
					limit,
					origin,
				});
				return {
					content: [{ type: "text", text: JSON.stringify({ collection, count: items.length, items }, null, 2) }],
				};
			} catch (err: any) {
				return {
					isError: true,
					content: [{ type: "text", text: `一覧取得エラー: ${err?.message || "DB error"}` }],
				};
			}
		}
	);

	// 5. 全拠点マスタ一覧の取得（related_location・内部リンク・正式表記用）
	server.registerTool(
		"list_locations",
		{
			title: "List Official Nicole Group Locations",
			description:
				"ニコル・グループの全拠点（ショールーム・認定中古車・サービス工場・本社）の正式名称・スラッグ・ブランド・取扱サービス一覧を取得します。関連拠点（related_location）や内部リンク（/location/{slug}）を設定する前に呼び出してください。",
			inputSchema: z.object({
				brand: z.string().optional().describe("ブランドで絞り込む場合（例: BMW, MINI, Rolls-Royce, Ferrari, ALPINA）"),
			}),
			annotations: { readOnlyHint: true },
		},
		async ({ brand }) => {
			const db = (cfEnv as any)?.DB;
			if (!db) {
				return {
					isError: true,
					content: [{ type: "text", text: "D1 データベースが利用できません。" }],
				};
			}
			try {
				const rows = await db
					.prepare(
						"SELECT slug, title, brand, badges, address FROM ec_locations WHERE deleted_at IS NULL ORDER BY slug ASC"
					)
					.all();
				let items = (rows?.results || []).map((r: any) => ({
					slug: String(r.slug || ""),
					title: String(r.title || ""),
					brand: String(r.brand || ""),
					badges: String(r.badges || ""),
					url: `/location/${r.slug}`,
				}));
				if (brand?.trim()) {
					const q = brand.trim().toLowerCase();
					items = items.filter(
						(it: any) =>
							it.brand.toLowerCase().includes(q) ||
							it.badges.toLowerCase().includes(q) ||
							it.title.toLowerCase().includes(q)
					);
				}
				return {
					content: [{ type: "text", text: JSON.stringify({ count: items.length, locations: items }, null, 2) }],
				};
			} catch (err: any) {
				return {
					isError: true,
					content: [{ type: "text", text: `拠点一覧の取得に失敗しました: ${err?.message || "DB error"}` }],
				};
			}
		}
	);

	return server;
}

export const OPTIONS: APIRoute = async () => {
	return new Response(null, { status: 204, headers: CORS_HEADERS });
};

export const POST: APIRoute = async ({ request, locals, url }) => {
	const emdash = (locals as any)?.emdash || null;

	// 認証: EmDash の正規セッション／APIトークン（locals.user）または NICOLE_MCP_TOKEN
	const emdashUser = (locals as any)?.user;
	let authorized = Boolean(emdashUser);

	if (!authorized) {
		const secret = resolveSecretToken();
		const supplied = extractBearerOrQueryToken(request, url);
		if (secret && supplied && timingSafeEqual(secret, supplied)) {
			authorized = true;
		}
	}

	if (!authorized) {
		return new Response(
			JSON.stringify({
				jsonrpc: "2.0",
				error: { code: -32001, message: "Unauthorized: valid Bearer token or EmDash API token required" },
				id: null,
			}),
			{
				status: 401,
				headers: { "Content-Type": "application/json", ...CORS_HEADERS },
			}
		);
	}

	const actor = await resolveDefaultAdminUser(locals);
	const server = createEditorialMcpServer({
		emdash,
		actor,
		origin: url.origin,
	});

	try {
		const transport = new WebStandardStreamableHTTPServerTransport({
			sessionIdGenerator: undefined,
		});
		await server.connect(transport);
		const response = await transport.handleRequest(request);
		const headers = new Headers(response.headers);
		for (const [k, v] of Object.entries(CORS_HEADERS)) {
			headers.set(k, v);
		}
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers,
		});
	} catch (err: any) {
		console.error("[nicole-editorial-mcp]", err);
		await server.close().catch(() => {});
		return new Response(
			JSON.stringify({
				jsonrpc: "2.0",
				error: { code: -32603, message: err?.message || "Internal server error" },
				id: null,
			}),
			{
				status: 500,
				headers: { "Content-Type": "application/json", ...CORS_HEADERS },
			}
		);
	}
};

export const GET: APIRoute = async () => {
	return new Response(
		JSON.stringify({
			jsonrpc: "2.0",
			error: { code: -32000, message: "Method not allowed. Use POST for stateless Streamable HTTP MCP." },
			id: null,
		}),
		{ status: 405, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
	);
};

export const DELETE: APIRoute = async () => {
	return new Response(
		JSON.stringify({
			jsonrpc: "2.0",
			error: { code: -32000, message: "Method not allowed. Stateless MCP endpoint." },
			id: null,
		}),
		{ status: 405, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
	);
};
