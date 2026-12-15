import fs from 'fs';
import path from 'path';

const seedDb = path.join('seed', 'backup.sqlite');
if (!fs.existsSync(seedDb)) {
  console.log('No seed/backup.sqlite found, skipping restore.');
  process.exit(0);
}

const dbFilenameFile = path.join('seed', 'db-filename.txt');
const dbFilename = fs.existsSync(dbFilenameFile)
  ? fs.readFileSync(dbFilenameFile, 'utf8').trim()
  : 'c5f74f54de1b54dfe248af0cae042e755774e9e90fc1e7dc6e84e3d6d7130474.sqlite';

const targetDir = path.join('.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
const targetDb = path.join(targetDir, dbFilename);

fs.mkdirSync(targetDir, { recursive: true });

const force = process.argv.includes('--force');

// Always restore if force flag is given or file does not exist
if (!fs.existsSync(targetDb) || force) {
  // Remove stale SQLite WAL/SHM files so Miniflare never reads outdated WAL frames after restore
  for (const suffix of ['-wal', '-shm']) {
    const sidecar = `${targetDb}${suffix}`;
    if (fs.existsSync(sidecar)) {
      try {
        fs.rmSync(sidecar, { force: true });
        console.log(`[Restore] Removed stale ${path.basename(sidecar)}`);
      } catch (err) {
        console.warn(`[Restore] Warning: could not remove ${sidecar}: ${err.message}`);
      }
    }
  }
  fs.copyFileSync(seedDb, targetDb);
  console.log(`[Restore] Copied D1 database to ${targetDb} (${fs.statSync(targetDb).size} bytes)`);
} else {
  console.log(`[Restore] Existing D1 database found at ${targetDb}, skipping overwrite (use --force to overwrite).`);
}
