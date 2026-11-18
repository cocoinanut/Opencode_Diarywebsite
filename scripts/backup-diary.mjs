import { mkdir, readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cwd = process.cwd();
const backupRoot = path.resolve(
  cwd,
  process.env.DIARY_BACKUP_DIR ?? "backups/diary"
);
const keepCount = Number.parseInt(process.env.DIARY_BACKUP_KEEP ?? "30", 10);
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const filename = `diary-backup-${timestamp}.tar.gz`;
const outputPath = path.join(backupRoot, filename);

const candidates = [
  "data/diary.db",
  "data/diary.db-wal",
  "data/diary.db-shm",
  "public/uploads/diary",
];
const existingPaths = candidates.filter((candidate) =>
  existsSync(path.join(cwd, candidate))
);

if (existingPaths.length === 0) {
  console.error("No diary database or upload directory found to back up.");
  process.exit(1);
}

await mkdir(backupRoot, { recursive: true });

const result = spawnSync("tar", ["-czf", outputPath, ...existingPaths], {
  cwd,
  stdio: "inherit",
});

if (result.status !== 0) {
  console.error("Diary backup failed.");
  process.exit(result.status ?? 1);
}

if (Number.isFinite(keepCount) && keepCount > 0) {
  const files = (await readdir(backupRoot))
    .filter((file) => file.startsWith("diary-backup-") && file.endsWith(".tar.gz"))
    .sort()
    .reverse();

  for (const file of files.slice(keepCount)) {
    await rm(path.join(backupRoot, file), { force: true });
  }
}

console.log(`Diary backup created: ${outputPath}`);
