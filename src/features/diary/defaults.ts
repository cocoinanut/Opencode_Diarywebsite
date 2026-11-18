import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import type { Translate } from "@/lib/i18n";

export const DEFAULT_NOTEBOOKS = [
  {
    slug: "wishlist",
    name: "愿望清单",
    description: "想一起完成的小事、大事和闪闪发光的期待。",
    icon: "Sparkles",
    color: "#ec4899",
    sortOrder: 10,
  },
  {
    slug: "conflicts",
    name: "吵架分歧",
    description: "把情绪、事实和之后的理解分开放好。",
    icon: "MessageCircleHeart",
    color: "#f97316",
    sortOrder: 20,
  },
  {
    slug: "journal",
    name: "日记随笔",
    description: "普通日子里的片段、感受和温柔流水账。",
    icon: "PenLine",
    color: "#10b981",
    sortOrder: 30,
  },
  {
    slug: "ideas",
    name: "奇妙的想法",
    description: "突然冒出来的脑洞、灵感和以后可以试试的玩法。",
    icon: "Lightbulb",
    color: "#8b5cf6",
    sortOrder: 40,
  },
  {
    slug: "future",
    name: "未来规划",
    description: "旅行、生活、学习、工作，以及更远一点的我们。",
    icon: "Map",
    color: "#0ea5e9",
    sortOrder: 50,
  },
] as const;

export function notebookLabel(
  t: Translate,
  slug: string | null,
  field: "name" | "description",
  value: string
) {
  const original = DEFAULT_NOTEBOOKS.find((notebook) => notebook.slug === slug);
  return original?.[field] === value ? t(value) : value;
}

export const DEFAULT_DIARY_USERS = [
  {
    id: "user_harvey",
    slug: "harvey",
    name: "Harvey",
    color: "#0ea5e9",
  },
  {
    id: "user_coco",
    slug: "coco",
    name: "Coco",
    color: "#ec4899",
  },
] as const;

export async function ensureDefaultNotebooks() {
  const db = getDb();
  const now = new Date().toISOString();
  const upsertUser = db.prepare(`
    INSERT INTO diary_users (
      id,
      slug,
      name,
      color,
      created_at
    )
    VALUES (
      @id,
      @slug,
      @name,
      @color,
      @createdAt
    )
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      color = excluded.color
  `);
  const upsertNotebook = db.prepare(`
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
    VALUES (
      @id,
      @slug,
      @name,
      @description,
      @icon,
      @color,
      @sortOrder,
      @createdAt,
      @updatedAt
    )
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      icon = excluded.icon,
      color = excluded.color,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at
  `);

  const seed = db.transaction(() => {
    for (const user of DEFAULT_DIARY_USERS) {
      upsertUser.run({
        ...user,
        createdAt: now,
      });
    }

    for (const notebook of DEFAULT_NOTEBOOKS) {
      upsertNotebook.run({
        ...notebook,
        id: randomUUID(),
        createdAt: now,
        updatedAt: now,
      });
    }
  });

  seed();
}
