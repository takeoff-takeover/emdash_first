import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

const d1Dir = '.wrangler/state/v3/d1/miniflare-D1DatabaseObject';
if (!fs.existsSync(d1Dir)) {
  console.error('D1 directory not found:', d1Dir);
  process.exit(1);
}

const files = fs.readdirSync(d1Dir);
// Get all candidate sqlite files sorted by mtime descending (most recently modified first)
const candidates = files
  .filter(f => f.endsWith('.sqlite') && !f.includes('metadata') && !f.includes('bak'))
  .map(f => ({ name: f, mtime: fs.statSync(path.join(d1Dir, f)).mtimeMs }))
  .sort((a, b) => b.mtime - a.mtime);

const dbFile = candidates[0]?.name;

if (!dbFile) {
  console.error('No D1 SQLite database file found in', d1Dir);
  process.exit(1);
}

const srcDb = path.join(d1Dir, dbFile);
const destDb = path.join('seed', 'backup.sqlite');

// Auto-heal guard: ensure translation_group & locale are populated across all collections and content_taxonomies
// (EmDash joins taxonomies via content_taxonomies.entry_id = ec_*.translation_group)
try {
  const db = new DatabaseSync(srcDb);
  let fixedTgTotal = 0;
  let fixedLocaleTotal = 0;

  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'ec_%'")
    .all()
    .map(t => t.name);

  for (const table of tables) {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
    if (cols.includes('translation_group')) {
      const r1 = db
        .prepare(`UPDATE ${table} SET translation_group = id WHERE translation_group IS NULL OR translation_group = ''`)
        .run();
      fixedTgTotal += r1.changes;
    }
    if (cols.includes('locale')) {
      const r2 = db
        .prepare(`UPDATE ${table} SET locale = 'ja' WHERE locale IS NULL OR locale = ''`)
        .run();
      fixedLocaleTotal += r2.changes;
    }
  }

  const ctExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = 'content_taxonomies'")
    .get();
  let fixedCtLocale = 0;
  if (ctExists) {
    const ctCols = db.prepare('PRAGMA table_info(content_taxonomies)').all().map(c => c.name);
    if (ctCols.includes('locale')) {
      const r3 = db
        .prepare("UPDATE content_taxonomies SET locale = 'ja' WHERE locale IS NULL OR locale = ''")
        .run();
      fixedCtLocale = r3.changes;
    }
  }

  db.close();

  if (fixedTgTotal > 0 || fixedLocaleTotal > 0 || fixedCtLocale > 0) {
    console.log(
      `[Auto-Heal] Repaired missing metadata: translation_group=${fixedTgTotal}, entry locale=${fixedLocaleTotal}, content_taxonomies locale=${fixedCtLocale}`
    );
  }
} catch (err) {
  console.warn('[Auto-Heal] Skipped metadata check due to error:', err.message);
}

fs.mkdirSync('seed', { recursive: true });
fs.copyFileSync(srcDb, destDb);
console.log(`Successfully backed up D1 database from ${srcDb} to ${destDb} (${fs.statSync(destDb).size} bytes)`);

// Also save DB file id so restore knows exact filename
fs.writeFileSync(path.join('seed', 'db-filename.txt'), dbFile, 'utf8');
console.log(`Saved D1 filename ${dbFile} to seed/db-filename.txt`);
