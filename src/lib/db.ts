import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";

const MIGRATIONS = [
  {
    id: "20260605000000_init_diary",
    sql: `
      CREATE TABLE diary_notebooks (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        icon TEXT NOT NULL DEFAULT 'BookOpen',
        color TEXT NOT NULL DEFAULT '#7c3aed',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX diary_notebooks_sort_order_idx
        ON diary_notebooks(sort_order);

      CREATE TABLE diary_entries (
        id TEXT PRIMARY KEY,
        notebook_id TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        excerpt TEXT NOT NULL DEFAULT '',
        mood TEXT NOT NULL DEFAULT '',
        author TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'published',
        entry_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (notebook_id)
          REFERENCES diary_notebooks(id)
          ON DELETE CASCADE
          ON UPDATE CASCADE
      );

      CREATE INDEX diary_entries_notebook_entry_date_idx
        ON diary_entries(notebook_id, entry_date);

      CREATE INDEX diary_entries_entry_date_idx
        ON diary_entries(entry_date);

      CREATE TABLE diary_tags (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE diary_entry_tags (
        entry_id TEXT NOT NULL,
        tag_id TEXT NOT NULL,
        PRIMARY KEY (entry_id, tag_id),
        FOREIGN KEY (entry_id)
          REFERENCES diary_entries(id)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        FOREIGN KEY (tag_id)
          REFERENCES diary_tags(id)
          ON DELETE CASCADE
          ON UPDATE CASCADE
      );

      CREATE TABLE diary_attachments (
        id TEXT PRIMARY KEY,
        entry_id TEXT,
        url TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'image',
        caption TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (entry_id)
          REFERENCES diary_entries(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE
      );

      CREATE INDEX diary_attachments_entry_id_idx
        ON diary_attachments(entry_id);
    `,
  },
  {
    id: "20260605010000_add_notebook_archive",
    sql: `
      ALTER TABLE diary_notebooks
        ADD COLUMN archived_at TEXT;

      CREATE INDEX diary_notebooks_archived_at_idx
        ON diary_notebooks(archived_at);
    `,
  },
  {
    id: "20260605020000_add_entry_search_index",
    sql: `
      CREATE TABLE diary_entries_search (
        entry_id TEXT PRIMARY KEY,
        notebook_id TEXT NOT NULL,
        title TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        tags TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (entry_id)
          REFERENCES diary_entries(id)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        FOREIGN KEY (notebook_id)
          REFERENCES diary_notebooks(id)
          ON DELETE CASCADE
          ON UPDATE CASCADE
      );

      CREATE INDEX diary_entries_search_notebook_id_idx
        ON diary_entries_search(notebook_id);

      INSERT INTO diary_entries_search (
        entry_id,
        notebook_id,
        title,
        body,
        tags,
        updated_at
      )
      SELECT
        e.id,
        e.notebook_id,
        e.title,
        e.content || ' ' || e.excerpt,
        '',
        e.updated_at
      FROM diary_entries e;
    `,
  },
  {
    id: "20260605030000_add_attachment_metadata",
    sql: `
      ALTER TABLE diary_attachments
        ADD COLUMN original_name TEXT NOT NULL DEFAULT '';

      ALTER TABLE diary_attachments
        ADD COLUMN storage_path TEXT NOT NULL DEFAULT '';

      ALTER TABLE diary_attachments
        ADD COLUMN size_bytes INTEGER NOT NULL DEFAULT 0;

      ALTER TABLE diary_attachments
        ADD COLUMN width INTEGER;

      ALTER TABLE diary_attachments
        ADD COLUMN height INTEGER;
    `,
  },
  {
    id: "20260605040000_add_diary_users",
    sql: `
      CREATE TABLE diary_users (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT '#64748b',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      INSERT INTO diary_users (id, slug, name, color)
      VALUES
        ('user_harvey', 'harvey', 'Harvey', '#0ea5e9'),
        ('user_coco', 'coco', 'Coco', '#ec4899');

      ALTER TABLE diary_entries
        ADD COLUMN author_user_id TEXT;

      CREATE INDEX diary_entries_author_user_id_idx
        ON diary_entries(author_user_id);
    `,
  },
  {
    id: "20260605050000_add_diary_ai",
    sql: `
      CREATE TABLE diary_ai_jobs (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        input_json TEXT NOT NULL DEFAULT '{}',
        result_json TEXT NOT NULL DEFAULT '{}',
        error TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX diary_ai_jobs_type_created_at_idx
        ON diary_ai_jobs(type, created_at);

      CREATE TABLE diary_ai_artifacts (
        id TEXT PRIMARY KEY,
        job_id TEXT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        content_json TEXT NOT NULL DEFAULT '{}',
        markdown TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id)
          REFERENCES diary_ai_jobs(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE
      );

      CREATE INDEX diary_ai_artifacts_type_created_at_idx
        ON diary_ai_artifacts(type, created_at);

      CREATE TABLE diary_knowledge_chunks (
        id TEXT PRIMARY KEY,
        source TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX diary_knowledge_chunks_source_idx
        ON diary_knowledge_chunks(source);
    `,
  },
  {
    id: "20260605060000_add_structured_diary_tools",
    sql: `
      CREATE TABLE diary_wishes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        priority TEXT NOT NULL DEFAULT 'medium',
        target_date TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX diary_wishes_status_idx
        ON diary_wishes(status);

      CREATE TABLE diary_timeline_items (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        target_date TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'planned',
        source TEXT NOT NULL DEFAULT 'manual',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX diary_timeline_items_target_date_idx
        ON diary_timeline_items(target_date);

      CREATE TABLE diary_conflict_reviews (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        situation TEXT NOT NULL DEFAULT '',
        feelings TEXT NOT NULL DEFAULT '',
        needs TEXT NOT NULL DEFAULT '',
        repair_actions TEXT NOT NULL DEFAULT '',
        next_conversation TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX diary_conflict_reviews_status_idx
        ON diary_conflict_reviews(status);
    `,
  },
  {
    id: "20260605070000_add_structured_source_artifacts",
    sql: `
      ALTER TABLE diary_wishes
        ADD COLUMN source_artifact_id TEXT;

      ALTER TABLE diary_timeline_items
        ADD COLUMN source_artifact_id TEXT;

      ALTER TABLE diary_conflict_reviews
        ADD COLUMN source_artifact_id TEXT;

      CREATE INDEX diary_wishes_source_artifact_id_idx
        ON diary_wishes(source_artifact_id);

      CREATE INDEX diary_timeline_items_source_artifact_id_idx
        ON diary_timeline_items(source_artifact_id);

      CREATE INDEX diary_conflict_reviews_source_artifact_id_idx
        ON diary_conflict_reviews(source_artifact_id);
    `,
  },
  {
    id: "20261117000000_add_diary_entry_comments",
    sql: `
      CREATE TABLE diary_entry_comments (
        id TEXT PRIMARY KEY,
        entry_id TEXT NOT NULL REFERENCES diary_entries(id) ON DELETE CASCADE,
        author_user_id TEXT NOT NULL REFERENCES diary_users(id) ON DELETE RESTRICT,
        body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
        created_at TEXT NOT NULL
      );

      CREATE INDEX diary_entry_comments_entry_order_idx
        ON diary_entry_comments(entry_id, created_at, id);
    `,
  },
] as const;

const globalForDb = globalThis as unknown as {
  diaryDb?: Database.Database;
};

const SQLITE_BUSY_TIMEOUT_MS = 15_000;

function getDatabasePath() {
  const configuredUrl = process.env.DATABASE_URL;
  if (configuredUrl?.startsWith("file:")) {
    const configuredPath = configuredUrl.slice("file:".length);
    return path.isAbsolute(configuredPath)
      ? configuredPath
      : path.resolve(process.cwd(), configuredPath);
  }

  return path.join(process.cwd(), "data", "diary.db");
}

function runMigrations(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const appliedRows = db
    .prepare("SELECT id FROM schema_migrations")
    .all() as Array<{ id: string }>;
  const applied = new Set(appliedRows.map((row) => row.id));

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.id)) {
      continue;
    }

    const applyMigration = db.transaction(() => {
      db.exec(migration.sql);
      db.prepare("INSERT INTO schema_migrations (id) VALUES (?)").run(
        migration.id
      );
    });

    applyMigration();
  }
}

export function getDb() {
  if (globalForDb.diaryDb) {
    runMigrations(globalForDb.diaryDb);
    return globalForDb.diaryDb;
  }

  const databasePath = getDatabasePath();
  mkdirSync(path.dirname(databasePath), { recursive: true });

  const db = new Database(databasePath, { timeout: SQLITE_BUSY_TIMEOUT_MS });
  db.pragma(`busy_timeout = ${SQLITE_BUSY_TIMEOUT_MS}`);
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");
  db.pragma("foreign_keys = ON");
  runMigrations(db);

  globalForDb.diaryDb = db;

  return db;
}
