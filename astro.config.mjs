import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { editorialToolsPlugin } from "./src/plugins/editorial-tools/index";

export default defineConfig({
	site: process.env.SITE_URL || process.env.PUBLIC_SITE_URL || "https://my-emdash-site.kaz130.workers.dev",
	output: "server",
	adapter: cloudflare(),
	i18n: {
		defaultLocale: "ja",
		locales: ["ja"],
		routing: {
			prefixDefaultLocale: false,
		},
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [editorialToolsPlugin()],
		}),
	],
	devToolbar: { enabled: false },
	server: { host: true, port: 4321 },
});
