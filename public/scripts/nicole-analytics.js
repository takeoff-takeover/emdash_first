/**
 * nicole-analytics.js
 * ニコル・グループ公式サイト カスタムイベント計測スクリプト（本番環境のみ読み込み）
 * Google タグ（GTM-PVQ7MTNS）経由で GA4 へカスタムイベントを送信する。
 */
(function () {
	"use strict";

	if (window.__nicoleAnalyticsInitialized) return;
	window.__nicoleAnalyticsInitialized = true;

	/**
	 * 安全に gtag イベントを送信する共通ヘルパー
	 * @param {string} eventName
	 * @param {Record<string, any>} [params]
	 */
	function trackEvent(eventName, params) {
		if (!eventName) return;
		window.dataLayer = window.dataLayer || [];
		var payload = Object.assign(
			{
				page_path: window.location.pathname,
				page_title: document.title,
			},
			params || {},
		);

		if (typeof window.gtag === "function") {
			window.gtag("event", eventName, payload);
		} else {
			window.dataLayer.push(["event", eventName, payload]);
		}
	}

	window.nicoleTrack = trackEvent;

	/**
	 * クリックされた要素が画面上のどのエリアに属するかを判定
	 * @param {Element} el
	 * @returns {string}
	 */
	function detectClickArea(el) {
		if (el.closest("header, .nicole-header, #masthead")) return "header";
		if (el.closest("footer, .nicole-footer, #colophon")) return "footer";
		if (el.closest("#nicole-floating-dock, .nicole-floating-dock")) return "floating_dock";
		if (el.closest("aside, .sr-sidebar, .sidebar-card")) return "sidebar";
		if (el.closest(".cms-cta-wrapper")) return "article_cta";
		if (el.closest(".cmp-hero, .sr-hero, .page-hero")) return "hero";
		if (el.closest(".dept-accordion, .dept-card")) return "location_department";
		if (el.closest(".article-share-bar, .share-buttons")) return "share_bar";
		return "content";
	}

	/**
	 * 要素のラベル文字列を整形取得
	 * @param {Element} el
	 * @returns {string}
	 */
	function getCleanText(el) {
		var text = (el.getAttribute("data-ga-label") || el.getAttribute("aria-label") || el.textContent || "")
			.replace(/\s+/g, " ")
			.trim();
		return text.slice(0, 100);
	}

	/**
	 * SNSシェアボタンの種別を判定
	 * @param {Element} el
	 * @returns {string}
	 */
	function detectShareMethod(el) {
		if (el.id === "btn-copy-url" || el.classList.contains("share-btn-copy")) return "copy_url";
		if (el.classList.contains("share-btn-x")) return "x";
		if (el.classList.contains("share-btn-threads")) return "threads";
		if (el.classList.contains("share-btn-facebook")) return "facebook";
		if (el.classList.contains("share-btn-line")) return "line";
		if (el.classList.contains("share-btn-whatsapp")) return "whatsapp";
		if (el.classList.contains("share-btn-sms")) return "sms";
		return "other";
	}

	/**
	 * クリックイベントの一元トラッキング（イベント委譲）
	 */
	document.addEventListener(
		"click",
		function (event) {
			var target = event.target;
			if (!(target instanceof Element)) return;

			// 1. 明示的な data-ga-event 属性がある場合（最優先）
			var explicitEl = target.closest("[data-ga-event]");
			if (explicitEl) {
				var customName = explicitEl.getAttribute("data-ga-event");
				trackEvent(customName, {
					event_label: getCleanText(explicitEl),
					event_category: explicitEl.getAttribute("data-ga-category") || undefined,
					link_url: explicitEl.getAttribute("href") || undefined,
					click_area: detectClickArea(explicitEl),
				});
				return;
			}

			var interactiveEl = target.closest("a, button");
			if (!interactiveEl) return;

			var href = (interactiveEl.getAttribute("href") || "").trim();
			var clickArea = detectClickArea(interactiveEl);
			var label = getCleanText(interactiveEl);

			// 2. 電話タップ・クリック（tel:）
			if (href.toLowerCase().startsWith("tel:")) {
				var phoneNumber = href.replace(/^tel:/i, "").trim();
				trackEvent("tel_click", {
					phone_number: phoneNumber,
					link_text: label || phoneNumber,
					click_area: clickArea,
				});
				return;
			}

			// 3. メールリンク（mailto:）
			if (href.toLowerCase().startsWith("mailto:")) {
				trackEvent("mailto_click", {
					link_text: label,
					click_area: clickArea,
				});
				return;
			}

			// 4. Googleマップ・ルート案内クリック
			if (
				interactiveEl.classList.contains("btn-sidebar-route") ||
				/google\.com\/maps|maps\.google\.|maps\.app\.goo\.gl/i.test(href)
			) {
				trackEvent("map_route_click", {
					link_text: label || "Google Maps",
					link_url: href,
					click_area: clickArea,
				});
				return;
			}

			// 5. SNSシェア・URLコピー
			if (interactiveEl.classList.contains("share-btn-round") || interactiveEl.id === "btn-copy-url") {
				trackEvent("share_click", {
					share_method: detectShareMethod(interactiveEl),
					link_text: label,
					click_area: clickArea,
				});
				return;
			}

			// 6. 簡単お問い合わせモーダル起動ボタン
			if (interactiveEl.hasAttribute("data-quick-lead-trigger")) {
				trackEvent("cta_click", {
					cta_label: label || "簡単お問い合わせ",
					cta_type: "quick_modal",
					cta_url: "#quick-lead-modal",
					click_area: clickArea,
				});
				return;
			}

			// 7. 記事内・キャンペーン内・主要CTAボタン・お問い合わせ導線
			var isCmsCta = interactiveEl.classList.contains("cms-cta-btn");
			var isCampaignCta = interactiveEl.classList.contains("cmp-btn-cta");
			var isContactLink =
				interactiveEl.classList.contains("js-contact-link") ||
				/^\/contact(\/|\?|$)/i.test(href) ||
				/nicole\.co\.jp\/contact/i.test(href);
			var isFacilityCta =
				interactiveEl.classList.contains("btn-facility-view") ||
				interactiveEl.classList.contains("btn-hub-link");

			if (isCmsCta || isCampaignCta || isContactLink || isFacilityCta) {
				var ctaType = isCmsCta
					? "cms_cta"
					: isCampaignCta
						? "campaign_cta"
						: isFacilityCta
							? "facility_link"
							: "contact_link";
				trackEvent("cta_click", {
					cta_label: label,
					cta_type: ctaType,
					cta_url: href || undefined,
					click_area: clickArea,
				});
				return;
			}
		},
		{ capture: true, passive: true },
	);
})();
