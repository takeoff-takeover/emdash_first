// public/scripts/entrance-motion-init.js
// Nicole Scroll-Driven Progressive Reveals (OSネイティブスクロール採用・Lenisホイール乗っ取り廃止)

(function () {
	// Scroll Reveal Observer (IntersectionObserver)
	const initObserver = () => {
		const revealElements = document.querySelectorAll(
			".motion-reveal, .motion-reveal--scale, .motion-reveal--slide-left, .motion-stagger-wave, [data-motion-reveal]"
		);

		if ("IntersectionObserver" in window) {
			const observer = new IntersectionObserver(
				(entries, obs) => {
					entries.forEach((entry) => {
						if (entry.isIntersecting) {
							entry.target.classList.add("is-inview");
							// 一度表示されたら監視解除
							obs.unobserve(entry.target);
						}
					});
				},
				{
					root: null,
					rootMargin: "0px 0px -6% 0px", // 画面下部から6%手前で滑らかに発火
					threshold: 0.05,
				}
			);

			revealElements.forEach((el) => observer.observe(el));
		} else {
			revealElements.forEach((el) => el.classList.add("is-inview"));
		}
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initObserver);
	} else {
		initObserver();
	}
})();
