#!/usr/bin/env node
/**
 * Nicole Group 標準画像最適化スクリプト（長辺最大 2400px / WebP 品質 85%）
 *
 * 使い方:
 *   node scripts/optimize-image.mjs <入力ファイルまたはフォルダ> [出力ファイルまたはフォルダ] [--max=2400] [--quality=85]
 *
 * 例:
 *   node scripts/optimize-image.mjs photo.jpg public/uploads/locations/sample/01-exterior.webp
 *   node scripts/optimize-image.mjs ./raw-photos public/uploads/2026/12
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff", ".bmp"]);
const PASSTHROUGH_EXTS = new Set([".svg", ".gif"]);

function parseArgs(argv) {
	const positional = [];
	let maxEdge = 2400;
	let quality = 85;
	let skipSmallWebp = true;

	for (const arg of argv) {
		if (arg.startsWith("--max=")) {
			const n = Number(arg.slice(6));
			if (Number.isFinite(n) && n >= 100) maxEdge = Math.floor(n);
		} else if (arg.startsWith("--quality=")) {
			const n = Number(arg.slice(10));
			if (Number.isFinite(n) && n >= 1 && n <= 100) quality = Math.floor(n);
		} else if (arg === "--force") {
			skipSmallWebp = false;
		} else if (!arg.startsWith("--")) {
			positional.push(arg);
		}
	}

	return { input: positional[0], output: positional[1], maxEdge, quality, skipSmallWebp };
}

function formatSize(bytes) {
	if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
	return `${Math.round(bytes / 1024)}KB`;
}

export async function optimizeSingleFile(srcPath, dstPath, { maxEdge = 2400, quality = 85, skipSmallWebp = true } = {}) {
	const ext = path.extname(srcPath).toLowerCase();
	fs.mkdirSync(path.dirname(dstPath), { recursive: true });

	if (PASSTHROUGH_EXTS.has(ext)) {
		fs.copyFileSync(srcPath, dstPath);
		const size = fs.statSync(dstPath).size;
		return { srcPath, dstPath, origSize: size, newSize: size, skipped: true };
	}

	if (!IMAGE_EXTS.has(ext)) {
		return null;
	}

	const origSize = fs.statSync(srcPath).size;
	const meta = await sharp(srcPath).metadata();
	const origW = meta.width || 0;
	const origH = meta.height || 0;
	const maxDim = Math.max(origW, origH);

	// 出力パスは .webp に統一
	const finalDst = dstPath.replace(/\.[^.]+$/, ".webp");

	if (skipSmallWebp && ext === ".webp" && maxDim > 0 && maxDim <= maxEdge && origSize <= 400 * 1024) {
		if (path.resolve(srcPath) !== path.resolve(finalDst)) {
			fs.copyFileSync(srcPath, finalDst);
		}
		return { srcPath, dstPath: finalDst, origSize, newSize: origSize, width: origW, height: origH, skipped: true };
	}

	const pipeline = sharp(srcPath)
		.rotate()
		.resize({
			width: maxEdge,
			height: maxEdge,
			fit: "inside",
			withoutEnlargement: true,
		})
		.webp({ quality, effort: 5 });

	const buffer = await pipeline.toBuffer();
	const outMeta = await sharp(buffer).metadata();
	fs.writeFileSync(finalDst, buffer);

	return {
		srcPath,
		dstPath: finalDst,
		origSize,
		newSize: buffer.length,
		width: outMeta.width,
		height: outMeta.height,
		skipped: false,
	};
}

async function runCli() {
	const opts = parseArgs(process.argv.slice(2));
	if (!opts.input) {
		console.error("Usage: node scripts/optimize-image.mjs <input> [output] [--max=2400] [--quality=85]");
		process.exit(1);
	}

	const srcAbs = path.resolve(opts.input);
	if (!fs.existsSync(srcAbs)) {
		console.error(`Input not found: ${srcAbs}`);
		process.exit(1);
	}

	const stat = fs.statSync(srcAbs);
	const results = [];

	if (stat.isFile()) {
		const dstAbs = opts.output
			? path.resolve(opts.output)
			: srcAbs.replace(/\.[^.]+$/, ".webp");
		const res = await optimizeSingleFile(srcAbs, dstAbs, opts);
		if (res) results.push(res);
	} else if (stat.isDirectory()) {
		const outDir = opts.output ? path.resolve(opts.output) : srcAbs;
		const queue = [];
		const collect = (dir) => {
			for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
				const full = path.join(dir, entry.name);
				if (entry.isDirectory()) collect(full);
				else if (entry.isFile()) {
					const ext = path.extname(entry.name).toLowerCase();
					if (IMAGE_EXTS.has(ext) || PASSTHROUGH_EXTS.has(ext)) {
						const rel = path.relative(srcAbs, full);
						const target = path.join(outDir, PASSTHROUGH_EXTS.has(ext) ? rel : rel.replace(/\.[^.]+$/, ".webp"));
						queue.push([full, target]);
					}
				}
			}
		};
		collect(srcAbs);
		for (const [full, target] of queue) {
			const res = await optimizeSingleFile(full, target, opts);
			if (res) results.push(res);
		}
	}

	let totalOrig = 0;
	let totalNew = 0;
	for (const r of results) {
		totalOrig += r.origSize;
		totalNew += r.newSize;
		const ratio = r.origSize > 0 ? Math.round((1 - r.newSize / r.origSize) * 100) : 0;
		const tag = r.skipped ? "SKIP" : `-${ratio}%`;
		console.log(`[${tag}] ${path.basename(r.srcPath)} (${formatSize(r.origSize)}) -> ${path.basename(r.dstPath)} (${formatSize(r.newSize)}${r.width ? `, ${r.width}x${r.height}` : ""})`);
	}
	const totalRatio = totalOrig > 0 ? Math.round((1 - totalNew / totalOrig) * 100) : 0;
	console.log(`Total: ${results.length} file(s), ${formatSize(totalOrig)} -> ${formatSize(totalNew)} (-${totalRatio}%)`);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("optimize-image.mjs")) {
	runCli().catch((err) => {
		console.error(err);
		process.exit(1);
	});
}
