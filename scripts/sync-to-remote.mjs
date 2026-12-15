import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import { syncCmsMedia } from './sync-cms-media.mjs';

const WRANGLER_BIN = path.resolve('node_modules', 'wrangler', 'bin', 'wrangler.js');

function runWrangler(args, { inherit = false } = {}) {
  return execFileSync(process.execPath, [WRANGLER_BIN, ...args], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: inherit ? 'inherit' : ['pipe', 'pipe', 'ignore'],
  });
}

// 1. 環境変数の読み込み (.env) — CRLF・クォート両対応
if (fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf8');
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const idx = trimmed.indexOf('=');
      const key = trimmed.slice(0, idx).trim();
      let val = trimmed.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const EMDASH_URL = process.env.EMDASH_URL || 'https://my-emdash-site.kaz130.workers.dev';
const EMDASH_TOKEN = process.env.EMDASH_TOKEN;

const args = process.argv.slice(2);
const mediaOnly = args.includes('--media-only');

if (!EMDASH_TOKEN && mediaOnly) {
  console.error('❌ EMDASH_TOKEN is not set in .env! Cannot run --media-only sync.');
  process.exit(1);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.svg':
      return 'image/svg+xml';
    case '.gif':
      return 'image/gif';
    case '.pdf':
      return 'application/pdf';
    default:
      return 'application/octet-stream';
  }
}

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      results.push(file);
    }
  });
  return results;
}

function computeSha1(buffer) {
  return 'sha1:' + crypto.createHash('sha1').update(buffer).digest('hex');
}

// ==============================================================
// STEP 1: メディア画像の同期（Elementor / WordPress + X4 等）
// ==============================================================
async function syncMedia() {
  if (!EMDASH_TOKEN) {
    console.warn('\n⚠️ EMDASH_TOKEN が .env に未設定のため、メディアライブラリ（R2）API一括同期をスキップします。');
    console.warn('   （本番メディア一覧へ public/uploads を一括登録する場合は .env に EMDASH_TOKEN を設定してください）');
    return;
  }

  console.log('\n========================================');
  console.log('📦 [1/2] メディアライブラリの同期を開始...');
  console.log(`🌐 接続先: ${EMDASH_URL}`);
  console.log('========================================');

  // リモートの既存メディアファイル一覧とハッシュを取得
  console.log('🔍 リモートの登録済みメディアを取得中...');
  let existingRemoteFilenames = new Set();
  let existingRemoteHashes = new Set();
  try {
    const out = runWrangler(['d1', 'execute', 'my-emdash-site', '--remote', '--command', 'SELECT filename, content_hash FROM media;', '--json']);
    const parsed = JSON.parse(out);
    if (parsed && parsed[0] && parsed[0].results) {
      parsed[0].results.forEach(r => {
        if (r.filename) existingRemoteFilenames.add(r.filename);
        if (r.content_hash) existingRemoteHashes.add(r.content_hash);
      });
    }
  } catch (err) {
    console.warn('⚠️ D1からの既存一覧取得に失敗しました。API経由で続行します。');
  }

  console.log(`ℹ️ リモート登録済みメディア数: ${existingRemoteFilenames.size} 件`);

  // public/uploads 内の全ファイルをスキャン
  const allFiles = walk('public/uploads').filter(f => !f.endsWith('.DS_Store'));
  // WordPressの自動生成リサイズサムネイル (-300x200等) を除外してオリジナル原本のみ抽出
  const isResized = f => /-\d+x\d+\.(jpe?g|png|webp)$/i.test(f);
  const isRasterImage = f => /\.(jpe?g|png|webp|gif)$/i.test(f);
  const mainImages = allFiles.filter(f => !isResized(f) && isRasterImage(f));

  console.log(`📁 uploads 内のオリジナル画像: ${mainImages.length} 件`);

  // ファイル名またはハッシュですでに登録されているかチェック
  const toUpload = mainImages.filter(filePath => {
    const filename = path.basename(filePath);
    if (existingRemoteFilenames.has(filename)) return false;
    try {
      const buffer = fs.readFileSync(filePath);
      const hash = computeSha1(buffer);
      if (existingRemoteHashes.has(hash)) return false;
    } catch {}
    return true;
  });

  console.log(`🚀 新規アップロード対象: ${toUpload.length} 件`);

  if (toUpload.length === 0) {
    console.log('✅ すべての画像がリモートのメディアライブラリに同期済みです。');
    return;
  }

  const uploadEndpoint = `${EMDASH_URL}/_emdash/api/media`;
  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < toUpload.length; i++) {
    const filePath = toUpload[i];
    const filename = path.basename(filePath);
    const mimeType = getMimeType(filename);
    const progress = `[${i + 1}/${toUpload.length}]`;

    let uploaded = false;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const buffer = fs.readFileSync(filePath);
        const formData = new FormData();
        formData.append('file', new Blob([buffer], { type: mimeType }), filename);
        formData.append('alt', filename.replace(/[-_]/g, ' ').replace(/\.[^.]+$/, ''));

        const res = await fetch(uploadEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${EMDASH_TOKEN}`
          },
          body: formData
        });

        if (res.ok) {
          successCount++;
          uploaded = true;
          process.stdout.write(`\r  ${progress} ✔ 登録完了: ${filename.slice(0, 42).padEnd(42)}`);
          break;
        } else if (res.status === 503 || res.status === 429) {
          // レート制限やCPUリミット時は少し長めに待機
          await sleep(2000 * attempt);
        } else {
          console.error(`\n  ${progress} ❌ エラー (${res.status}): ${filename}`);
          break;
        }
      } catch (e) {
        await sleep(1500 * attempt);
      }
    }

    if (!uploaded) {
      failCount++;
    }

    // WorkersのCPUレート制限を回避するためウェイト（500ms）
    await sleep(500);
  }

  console.log(`\n\n🎉 メディア同期完了: 今回登録 ${successCount} 件, スキップ/エラー ${failCount} 件`);
}

// ==============================================================
// STEP 2: 記事（ec_posts / ec_magazine / ec_campaigns）の同期
// ==============================================================
async function syncArticles() {
  if (mediaOnly) return;

  console.log('\n========================================');
  console.log('📝 [2/3] 記事・マガジン・キャンペーン・拠点データの同期を開始...');
  console.log('========================================');

  const dbFilenameFile = path.join('seed', 'db-filename.txt');
  const dbFilename = fs.existsSync(dbFilenameFile)
    ? fs.readFileSync(dbFilenameFile, 'utf8').trim()
    : 'c5f74f54de1b54dfe248af0cae042e755774e9e90fc1e7dc6e84e3d6d7130474.sqlite';
  const localDbPath = path.join('.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject', dbFilename);
  if (!fs.existsSync(localDbPath)) {
    console.log('ℹ️ ローカルSQLiteが見つかりません。同期をスキップします。');
    return;
  }

  const db = new DatabaseSync(localDbPath, { readOnly: true });
  const escape = (str) => str != null ? `'${String(str).replace(/'/g, "''")}'` : 'NULL';
  const runSqlFile = (name, sqlContent, { inherit = true } = {}) => {
    const tempFile = path.join(os.tmpdir(), `emdash_${name}_${process.pid}.sql`);
    fs.writeFileSync(tempFile, sqlContent, 'utf8');
    try {
      runWrangler(['d1', 'execute', 'my-emdash-site', '--remote', '--file', tempFile, '-y'], { inherit });
    } finally {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
    }
  };

  // --- 1. ec_posts 同期 ---
  try {
    const localPosts = db.prepare('SELECT id, slug, status, title, excerpt, content, related_location, featured_image, featured_image_sp, published_at, locale FROM ec_posts').all();
    console.log(`ℹ️ [Posts] ローカル記事数: ${localPosts.length} 件`);

    let remoteSlugs = new Set();
    try {
      const out = runWrangler(['d1', 'execute', 'my-emdash-site', '--remote', '--command', 'SELECT slug FROM ec_posts;', '--json']);
      const parsed = JSON.parse(out);
      if (parsed?.[0]?.results) parsed[0].results.forEach(r => remoteSlugs.add(r.slug));
    } catch (err) {}

    const missingPosts = localPosts.filter(p => !remoteSlugs.has(p.slug));
    if (missingPosts.length > 0) {
      console.log(`🚀 [Posts] リモート未反映: ${missingPosts.length} 件`);
      const stmts = missingPosts.map(p =>
        `INSERT INTO ec_posts (id, slug, status, title, excerpt, content, related_location, featured_image, featured_image_sp, published_at, locale, created_at, updated_at) VALUES (${escape(p.id)}, ${escape(p.slug)}, ${escape(p.status || 'published')}, ${escape(p.title)}, ${escape(p.excerpt)}, ${escape(p.content)}, ${escape(p.related_location)}, ${escape(p.featured_image)}, ${escape(p.featured_image_sp)}, ${escape(p.published_at)}, ${escape(p.locale || 'en')}, datetime('now'), datetime('now'));`
      );
      runSqlFile('sync_posts', stmts.join('\n'));
      console.log('✅ [Posts] 同期完了');
    } else {
      console.log('✅ [Posts] すでにリモートと同期済みです。');
    }
  } catch (err) {
    console.warn('⚠️ [Posts] 同期中にスキップまたはエラー:', err.message);
  }

  // --- 2. ec_magazine 同期 ---
  try {
    const localMag = db.prepare('SELECT id, slug, status, title, excerpt, content, related_location, featured_image, featured_image_sp, published_at, locale FROM ec_magazine').all();
    console.log(`\nℹ️ [Magazine] ローカル記事数: ${localMag.length} 件`);

    let remoteMagSlugs = new Set();
    try {
      const out = runWrangler(['d1', 'execute', 'my-emdash-site', '--remote', '--command', 'SELECT slug FROM ec_magazine;', '--json']);
      const parsed = JSON.parse(out);
      if (parsed?.[0]?.results) parsed[0].results.forEach(r => remoteMagSlugs.add(r.slug));
    } catch (err) {}

    const missingMag = localMag.filter(m => !remoteMagSlugs.has(m.slug));
    if (missingMag.length > 0) {
      console.log(`🚀 [Magazine] リモート未反映: ${missingMag.length} 件`);
      const stmts = missingMag.map(m =>
        `INSERT OR REPLACE INTO ec_magazine (id, slug, status, title, excerpt, content, related_location, featured_image, featured_image_sp, published_at, locale, created_at, updated_at) VALUES (${escape(m.id)}, ${escape(m.slug)}, ${escape(m.status || 'published')}, ${escape(m.title)}, ${escape(m.excerpt)}, ${escape(m.content)}, ${escape(m.related_location)}, ${escape(m.featured_image)}, ${escape(m.featured_image_sp)}, ${escape(m.published_at)}, ${escape(m.locale || 'en')}, datetime('now'), datetime('now'));`
      );
      runSqlFile('sync_magazine', stmts.join('\n'));
      console.log('✅ [Magazine] 同期完了');
    } else {
      console.log('✅ [Magazine] すでにリモートと同期済みです。');
    }
  } catch (err) {
    console.warn('⚠️ [Magazine] 同期中にエラー:', err.message);
  }

  // --- 3. ec_campaigns 同期 ---
  try {
    // リモートにテーブルがなければ作成
    const ddl = `
      CREATE TABLE IF NOT EXISTS ec_campaigns (
        id TEXT PRIMARY KEY,
        slug TEXT,
        status TEXT DEFAULT 'published',
        author_id TEXT,
        primary_byline_id TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        published_at TEXT DEFAULT (datetime('now')),
        scheduled_at TEXT,
        deleted_at TEXT,
        version INTEGER DEFAULT 1,
        live_revision_id TEXT,
        draft_revision_id TEXT,
        locale TEXT NOT NULL DEFAULT 'ja',
        translation_group TEXT,
        title TEXT NOT NULL DEFAULT '',
        brand TEXT DEFAULT 'BMW',
        category TEXT DEFAULT '新車',
        period_start TEXT,
        period_end TEXT,
        period_text TEXT,
        featured_image TEXT,
        featured_image_sp TEXT,
        excerpt TEXT,
        content JSON,
        target_locations TEXT,
        cta_label TEXT DEFAULT '詳しく見る',
        cta_url TEXT DEFAULT '/contact',
        layout_type TEXT DEFAULT '2col'
      );
    `;
    runSqlFile('create_campaigns', ddl, { inherit: false });

    const localCamp = db.prepare('SELECT * FROM ec_campaigns').all();
    console.log(`\nℹ️ [Campaigns] ローカル件数: ${localCamp.length} 件`);

    let remoteCampSlugs = new Set();
    try {
      const out = runWrangler(['d1', 'execute', 'my-emdash-site', '--remote', '--command', 'SELECT slug FROM ec_campaigns;', '--json']);
      const parsed = JSON.parse(out);
      if (parsed?.[0]?.results) parsed[0].results.forEach(r => remoteCampSlugs.add(r.slug));
    } catch (err) {}

    const missingCamp = localCamp.filter(c => !remoteCampSlugs.has(c.slug));
    if (missingCamp.length > 0) {
      console.log(`🚀 [Campaigns] リモート未反映: ${missingCamp.length} 件`);
      const stmts = missingCamp.map(c =>
        `INSERT OR REPLACE INTO ec_campaigns (id, slug, status, title, brand, category, period_text, period_start, period_end, featured_image, featured_image_sp, excerpt, content, target_locations, cta_label, cta_url, layout_type, published_at, locale, created_at, updated_at) VALUES (${escape(c.id)}, ${escape(c.slug)}, ${escape(c.status || 'published')}, ${escape(c.title)}, ${escape(c.brand)}, ${escape(c.category)}, ${escape(c.period_text)}, ${escape(c.period_start)}, ${escape(c.period_end)}, ${escape(c.featured_image)}, ${escape(c.featured_image_sp)}, ${escape(c.excerpt)}, ${escape(c.content)}, ${escape(c.target_locations)}, ${escape(c.cta_label)}, ${escape(c.cta_url)}, ${escape(c.layout_type || '2col')}, ${escape(c.published_at)}, ${escape(c.locale || 'ja')}, datetime('now'), datetime('now'));`
      );
      runSqlFile('sync_campaigns', stmts.join('\n'));
      console.log('✅ [Campaigns] 同期完了');
    } else {
      console.log('✅ [Campaigns] すでにリモートと同期済みです。');
    }
  } catch (err) {
    console.warn('⚠️ [Campaigns] 同期中にエラー:', err.message);
  }

  // --- 4. ec_locations（拠点写真・ギャラリー）同期 ---
  try {
    const localLocs = db.prepare(`
      SELECT slug, featured_image, gallery,
        gallery_image_1, gallery_caption_1,
        gallery_image_2, gallery_caption_2,
        gallery_image_3, gallery_caption_3,
        gallery_image_4, gallery_caption_4,
        gallery_image_5, gallery_caption_5,
        gallery_image_6, gallery_caption_6
      FROM ec_locations
    `).all();
    console.log(`\nℹ️ [Locations] ローカル拠点数: ${localLocs.length} 件`);
    if (localLocs.length > 0) {
      const stmts = localLocs.map(r => `UPDATE ec_locations SET
        featured_image = ${escape(r.featured_image)},
        gallery = ${escape(r.gallery)},
        gallery_image_1 = ${escape(r.gallery_image_1)}, gallery_caption_1 = ${escape(r.gallery_caption_1)},
        gallery_image_2 = ${escape(r.gallery_image_2)}, gallery_caption_2 = ${escape(r.gallery_caption_2)},
        gallery_image_3 = ${escape(r.gallery_image_3)}, gallery_caption_3 = ${escape(r.gallery_caption_3)},
        gallery_image_4 = ${escape(r.gallery_image_4)}, gallery_caption_4 = ${escape(r.gallery_caption_4)},
        gallery_image_5 = ${escape(r.gallery_image_5)}, gallery_caption_5 = ${escape(r.gallery_caption_5)},
        gallery_image_6 = ${escape(r.gallery_image_6)}, gallery_caption_6 = ${escape(r.gallery_caption_6)},
        updated_at = datetime('now')
      WHERE slug = ${escape(r.slug)};`);
      runSqlFile('sync_locations', stmts.join('\n'));
      console.log('✅ [Locations] 同期完了');
    }
  } catch (err) {
    console.warn('⚠️ [Locations] 同期中にエラー:', err.message);
  } finally {
    db.close();
  }
}

// 実行
(async () => {
  try {
    await syncCmsMedia({ apply: true });
    await syncMedia();
    await syncArticles();
    console.log('\n🌟 すべての同期処理が完了しました！');
  } catch (err) {
    console.error('❌ 同期処理失敗:', err);
    process.exit(1);
  }
})();
