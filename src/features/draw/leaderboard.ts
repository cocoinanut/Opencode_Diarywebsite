import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type Difficulty = "easy" | "medium" | "hard";

export interface LeaderboardEntry {
  username: string;
  score: number;
  createdAt: string;
}

export interface LeaderboardData {
  easy: LeaderboardEntry[];
  medium: LeaderboardEntry[];
  hard: LeaderboardEntry[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const LEADERBOARD_FILE = path.join(DATA_DIR, "leaderboard.json");
const MAX_ENTRIES = 10;

const EMPTY_LEADERBOARD: LeaderboardData = {
  easy: [],
  medium: [],
  hard: [],
};

function normalizeUsername(username: string) {
  return username.trim().slice(0, 20);
}

function sanitizeEntry(entry: Partial<LeaderboardEntry>): LeaderboardEntry | null {
  const username =
    typeof entry.username === "string" ? normalizeUsername(entry.username) : "";
  const score =
    typeof entry.score === "number" && Number.isFinite(entry.score)
      ? Math.max(0, Math.floor(entry.score))
      : NaN;
  const createdAt =
    typeof entry.createdAt === "string" && entry.createdAt
      ? entry.createdAt
      : new Date().toISOString();

  if (!username || Number.isNaN(score)) {
    return null;
  }

  return { username, score, createdAt };
}

function normalizeDifficulty(value: unknown): Difficulty | null {
  if (value === "easy" || value === "medium" || value === "hard") {
    return value;
  }

  return null;
}

function sortAndTrim(entries: LeaderboardEntry[]) {
  return [...entries]
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return a.createdAt.localeCompare(b.createdAt);
    })
    .slice(0, MAX_ENTRIES);
}

function normalizeLeaderboard(raw: unknown): LeaderboardData {
  if (!raw || typeof raw !== "object") {
    return EMPTY_LEADERBOARD;
  }

  const result: LeaderboardData = {
    easy: [],
    medium: [],
    hard: [],
  };

  for (const difficulty of ["easy", "medium", "hard"] as const) {
    const entries = (raw as Record<string, unknown>)[difficulty];
    if (!Array.isArray(entries)) {
      continue;
    }

    result[difficulty] = sortAndTrim(
      entries
        .map((entry) =>
          entry && typeof entry === "object"
            ? sanitizeEntry(entry as Partial<LeaderboardEntry>)
            : null
        )
        .filter((entry): entry is LeaderboardEntry => entry !== null)
    );
  }

  return result;
}

async function ensureLeaderboardFile() {
  await mkdir(DATA_DIR, { recursive: true });

  try {
    await readFile(LEADERBOARD_FILE, "utf8");
  } catch {
    await writeFile(
      LEADERBOARD_FILE,
      JSON.stringify(EMPTY_LEADERBOARD, null, 2),
      "utf8"
    );
  }
}

export async function readLeaderboard() {
  await ensureLeaderboardFile();
  const raw = await readFile(LEADERBOARD_FILE, "utf8");

  try {
    return normalizeLeaderboard(JSON.parse(raw));
  } catch {
    return EMPTY_LEADERBOARD;
  }
}

export async function writeLeaderboard(data: LeaderboardData) {
  await ensureLeaderboardFile();
  await writeFile(LEADERBOARD_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function addLeaderboardEntry(input: {
  difficulty: unknown;
  username: unknown;
  score: unknown;
}) {
  const difficulty = normalizeDifficulty(input.difficulty);
  const entry = sanitizeEntry({
    username: typeof input.username === "string" ? input.username : "",
    score: typeof input.score === "number" ? input.score : NaN,
    createdAt: new Date().toISOString(),
  });

  if (!difficulty || !entry) {
    return null;
  }

  const leaderboard = await readLeaderboard();

  leaderboard[difficulty] = sortAndTrim([
    ...leaderboard[difficulty],
    entry,
  ]);

  await writeLeaderboard(leaderboard);

  return leaderboard;
}
