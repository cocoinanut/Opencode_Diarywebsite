import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";

export interface NotebookSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  archivedAt: string | null;
  entryCount: number;
  lastEntryDate: string | null;
}

export interface DiaryNotebook {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface DiaryEntrySummary {
  id: string;
  notebookId: string;
  title: string;
  excerpt: string;
  mood: string;
  author: string;
  authorUserId: string | null;
  status: string;
  entryDate: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface DiaryEntry extends DiaryEntrySummary {
  content: string;
  notebook: DiaryNotebook;
}

export interface DiarySearchEntry extends DiaryEntrySummary {
  notebookSlug: string;
  notebookName: string;
  notebookColor: string;
}

export interface NotebookDetail {
  notebook: DiaryNotebook;
  entries: DiaryEntrySummary[];
}

interface NotebookRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

interface NotebookSummaryRow extends NotebookRow {
  entry_count: number;
  last_entry_date: string | null;
}

interface EntryRow {
  id: string;
  notebook_id: string;
  title: string;
  content: string;
  excerpt: string;
  mood: string;
  author: string;
  author_user_id: string | null;
  status: string;
  entry_date: string;
  created_at: string;
  updated_at: string;
}

interface EntryWithNotebookRow extends EntryRow {
  notebook_slug: string;
  notebook_name: string;
  notebook_description: string;
  notebook_icon: string;
  notebook_color: string;
  notebook_sort_order: number;
  notebook_created_at: string;
  notebook_updated_at: string;
  notebook_archived_at: string | null;
}

interface SearchEntryRow extends EntryRow {
  notebook_slug: string;
  notebook_name: string;
  notebook_color: string;
}

export interface NotebookInput {
  name: string;
  slug: string;
  description: string;
  color: string;
}

export interface NotebookUpdateInput extends NotebookInput {
  originalSlug: string;
}

export interface EntryInput {
  notebookSlug: string;
  title: string;
  content: string;
  mood: string;
  author: string;
  authorUserSlug?: string;
  status: string;
  entryDate: string;
  tags: string[];
}

export interface AttachmentInput {
  url: string;
  type: string;
  caption?: string;
  originalName?: string;
  storagePath?: string;
  sizeBytes?: number;
  width?: number | null;
  height?: number | null;
}

export interface DiaryAttachment {
  id: string;
  entryId: string | null;
  url: string;
  type: string;
  caption: string;
  originalName: string;
  storagePath: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  createdAt: string;
  entryTitle: string | null;
  notebookSlug: string | null;
  notebookName: string | null;
}

export interface DiaryUser {
  id: string;
  slug: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface DiaryAiArtifact {
  id: string;
  jobId: string | null;
  type: string;
  title: string;
  contentJson: string;
  markdown: string;
  createdAt: string;
}

export interface DiaryEntryForAi {
  id: string;
  notebookSlug: string;
  notebookName: string;
  title: string;
  content: string;
  excerpt: string;
  mood: string;
  author: string;
  entryDate: string;
  tags: string[];
}

export interface DiaryWish {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  targetDate: string;
  sourceArtifactId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryTimelineItem {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  status: string;
  source: string;
  sourceArtifactId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryConflictReview {
  id: string;
  title: string;
  situation: string;
  feelings: string;
  needs: string;
  repairActions: string;
  nextConversation: string;
  status: string;
  sourceArtifactId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface AttachmentRow {
  id: string;
  entry_id: string | null;
  url: string;
  type: string;
  caption: string;
  original_name: string;
  storage_path: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  created_at: string;
  entry_title: string | null;
  notebook_slug: string | null;
  notebook_name: string | null;
}

interface AiArtifactRow {
  id: string;
  job_id: string | null;
  type: string;
  title: string;
  content_json: string;
  markdown: string;
  created_at: string;
}

interface EntryForAiRow extends EntryRow {
  notebook_slug: string;
  notebook_name: string;
}

interface WishRow {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  target_date: string;
  source_artifact_id: string | null;
  created_at: string;
  updated_at: string;
}

interface TimelineItemRow {
  id: string;
  title: string;
  description: string;
  target_date: string;
  status: string;
  source: string;
  source_artifact_id: string | null;
  created_at: string;
  updated_at: string;
}

interface ConflictReviewRow {
  id: string;
  title: string;
  situation: string;
  feelings: string;
  needs: string;
  repair_actions: string;
  next_conversation: string;
  status: string;
  source_artifact_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface EntrySearchFilters {
  query?: string;
  notebookSlug?: string;
  status?: string;
  tag?: string;
  from?: string;
  to?: string;
}

function mapNotebook(row: NotebookRow): DiaryNotebook {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    icon: row.icon,
    color: row.color,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    archivedAt: row.archived_at,
  };
}

function mapNotebookSummary(row: NotebookSummaryRow): NotebookSummary {
  return {
    ...mapNotebook(row),
    entryCount: row.entry_count,
    lastEntryDate: row.last_entry_date,
  };
}

function mapEntrySummary(row: EntryRow, tags: string[]): DiaryEntrySummary {
  return {
    id: row.id,
    notebookId: row.notebook_id,
    title: row.title,
    excerpt: row.excerpt,
    mood: row.mood,
    author: row.author,
    authorUserId: row.author_user_id,
    status: row.status,
    entryDate: row.entry_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tags,
  };
}

function mapSearchEntry(row: SearchEntryRow, tags: string[]): DiarySearchEntry {
  return {
    ...mapEntrySummary(row, tags),
    notebookSlug: row.notebook_slug,
    notebookName: row.notebook_name,
    notebookColor: row.notebook_color,
  };
}

function mapAttachment(row: AttachmentRow): DiaryAttachment {
  return {
    id: row.id,
    entryId: row.entry_id,
    url: row.url,
    type: row.type,
    caption: row.caption,
    originalName: row.original_name,
    storagePath: row.storage_path,
    sizeBytes: row.size_bytes,
    width: row.width,
    height: row.height,
    createdAt: row.created_at,
    entryTitle: row.entry_title,
    notebookSlug: row.notebook_slug,
    notebookName: row.notebook_name,
  };
}

function mapAiArtifact(row: AiArtifactRow): DiaryAiArtifact {
  return {
    id: row.id,
    jobId: row.job_id,
    type: row.type,
    title: row.title,
    contentJson: row.content_json,
    markdown: row.markdown,
    createdAt: row.created_at,
  };
}

function mapWish(row: WishRow): DiaryWish {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    targetDate: row.target_date,
    sourceArtifactId: row.source_artifact_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTimelineItem(row: TimelineItemRow): DiaryTimelineItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    targetDate: row.target_date,
    status: row.status,
    source: row.source,
    sourceArtifactId: row.source_artifact_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapConflictReview(row: ConflictReviewRow): DiaryConflictReview {
  return {
    id: row.id,
    title: row.title,
    situation: row.situation,
    feelings: row.feelings,
    needs: row.needs,
    repairActions: row.repair_actions,
    nextConversation: row.next_conversation,
    status: row.status,
    sourceArtifactId: row.source_artifact_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function extractDiaryImageUrls(content: string) {
  const urls = new Set<string>();
  const markdownImagePattern = /!\[[^\]]*]\((\/uploads\/diary\/[^)\s]+)\)/g;
  let match = markdownImagePattern.exec(content);

  while (match) {
    urls.add(match[1]);
    match = markdownImagePattern.exec(content);
  }

  return Array.from(urls);
}

function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function stripMarkdown(value: string) {
  return value
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[[^\]]+]\([^)]*\)/g, "")
    .replace(/[`*_>#~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function createExcerpt(content: string) {
  const plainText = stripMarkdown(content);
  if (!plainText) {
    return "";
  }

  return plainText.length > 140
    ? `${plainText.slice(0, 140).trim()}...`
    : plainText;
}

function normalizeEntryDate(value: string) {
  if (!value) {
    return new Date().toISOString();
  }

  const date = new Date(`${value}T12:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function normalizeStructuredDate(value: string) {
  const trimmed = value.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : "";
}

function normalizeChoice<T extends string>(
  value: string,
  allowedValues: readonly T[],
  fallback: T
) {
  return allowedValues.includes(value as T) ? (value as T) : fallback;
}

export function listDiaryUsers() {
  return getDb()
    .prepare(
      `
        SELECT
          id,
          slug,
          name,
          color,
          created_at AS createdAt
        FROM diary_users
        ORDER BY
          CASE slug WHEN 'harvey' THEN 0 WHEN 'coco' THEN 1 ELSE 2 END,
          name ASC
      `
    )
    .all() as DiaryUser[];
}

export function getDiaryUserBySlug(slug: string | undefined) {
  if (!slug) {
    return null;
  }

  return (getDb()
    .prepare(
      `
        SELECT
          id,
          slug,
          name,
          color,
          created_at AS createdAt
        FROM diary_users
        WHERE slug = ?
      `
    )
    .get(slug) ?? null) as DiaryUser | null;
}

function getTagsByEntryIds(entryIds: string[]) {
  if (entryIds.length === 0) {
    return new Map<string, string[]>();
  }

  const placeholders = entryIds.map(() => "?").join(", ");
  const rows = getDb()
    .prepare(
      `
        SELECT et.entry_id, t.name
        FROM diary_entry_tags et
        JOIN diary_tags t ON t.id = et.tag_id
        WHERE et.entry_id IN (${placeholders})
        ORDER BY t.name ASC
      `
    )
    .all(...entryIds) as Array<{ entry_id: string; name: string }>;

  const result = new Map<string, string[]>();
  for (const row of rows) {
    const tags = result.get(row.entry_id) ?? [];
    tags.push(row.name);
    result.set(row.entry_id, tags);
  }

  return result;
}

function syncEntryTags(entryId: string, tags: string[]) {
  const db = getDb();
  const uniqueTags = Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean)))
    .slice(0, 12)
    .map((tag) => tag.slice(0, 24));

  db.prepare("DELETE FROM diary_entry_tags WHERE entry_id = ?").run(entryId);

  const insertTag = db.prepare(`
    INSERT INTO diary_tags (id, name)
    VALUES (?, ?)
    ON CONFLICT(name) DO NOTHING
  `);
  const selectTag = db.prepare("SELECT id FROM diary_tags WHERE name = ?");
  const insertEntryTag = db.prepare(`
    INSERT OR IGNORE INTO diary_entry_tags (entry_id, tag_id)
    VALUES (?, ?)
  `);

  for (const tag of uniqueTags) {
    insertTag.run(randomUUID(), tag);
    const row = selectTag.get(tag) as { id: string } | undefined;
    if (row) {
      insertEntryTag.run(entryId, row.id);
    }
  }
}

function syncEntrySearch(entryId: string) {
  const db = getDb();
  const entry = db
    .prepare(
      `
        SELECT id, notebook_id, title, content, excerpt, updated_at
        FROM diary_entries
        WHERE id = ?
      `
    )
    .get(entryId) as
    | {
        id: string;
        notebook_id: string;
        title: string;
        content: string;
        excerpt: string;
        updated_at: string;
      }
    | undefined;

  if (!entry) {
    db.prepare("DELETE FROM diary_entries_search WHERE entry_id = ?").run(
      entryId
    );
    return;
  }

  const tags = getTagsByEntryIds([entryId]).get(entryId) ?? [];
  db.prepare(
    `
      INSERT INTO diary_entries_search (
        entry_id,
        notebook_id,
        title,
        body,
        tags,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(entry_id) DO UPDATE SET
        notebook_id = excluded.notebook_id,
        title = excluded.title,
        body = excluded.body,
        tags = excluded.tags,
        updated_at = excluded.updated_at
    `
  ).run(
    entry.id,
    entry.notebook_id,
    entry.title,
    `${entry.content} ${entry.excerpt}`,
    tags.join(" "),
    entry.updated_at
  );
}

function syncEntryAttachments(entryId: string, content: string) {
  const db = getDb();
  const urls = extractDiaryImageUrls(content);

  if (urls.length === 0) {
    db.prepare("UPDATE diary_attachments SET entry_id = NULL WHERE entry_id = ?")
      .run(entryId);
    return;
  }

  const placeholders = urls.map(() => "?").join(", ");
  db.prepare(
    `
      UPDATE diary_attachments
      SET entry_id = NULL
      WHERE entry_id = ? AND url NOT IN (${placeholders})
    `
  ).run(entryId, ...urls);

  db.prepare(
    `
      UPDATE diary_attachments
      SET entry_id = ?
      WHERE url IN (${placeholders})
    `
  ).run(entryId, ...urls);
}

export function listNotebookSummaries(options: { includeArchived?: boolean } = {}) {
  const archivedClause = options.includeArchived
    ? ""
    : "WHERE n.archived_at IS NULL";
  const rows = getDb()
    .prepare(
      `
        SELECT
          n.*,
          COUNT(e.id) AS entry_count,
          MAX(e.entry_date) AS last_entry_date
        FROM diary_notebooks n
        LEFT JOIN diary_entries e ON e.notebook_id = n.id
        ${archivedClause}
        GROUP BY n.id
        ORDER BY
          CASE WHEN n.archived_at IS NULL THEN 0 ELSE 1 END ASC,
          n.sort_order ASC,
          n.name ASC
      `
    )
    .all() as NotebookSummaryRow[];

  return rows.map(mapNotebookSummary);
}

export function listArchivedNotebookSummaries() {
  const rows = getDb()
    .prepare(
      `
        SELECT
          n.*,
          COUNT(e.id) AS entry_count,
          MAX(e.entry_date) AS last_entry_date
        FROM diary_notebooks n
        LEFT JOIN diary_entries e ON e.notebook_id = n.id
        WHERE n.archived_at IS NOT NULL
        GROUP BY n.id
        ORDER BY n.archived_at DESC, n.name ASC
      `
    )
    .all() as NotebookSummaryRow[];

  return rows.map(mapNotebookSummary);
}

export function getNotebookBySlug(slug: string) {
  const row = getDb()
    .prepare("SELECT * FROM diary_notebooks WHERE slug = ?")
    .get(slug) as NotebookRow | undefined;

  return row ? mapNotebook(row) : null;
}

export function getNotebookDetail(
  slug: string,
  filters: { status?: string } = {}
): NotebookDetail | null {
  const notebook = getNotebookBySlug(slug);
  if (!notebook) {
    return null;
  }

  const conditions = ["notebook_id = ?"];
  const params: unknown[] = [notebook.id];

  if (filters.status === "draft" || filters.status === "published") {
    conditions.push("status = ?");
    params.push(filters.status);
  }

  const rows = getDb()
    .prepare(
      `
        SELECT *
        FROM diary_entries
        WHERE ${conditions.join(" AND ")}
        ORDER BY entry_date DESC, created_at DESC
      `
    )
    .all(...params) as EntryRow[];
  const tagsByEntryId = getTagsByEntryIds(rows.map((row) => row.id));

  return {
    notebook,
    entries: rows.map((row) => mapEntrySummary(row, tagsByEntryId.get(row.id) ?? [])),
  };
}

export function createNotebook(input: NotebookInput) {
  const now = new Date().toISOString();
  const slug = normalizeSlug(input.slug || input.name);

  if (!input.name.trim()) {
    throw new Error("请输入日记本名称。");
  }

  if (!slug) {
    throw new Error("请输入只包含英文、数字或连字符的路径名。");
  }

  getDb()
    .prepare(
      `
        INSERT INTO diary_notebooks (
          id,
          slug,
          name,
          description,
          icon,
          color,
          sort_order,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
    )
    .run(
      randomUUID(),
      slug,
      input.name.trim(),
      input.description.trim(),
      "BookOpen",
      input.color || "#64748b",
      Date.now(),
      now,
      now
    );

  return slug;
}

export function updateNotebook(input: NotebookUpdateInput) {
  const originalNotebook = getNotebookBySlug(input.originalSlug);
  if (!originalNotebook) {
    throw new Error("没有找到这个日记本。");
  }

  const slug = normalizeSlug(input.slug || input.name);

  if (!input.name.trim()) {
    throw new Error("请输入日记本名称。");
  }

  if (!slug) {
    throw new Error("请输入只包含英文、数字或连字符的路径名。");
  }

  const existing = getNotebookBySlug(slug);
  if (existing && existing.id !== originalNotebook.id) {
    throw new Error("这个路径名已经被使用了。");
  }

  getDb()
    .prepare(
      `
        UPDATE diary_notebooks
        SET
          slug = ?,
          name = ?,
          description = ?,
          color = ?,
          updated_at = ?
        WHERE id = ?
      `
    )
    .run(
      slug,
      input.name.trim(),
      input.description.trim(),
      input.color || "#64748b",
      new Date().toISOString(),
      originalNotebook.id
    );

  return slug;
}

export function archiveNotebook(slug: string) {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `
        UPDATE diary_notebooks
        SET archived_at = ?, updated_at = ?
        WHERE slug = ?
      `
    )
    .run(now, now, slug);
}

export function restoreNotebook(slug: string) {
  getDb()
    .prepare(
      `
        UPDATE diary_notebooks
        SET archived_at = NULL, updated_at = ?
        WHERE slug = ?
      `
    )
    .run(new Date().toISOString(), slug);
}

export function permanentlyDeleteNotebook(slug: string) {
  getDb().prepare("DELETE FROM diary_notebooks WHERE slug = ?").run(slug);
}

export function createEntry(input: EntryInput) {
  const notebook = getNotebookBySlug(input.notebookSlug);
  if (!notebook) {
    throw new Error("没有找到这个日记本。");
  }

  if (!input.title.trim()) {
    throw new Error("请输入标题。");
  }

  const db = getDb();
  const now = new Date().toISOString();
  const entryId = randomUUID();
  const authorUser = getDiaryUserBySlug(input.authorUserSlug);
  const author = input.author.trim() || authorUser?.name || "";
  const insert = db.prepare(`
    INSERT INTO diary_entries (
      id,
      notebook_id,
      title,
      content,
      excerpt,
      mood,
      author,
      author_user_id,
      status,
      entry_date,
      created_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const create = db.transaction(() => {
    insert.run(
      entryId,
      notebook.id,
      input.title.trim(),
      input.content.trim(),
      createExcerpt(input.content),
      input.mood.trim(),
      author,
      authorUser?.id ?? null,
      input.status === "draft" ? "draft" : "published",
      normalizeEntryDate(input.entryDate),
      now,
      now
    );
    syncEntryTags(entryId, input.tags);
    syncEntrySearch(entryId);
    syncEntryAttachments(entryId, input.content);
  });

  create();
  return entryId;
}

export function getEntryById(entryId: string): DiaryEntry | null {
  const row = getDb()
    .prepare(
      `
        SELECT
          e.*,
          n.slug AS notebook_slug,
          n.name AS notebook_name,
          n.description AS notebook_description,
          n.icon AS notebook_icon,
          n.color AS notebook_color,
          n.sort_order AS notebook_sort_order,
          n.created_at AS notebook_created_at,
          n.updated_at AS notebook_updated_at,
          n.archived_at AS notebook_archived_at
        FROM diary_entries e
        JOIN diary_notebooks n ON n.id = e.notebook_id
        WHERE e.id = ?
      `
    )
    .get(entryId) as EntryWithNotebookRow | undefined;

  if (!row) {
    return null;
  }

  const tags = getTagsByEntryIds([row.id]).get(row.id) ?? [];
  return {
    ...mapEntrySummary(row, tags),
    content: row.content,
    notebook: {
      id: row.notebook_id,
      slug: row.notebook_slug,
      name: row.notebook_name,
      description: row.notebook_description,
      icon: row.notebook_icon,
      color: row.notebook_color,
      sortOrder: row.notebook_sort_order,
      createdAt: row.notebook_created_at,
      updatedAt: row.notebook_updated_at,
      archivedAt: row.notebook_archived_at,
    },
  };
}

export function updateEntry(entryId: string, input: EntryInput) {
  const existing = getEntryById(entryId);
  if (!existing) {
    throw new Error("没有找到这篇日记。");
  }

  if (!input.title.trim()) {
    throw new Error("请输入标题。");
  }

  const db = getDb();
  const now = new Date().toISOString();
  const authorUser = getDiaryUserBySlug(input.authorUserSlug);
  const author = input.author.trim() || authorUser?.name || "";
  const update = db.prepare(`
    UPDATE diary_entries
    SET
      title = ?,
      content = ?,
      excerpt = ?,
      mood = ?,
      author = ?,
      author_user_id = ?,
      status = ?,
      entry_date = ?,
      updated_at = ?
    WHERE id = ?
  `);

  const apply = db.transaction(() => {
    update.run(
      input.title.trim(),
      input.content.trim(),
      createExcerpt(input.content),
      input.mood.trim(),
      author,
      authorUser?.id ?? existing.authorUserId,
      input.status === "draft" ? "draft" : "published",
      normalizeEntryDate(input.entryDate),
      now,
      entryId
    );
    syncEntryTags(entryId, input.tags);
    syncEntrySearch(entryId);
    syncEntryAttachments(entryId, input.content);
  });

  apply();
}

export function deleteEntry(entryId: string) {
  getDb().prepare("DELETE FROM diary_entries WHERE id = ?").run(entryId);
}

export function searchEntries(filters: EntrySearchFilters = {}) {
  const conditions = ["n.archived_at IS NULL"];
  const params: unknown[] = [];
  const query = filters.query?.trim();

  if (query) {
    const likeQuery = `%${query}%`;
    conditions.push(
      "(s.title LIKE ? OR s.body LIKE ? OR s.tags LIKE ? OR e.title LIKE ? OR e.content LIKE ?)"
    );
    params.push(likeQuery, likeQuery, likeQuery, likeQuery, likeQuery);
  }

  if (filters.notebookSlug) {
    conditions.push("n.slug = ?");
    params.push(filters.notebookSlug);
  }

  if (filters.status === "draft" || filters.status === "published") {
    conditions.push("e.status = ?");
    params.push(filters.status);
  }

  if (filters.tag?.trim()) {
    conditions.push(`
      EXISTS (
        SELECT 1
        FROM diary_entry_tags et
        JOIN diary_tags t ON t.id = et.tag_id
        WHERE et.entry_id = e.id AND t.name = ?
      )
    `);
    params.push(filters.tag.trim());
  }

  if (filters.from) {
    conditions.push("e.entry_date >= ?");
    params.push(normalizeEntryDate(filters.from));
  }

  if (filters.to) {
    conditions.push("e.entry_date <= ?");
    params.push(normalizeEntryDate(filters.to));
  }

  const rows = getDb()
    .prepare(
      `
        SELECT
          e.*,
          n.slug AS notebook_slug,
          n.name AS notebook_name,
          n.color AS notebook_color
        FROM diary_entries e
        JOIN diary_notebooks n ON n.id = e.notebook_id
        LEFT JOIN diary_entries_search s ON s.entry_id = e.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY e.entry_date DESC, e.updated_at DESC
        LIMIT 200
      `
    )
    .all(...params) as SearchEntryRow[];
  const tagsByEntryId = getTagsByEntryIds(rows.map((row) => row.id));

  return rows.map((row) => mapSearchEntry(row, tagsByEntryId.get(row.id) ?? []));
}

export function createAttachment(input: AttachmentInput) {
  getDb()
    .prepare(
      `
        INSERT INTO diary_attachments (
          id,
          url,
          type,
          caption,
          original_name,
          storage_path,
          size_bytes,
          width,
          height,
          created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
    )
    .run(
      randomUUID(),
      input.url,
      input.type,
      input.caption?.trim() ?? "",
      input.originalName?.trim() ?? "",
      input.storagePath?.trim() ?? "",
      Math.max(0, Math.floor(input.sizeBytes ?? 0)),
      input.width ?? null,
      input.height ?? null,
      new Date().toISOString()
    );
}

export function listAttachments(options: { unlinkedOnly?: boolean } = {}) {
  const rows = getDb()
    .prepare(
      `
        SELECT
          a.*,
          e.title AS entry_title,
          n.slug AS notebook_slug,
          n.name AS notebook_name
        FROM diary_attachments a
        LEFT JOIN diary_entries e ON e.id = a.entry_id
        LEFT JOIN diary_notebooks n ON n.id = e.notebook_id
        ${options.unlinkedOnly ? "WHERE a.entry_id IS NULL" : ""}
        ORDER BY a.created_at DESC
        LIMIT 240
      `
    )
    .all() as AttachmentRow[];

  return rows.map(mapAttachment);
}

export function getAttachmentById(attachmentId: string) {
  const row = getDb()
    .prepare(
      `
        SELECT
          a.*,
          e.title AS entry_title,
          n.slug AS notebook_slug,
          n.name AS notebook_name
        FROM diary_attachments a
        LEFT JOIN diary_entries e ON e.id = a.entry_id
        LEFT JOIN diary_notebooks n ON n.id = e.notebook_id
        WHERE a.id = ?
      `
    )
    .get(attachmentId) as AttachmentRow | undefined;

  return row ? mapAttachment(row) : null;
}

export function deleteAttachmentRecord(attachmentId: string) {
  getDb().prepare("DELETE FROM diary_attachments WHERE id = ?").run(attachmentId);
}

export function listEntriesForAi(notebookSlug: string, limit = 30) {
  const rows = getDb()
    .prepare(
      `
        SELECT
          e.*,
          n.slug AS notebook_slug,
          n.name AS notebook_name
        FROM diary_entries e
        JOIN diary_notebooks n ON n.id = e.notebook_id
        WHERE n.slug = ? AND e.status = 'published'
        ORDER BY e.entry_date DESC, e.updated_at DESC
        LIMIT ?
      `
    )
    .all(notebookSlug, limit) as EntryForAiRow[];
  const tagsByEntryId = getTagsByEntryIds(rows.map((row) => row.id));

  return rows.map((row): DiaryEntryForAi => ({
    id: row.id,
    notebookSlug: row.notebook_slug,
    notebookName: row.notebook_name,
    title: row.title,
    content: row.content,
    excerpt: row.excerpt,
    mood: row.mood,
    author: row.author,
    entryDate: row.entry_date,
    tags: tagsByEntryId.get(row.id) ?? [],
  }));
}

export function createAiJob(type: string, input: unknown) {
  const id = randomUUID();
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `
        INSERT INTO diary_ai_jobs (
          id,
          type,
          status,
          input_json,
          created_at,
          updated_at
        )
        VALUES (?, ?, 'running', ?, ?, ?)
      `
    )
    .run(id, type, JSON.stringify(input), now, now);

  return id;
}

export function finishAiJob(jobId: string, result: unknown) {
  getDb()
    .prepare(
      `
        UPDATE diary_ai_jobs
        SET status = 'completed', result_json = ?, updated_at = ?
        WHERE id = ?
      `
    )
    .run(JSON.stringify(result), new Date().toISOString(), jobId);
}

export function failAiJob(jobId: string, error: string) {
  getDb()
    .prepare(
      `
        UPDATE diary_ai_jobs
        SET status = 'failed', error = ?, updated_at = ?
        WHERE id = ?
      `
    )
    .run(error, new Date().toISOString(), jobId);
}

export function createAiArtifact(input: {
  jobId: string;
  type: string;
  title: string;
  content: unknown;
  markdown: string;
}) {
  const id = randomUUID();
  getDb()
    .prepare(
      `
        INSERT INTO diary_ai_artifacts (
          id,
          job_id,
          type,
          title,
          content_json,
          markdown,
          created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `
    )
    .run(
      id,
      input.jobId,
      input.type,
      input.title,
      JSON.stringify(input.content),
      input.markdown,
      new Date().toISOString()
    );

  return id;
}

export function listAiArtifacts(type?: string) {
  const rows = getDb()
    .prepare(
      `
        SELECT *
        FROM diary_ai_artifacts
        ${type ? "WHERE type = ?" : ""}
        ORDER BY created_at DESC
        LIMIT 30
      `
    )
    .all(...(type ? [type] : [])) as AiArtifactRow[];

  return rows.map(mapAiArtifact);
}

export function getAiArtifactById(artifactId: string) {
  const row = getDb()
    .prepare("SELECT * FROM diary_ai_artifacts WHERE id = ?")
    .get(artifactId) as AiArtifactRow | undefined;

  return row ? mapAiArtifact(row) : null;
}

export function listWishes() {
  const rows = getDb()
    .prepare(
      `
        SELECT *
        FROM diary_wishes
        ORDER BY
          CASE status WHEN 'open' THEN 0 WHEN 'planned' THEN 1 WHEN 'done' THEN 2 ELSE 3 END,
          CASE WHEN target_date = '' THEN 1 ELSE 0 END,
          target_date ASC,
          updated_at DESC
      `
    )
    .all() as WishRow[];

  return rows.map(mapWish);
}

export function createWish(input: {
  title: string;
  description: string;
  priority: string;
  targetDate: string;
  sourceArtifactId?: string | null;
}) {
  if (!input.title.trim()) {
    throw new Error("请输入愿望标题。");
  }

  const now = new Date().toISOString();
  getDb()
    .prepare(
      `
        INSERT INTO diary_wishes (
          id,
          title,
          description,
          priority,
          target_date,
          source_artifact_id,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `
    )
    .run(
      randomUUID(),
      input.title.trim(),
      input.description.trim(),
      normalizeChoice(input.priority, ["low", "medium", "high"], "medium"),
      normalizeStructuredDate(input.targetDate),
      input.sourceArtifactId ?? null,
      now,
      now
    );
}

export function updateWishStatus(wishId: string, status: string) {
  getDb()
    .prepare(
      `
        UPDATE diary_wishes
        SET status = ?, updated_at = ?
        WHERE id = ?
      `
    )
    .run(
      normalizeChoice(status, ["open", "planned", "done"], "open"),
      new Date().toISOString(),
      wishId
    );
}

export function listTimelineItems() {
  const rows = getDb()
    .prepare(
      `
        SELECT *
        FROM diary_timeline_items
        ORDER BY
          CASE WHEN target_date = '' THEN 1 ELSE 0 END,
          target_date ASC,
          created_at ASC
      `
    )
    .all() as TimelineItemRow[];

  return rows.map(mapTimelineItem);
}

export function createTimelineItem(input: {
  title: string;
  description: string;
  targetDate: string;
  status: string;
  sourceArtifactId?: string | null;
}) {
  if (!input.title.trim()) {
    throw new Error("请输入时间线标题。");
  }

  const now = new Date().toISOString();
  getDb()
    .prepare(
      `
        INSERT INTO diary_timeline_items (
          id,
          title,
          description,
          target_date,
          status,
          source,
          source_artifact_id,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
    )
    .run(
      randomUUID(),
      input.title.trim(),
      input.description.trim(),
      normalizeStructuredDate(input.targetDate),
      normalizeChoice(input.status, ["planned", "in-progress", "done"], "planned"),
      input.sourceArtifactId ? "ai" : "manual",
      input.sourceArtifactId ?? null,
      now,
      now
    );
}

export function updateTimelineItemStatus(itemId: string, status: string) {
  getDb()
    .prepare(
      `
        UPDATE diary_timeline_items
        SET status = ?, updated_at = ?
        WHERE id = ?
      `
    )
    .run(
      normalizeChoice(status, ["planned", "in-progress", "done"], "planned"),
      new Date().toISOString(),
      itemId
    );
}

export function listConflictReviews() {
  const rows = getDb()
    .prepare(
      `
        SELECT *
        FROM diary_conflict_reviews
        ORDER BY
          CASE status WHEN 'open' THEN 0 WHEN 'repaired' THEN 1 ELSE 2 END,
          updated_at DESC
      `
    )
    .all() as ConflictReviewRow[];

  return rows.map(mapConflictReview);
}

export function createConflictReview(input: {
  title: string;
  situation: string;
  feelings: string;
  needs: string;
  repairActions: string;
  nextConversation: string;
  sourceArtifactId?: string | null;
}) {
  if (!input.title.trim()) {
    throw new Error("请输入复盘标题。");
  }

  const now = new Date().toISOString();
  getDb()
    .prepare(
      `
        INSERT INTO diary_conflict_reviews (
          id,
          title,
          situation,
          feelings,
          needs,
          repair_actions,
          next_conversation,
          source_artifact_id,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `
    )
    .run(
      randomUUID(),
      input.title.trim(),
      input.situation.trim(),
      input.feelings.trim(),
      input.needs.trim(),
      input.repairActions.trim(),
      input.nextConversation.trim(),
      input.sourceArtifactId ?? null,
      now,
      now
    );
}

export function updateConflictReviewStatus(reviewId: string, status: string) {
  getDb()
    .prepare(
      `
        UPDATE diary_conflict_reviews
        SET status = ?, updated_at = ?
        WHERE id = ?
      `
    )
    .run(
      normalizeChoice(status, ["open", "repaired"], "open"),
      new Date().toISOString(),
      reviewId
    );
}
