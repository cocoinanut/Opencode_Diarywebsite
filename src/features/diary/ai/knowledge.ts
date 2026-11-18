import { readFile } from "node:fs/promises";
import path from "node:path";

export async function loadConflictRepairKnowledge() {
  return readFile(
    path.join(process.cwd(), "content", "relationship-knowledge", "conflict-repair.md"),
    "utf8"
  );
}
