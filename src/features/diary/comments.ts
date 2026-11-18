import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";

interface EntryComment {
  id: string;
  authorUserId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export function listEntryComments(entryId: string): EntryComment[] {
  return getDb().prepare(`
    SELECT c.id, c.author_user_id AS authorUserId, u.name AS authorName,
           c.body, c.created_at AS createdAt
    FROM diary_entry_comments c
    JOIN diary_users u ON u.id = c.author_user_id
    WHERE c.entry_id = ?
    ORDER BY c.created_at, c.id
  `).all(entryId) as EntryComment[];
}

export function insertEntryComment(
  notebookSlug: string,
  entryId: string,
  authorUserId: string,
  body: string
) {
  return getDb().prepare(`
    INSERT INTO diary_entry_comments (id, entry_id, author_user_id, body, created_at)
    SELECT ?, e.id, ?, ?, ?
    FROM diary_entries e
    JOIN diary_notebooks n ON n.id = e.notebook_id
    WHERE e.id = ? AND n.slug = ? AND e.status = 'published'
  `).run(randomUUID(), authorUserId, body, new Date().toISOString(), entryId, notebookSlug).changes === 1;
}

export function deleteOwnEntryComment(
  notebookSlug: string,
  entryId: string,
  commentId: string,
  authorUserId: string
) {
  return getDb().prepare(`
    DELETE FROM diary_entry_comments
    WHERE id = ? AND entry_id = ? AND author_user_id = ?
      AND EXISTS (
        SELECT 1 FROM diary_entries e
        JOIN diary_notebooks n ON n.id = e.notebook_id
        WHERE e.id = diary_entry_comments.entry_id AND n.slug = ?
      )
  `).run(commentId, entryId, authorUserId, notebookSlug).changes === 1;
}
