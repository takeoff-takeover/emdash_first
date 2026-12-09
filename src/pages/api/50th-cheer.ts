import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

const COUNTER_ID = "main";
const MAX_DELTA_PER_REQUEST = 150;

// Workerインスタンス内でDDL実行を1回だけに抑えるキャッシュ
let tableEnsured = false;

function resolveDb(locals: App.Locals) {
	try {
		return (locals as any)?.runtime?.env?.DB || (env as any)?.DB || null;
	} catch {
		return null;
	}
}

async function ensureTable(db: any) {
	if (tableEnsured || !db) return;
	await db
		.prepare(
			`CREATE TABLE IF NOT EXISTS nicole50_cheers (
				id TEXT PRIMARY KEY,
				count INTEGER NOT NULL DEFAULT 0,
				updated_at TEXT NOT NULL
			)`
		)
		.run();
	tableEnsured = true;
}

// 現在の合計お祝い数を取得 (GET /api/50th-cheer)
export const GET: APIRoute = async ({ locals }) => {
	try {
		const db = resolveDb(locals);
		let count = 0;

		if (db) {
			try {
				const row = await db
					.prepare("SELECT count FROM nicole50_cheers WHERE id = ?")
					.bind(COUNTER_ID)
					.first();
				if (row && typeof (row as any).count === "number") {
					count = (row as any).count;
				}
			} catch {
				// テーブル未作成時は0を返す（無駄な書き込みをしない）
				count = 0;
			}
		}

		return new Response(JSON.stringify({ ok: true, count }), {
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
			},
		});
	} catch (e: any) {
		return new Response(JSON.stringify({ ok: false, error: e?.message || "unknown error" }), {
			status: 500,
			headers: { "Content-Type": "application/json" },
		});
	}
};

// まとめ加算 (POST /api/50th-cheer, body: { delta: number })
export const POST: APIRoute = async ({ request, locals, url }) => {
	try {
		// クロスオリジンの不正POSTを簡易ブロック
		const origin = request.headers.get("origin");
		if (origin && origin !== url.origin) {
			return new Response(JSON.stringify({ ok: false, error: "forbidden origin" }), {
				status: 403,
				headers: { "Content-Type": "application/json" },
			});
		}

		// sendBeacon (text/plain) と fetch (application/json) の両方を受理
		const rawText = await request.text();
		let parsed: Record<string, unknown> = {};
		try {
			parsed = rawText ? JSON.parse(rawText) : {};
		} catch {
			parsed = {};
		}

		const rawDelta = Number(parsed?.delta);
		if (!Number.isFinite(rawDelta) || rawDelta < 1) {
			return new Response(JSON.stringify({ ok: false, error: "invalid delta" }), {
				status: 400,
				headers: { "Content-Type": "application/json" },
			});
		}

		// 1リクエストあたりの加算上限でBot連打・異常値をガード
		const delta = Math.min(Math.floor(rawDelta), MAX_DELTA_PER_REQUEST);
		const db = resolveDb(locals);

		if (!db) {
			return new Response(JSON.stringify({ ok: false, error: "db unavailable" }), {
				status: 503,
				headers: { "Content-Type": "application/json" },
			});
		}

		await ensureTable(db);
		const now = new Date().toISOString();

		// 1クエリで加算と最新値取得を完結（D1書き込み1行・読み取り1行）
		const row = await db
			.prepare(
				`INSERT INTO nicole50_cheers (id, count, updated_at)
				 VALUES (?, ?, ?)
				 ON CONFLICT(id) DO UPDATE SET
				   count = count + excluded.count,
				   updated_at = excluded.updated_at
				 RETURNING count`
			)
			.bind(COUNTER_ID, delta, now)
			.first();

		const count = row && typeof (row as any).count === "number" ? (row as any).count : delta;

		return new Response(JSON.stringify({ ok: true, count, added: delta }), {
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
			},
		});
	} catch (e: any) {
		return new Response(JSON.stringify({ ok: false, error: e?.message || "unknown error" }), {
			status: 500,
			headers: { "Content-Type": "application/json" },
		});
	}
};
