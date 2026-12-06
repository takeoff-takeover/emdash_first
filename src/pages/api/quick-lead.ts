import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const prerender = false;

interface QuickLeadPayload {
	interest_level: string;
	brand: string;
	brand_slug: string;
	name: string;
	email: string;
	message: string;
	article_title: string;
	source_url: string;
	privacy_agreed: boolean;
	company_website: string; // スパム対策ハニーポット
}

const INTEREST_MAP: Record<string, { label: string; tier: string }> = {
	detail: {
		label: "まずは詳しい情報がほしい",
		tier: "中熱量（情報収集・具体的関心）",
	},
	consult: {
		label: "具体的に相談したい",
		tier: "高熱量（優先フォロー）",
	},
	other: {
		label: "その他（内容を記入する）",
		tier: "自由記入",
	},
};

const BRAND_LABEL_MAP: Record<string, string> = {
	bmw: "BMW",
	mini: "MINI",
	"rolls-royce": "ロールス・ロイス",
	ferrari: "フェラーリ",
	alpina: "アルピナ（1965-2025）",
	nicole: "ニコル・グループ",
	other: "その他",
};

function cleanText(value: unknown, maxLen = 1000): string {
	return String(value ?? "").trim().slice(0, maxLen);
}

function generateReferenceId(): string {
	const now = new Date();
	const yyyy = now.getFullYear();
	const mm = String(now.getMonth() + 1).padStart(2, "0");
	const dd = String(now.getDate()).padStart(2, "0");
	const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
	let rand = "";
	for (let i = 0; i < 4; i++) {
		rand += chars[Math.floor(Math.random() * chars.length)];
	}
	return `NQ-${yyyy}${mm}${dd}-${rand}`;
}

function normalizeBrandSlug(rawSlug: string, rawBrand: string): string {
	const s = `${rawSlug} ${rawBrand}`.toLowerCase();
	if (s.includes("other") || s.includes("その他")) return "other";
	if (s.includes("rolls") || s.includes("ロールス")) return "rolls-royce";
	if (s.includes("ferrari") || s.includes("competizione") || s.includes("フェラーリ")) return "ferrari";
	if (s.includes("mini")) return "mini";
	if (s.includes("alpina") || s.includes("アルピナ")) return "alpina";
	if (s.includes("bmw")) return "bmw";
	return "nicole";
}

function resolveQuickFormrunEndpoint(runtimeEnv: Record<string, any>, brandSlug: string): string {
	// 簡易登録専用エンドポイントがあれば優先し、未設定時は各ブランド担当の通常formrunへ転送
	const quickMap: Record<string, string | undefined> = {
		bmw: runtimeEnv?.FORMRUN_QUICK_BMW || runtimeEnv?.FORMRUN_ENDPOINT_BMW,
		mini: runtimeEnv?.FORMRUN_QUICK_MINI || runtimeEnv?.FORMRUN_ENDPOINT_MINI,
		"rolls-royce": runtimeEnv?.FORMRUN_QUICK_ROLLSROYCE || runtimeEnv?.FORMRUN_ENDPOINT_ROLLSROYCE,
		alpina: runtimeEnv?.FORMRUN_QUICK_ALPINA || runtimeEnv?.FORMRUN_ENDPOINT_ALPINA,
		ferrari: runtimeEnv?.FORMRUN_QUICK_FERRARI || runtimeEnv?.FORMRUN_ENDPOINT_FERRARI,
		nicole: runtimeEnv?.FORMRUN_QUICK_NICOLE || runtimeEnv?.FORMRUN_ENDPOINT_NICOLE,
	};
	return cleanText(
		quickMap[brandSlug] ||
			runtimeEnv?.FORMRUN_QUICK_NICOLE ||
			runtimeEnv?.FORMRUN_ENDPOINT_NICOLE ||
			runtimeEnv?.FORMRUN_ENDPOINT ||
			"",
		500
	);
}

async function parsePayload(request: Request): Promise<QuickLeadPayload> {
	const contentType = request.headers.get("content-type") || "";
	let raw: Record<string, unknown> = {};

	if (contentType.includes("application/json")) {
		raw = ((await request.json().catch(() => ({}))) as Record<string, unknown>) || {};
	} else {
		const fd = await request.formData();
		for (const [k, v] of fd.entries()) {
			raw[k] = typeof v === "string" ? v : "";
		}
	}

	const agreedRaw = raw.privacy_agreed;
	const privacyAgreed =
		agreedRaw === true ||
		agreedRaw === "true" ||
		agreedRaw === "on" ||
		agreedRaw === "同意する" ||
		agreedRaw === "1";

	const rawBrandSlug = cleanText(raw.brand_slug, 50).toLowerCase();
	const rawBrand = cleanText(raw.brand, 100);
	const normalizedSlug = normalizeBrandSlug(rawBrandSlug, rawBrand);

	return {
		interest_level: cleanText(raw.interest_level, 40),
		brand_slug: normalizedSlug,
		brand: rawBrand || BRAND_LABEL_MAP[normalizedSlug] || "ニコル・グループ",
		name: cleanText(raw.name, 120),
		email: cleanText(raw.email, 254),
		message: cleanText(raw.message, 2000),
		article_title: cleanText(raw.article_title, 300),
		source_url: cleanText(raw.source_url, 1000),
		privacy_agreed: privacyAgreed,
		company_website: cleanText(raw.company_website, 200),
	};
}

// D1非保存・ステートレス中継専用API（マガジン簡易登録モーダル用）
export const POST: APIRoute = async ({ request, locals }) => {
	try {
		const data = await parsePayload(request);

		// スパム対策ハニーポット
		if (data.company_website) {
			return new Response(
				JSON.stringify({ ok: true, referenceId: generateReferenceId(), status: "ignored" }),
				{ status: 200, headers: { "Content-Type": "application/json" } }
			);
		}

		const interestInfo = INTEREST_MAP[data.interest_level];
		const errors: string[] = [];
		if (!interestInfo) errors.push("ご希望の内容を選択してください。");
		if (data.interest_level === "other" && !data.message) {
			errors.push("お問い合わせ内容をご記入ください。");
		}
		if (!data.name) errors.push("お名前をご入力ください。");
		if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
			errors.push("正しいメールアドレスをご入力ください。");
		}
		if (!data.privacy_agreed) errors.push("プライバシー・ポリシーおよびご案内受信への同意が必要です。");

		if (errors.length > 0) {
			return new Response(JSON.stringify({ ok: false, error: errors[0], errors }), {
				status: 400,
				headers: { "Content-Type": "application/json" },
			});
		}

		const referenceId = generateReferenceId();
		const runtimeEnv = ((locals as any)?.runtime?.env || env || {}) as Record<string, any>;
		const formrunEndpoint = resolveQuickFormrunEndpoint(runtimeEnv, data.brand_slug);
		const brandDisplay = BRAND_LABEL_MAP[data.brand_slug] || data.brand;

		if (formrunEndpoint) {
			const formrunBody = new URLSearchParams();
			formrunBody.set("受付番号", referenceId);
			formrunBody.set("お問い合わせ種別", `【マガジン簡易登録】${interestInfo.label}`);
			formrunBody.set("ご関心・熱量", `${interestInfo.tier}：${interestInfo.label}`);
			formrunBody.set("対象ブランド", brandDisplay);
			formrunBody.set("お名前", data.name);
			formrunBody.set("メールアドレス", data.email);
			if (data.message) {
				formrunBody.set("お問い合わせ内容", data.message);
			}
			formrunBody.set("対象記事", data.article_title);
			formrunBody.set("遷移元URL", data.source_url);

			const forwardRes = await fetch(formrunEndpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					Accept: "application/json",
				},
				body: formrunBody.toString(),
			});

			if (!forwardRes.ok) {
				console.error("[quick-lead] formrun forward error:", forwardRes.status);
				return new Response(
					JSON.stringify({
						ok: false,
						error: "送信先との通信に失敗しました。時間をおいて再度お試しください。",
					}),
					{ status: 502, headers: { "Content-Type": "application/json" } }
				);
			}

			return new Response(
				JSON.stringify({
					ok: true,
					referenceId,
					brand: brandDisplay,
					status: "forwarded",
				}),
				{ status: 200, headers: { "Content-Type": "application/json" } }
			);
		}

		// ローカル検証・エンドポイント未設定時：DBには保存せず受付番号のみ返却
		return new Response(
			JSON.stringify({
				ok: true,
				referenceId,
				brand: brandDisplay,
				status: "accepted_no_storage",
			}),
			{ status: 200, headers: { "Content-Type": "application/json" } }
		);
	} catch (error) {
		console.error("[quick-lead] API error:", error);
		return new Response(
			JSON.stringify({
				ok: false,
				error: "送信処理中にエラーが発生しました。時間をおいて再度お試しください。",
			}),
			{ status: 500, headers: { "Content-Type": "application/json" } }
		);
	}
};
