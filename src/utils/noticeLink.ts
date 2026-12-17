// お知らせ（posts）の「クリックしたときに開くページ（link_url）」。
// 入力がある記事は、本文ページの代わりにそのURLを開く
import { getSiteUrl } from "./siteUrl";

/** 自社サイトとして扱うホスト。ここに一致するURLはサイト内リンクに直す */
const OWN_HOSTS = new Set([
	new URL(getSiteUrl(import.meta.env.SITE ? new URL(import.meta.env.SITE) : undefined)).host,
	"my-emdash-site.kaz130.workers.dev",
	"localhost:4321",
]);

/**
 * サイト内パス（/...）または http(s) のURLだけを有効なリンク先として返す。
 * 自社サイトのURLはサイト内パスに直し、自分自身へのリンクは無視する。
 */
export function getNoticeLink(post: any): string | null {
	const input = String(post?.data?.link_url ?? "").trim();
	let link: string;
	if (/^https?:\/\//i.test(input)) {
		if (!URL.canParse(input)) return null;
		const url = new URL(input);
		link = OWN_HOSTS.has(url.host) ? url.pathname.replace(/^\/{2,}/, "/") + url.search + url.hash : url.href;
	} else if (/^\/(?![/\\])/.test(input)) {
		link = input;
	} else {
		return null;
	}
	const path = link.replace(/[?#].*$/, "").replace(/\/$/, "");
	return path === `/news/${post.id || post.data?.slug}` ? null : link;
}

/** 一覧などで使う遷移先URL */
export function getNoticeUrl(post: any): string {
	return getNoticeLink(post) ?? `/news/${post.id || post.data?.slug}`;
}

/** タイトルの横に出す移動先の表示。自社サイト内のマガジン以外のページでは何も出さない */
export function getNoticeDestLabel(url: string): string | null {
	if (/^\/magazine(\/|$)/.test(url)) return "マガジン";
	return url.startsWith("http") ? "外部サイト" : null;
}
