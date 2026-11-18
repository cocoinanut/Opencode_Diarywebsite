"use server";

import {
  conflictReviewToMarkdown,
  generateConflictReview,
  generateTimeline,
  generateWishlistPlan,
  timelineToMarkdown,
  wishlistPlanToMarkdown,
} from "./agents";
import {
  createAiArtifact,
  createAiJob,
  failAiJob,
  finishAiJob,
  listEntriesForAi,
} from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import type { Locale } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function runAgent<T>({
  type,
  notebookSlug,
  emptyMessage,
  generate,
  toMarkdown,
}: {
  type: string;
  notebookSlug: string;
  emptyMessage: string;
  generate: (entries: ReturnType<typeof listEntriesForAi>, locale: Locale) => Promise<T>;
  toMarkdown: (result: T, locale: Locale) => string;
}) {
  await requireDiaryAuth();
  const { locale, t } = await getI18n();
  const entries = listEntriesForAi(notebookSlug, 40);

  if (entries.length === 0) {
    redirect(`/diary/ai?error=${encodeURIComponent(emptyMessage)}`);
  }

  const jobId = createAiJob(type, {
    notebookSlug,
    entryIds: entries.map((entry) => entry.id),
  });

  let artifactId = "";
  try {
    const result = await generate(entries, locale);
    const markdown = toMarkdown(result, locale);
    finishAiJob(jobId, result);
    artifactId = createAiArtifact({
      jobId,
      type,
      title:
        result && typeof result === "object" && "title" in result
          ? String(result.title)
          : t("AI 结果"),
      content: result,
      markdown,
    });
    revalidatePath("/diary/ai");
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 生成失败。";
    failAiJob(jobId, message);
    redirect(`/diary/ai?error=${encodeURIComponent(message)}`);
  }

  redirect(`/diary/ai?artifact=${artifactId}`);
}

export async function runTimelineAgentAction() {
  await runAgent({
    type: "timeline",
    notebookSlug: "future",
    emptyMessage: "未来规划日记本里还没有可分析的已记录日记。",
    generate: generateTimeline,
    toMarkdown: timelineToMarkdown,
  });
}

export async function runWishlistAgentAction() {
  await runAgent({
    type: "wishlist",
    notebookSlug: "wishlist",
    emptyMessage: "愿望清单日记本里还没有可分析的已记录日记。",
    generate: generateWishlistPlan,
    toMarkdown: wishlistPlanToMarkdown,
  });
}

export async function runConflictAgentAction() {
  await runAgent({
    type: "conflict",
    notebookSlug: "conflicts",
    emptyMessage: "吵架分歧日记本里还没有可分析的已记录日记。",
    generate: generateConflictReview,
    toMarkdown: conflictReviewToMarkdown,
  });
}
