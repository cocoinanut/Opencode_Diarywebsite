"use server";

import { getI18n } from "@/lib/i18n-server";

import {
  createConflictReview,
  createTimelineItem,
  createWish,
  getAiArtifactById,
  updateConflictReviewStatus,
  updateTimelineItemStatus,
  updateWishStatus,
} from "./repository";
import type {
  ConflictReviewResult,
  TimelineResult,
  WishlistPlanResult,
} from "./ai/schemas";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "保存失败，请再试一次。";
}

function redirectWithError(pathname: string, error: unknown): never {
  redirect(`${pathname}?error=${encodeURIComponent(getErrorMessage(error))}`);
}

function parseArtifactContent<T>(artifactId: string, expectedType: string) {
  const artifact = getAiArtifactById(artifactId);
  if (!artifact) {
    throw new Error("没有找到这份 AI 结果。");
  }

  if (artifact.type !== expectedType) {
    throw new Error("这份 AI 结果不能导入到当前工具。");
  }

  try {
    return JSON.parse(artifact.contentJson) as T;
  } catch {
    throw new Error("这份 AI 结果格式异常，无法导入。");
  }
}

function getFormIndex(formData: FormData) {
  const value = Number.parseInt(getString(formData, "itemIndex"), 10);
  return Number.isFinite(value) && value >= 0 ? value : -1;
}

function normalizeImportDate(value: string) {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const chineseDate = trimmed.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日?$/);
  if (!chineseDate) {
    return "";
  }

  const [, year, month, day] = chineseDate;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function listText(items: string[]) {
  return items.map((item) => item.trim()).filter(Boolean).join("\n");
}

export async function createWishAction(formData: FormData) {
  await requireDiaryAuth();

  try {
    createWish({
      title: getString(formData, "title"),
      description: getString(formData, "description"),
      priority: getString(formData, "priority"),
      targetDate: getString(formData, "targetDate"),
    });
  } catch (error) {
    redirectWithError("/diary/wishes", error);
  }

  revalidatePath("/diary/wishes");
  redirect("/diary/wishes");
}

export async function importWishFromArtifactAction(formData: FormData) {
  await requireDiaryAuth();
  const { t } = await getI18n();
  const artifactId = getString(formData, "artifactId");

  try {
    const content = parseArtifactContent<WishlistPlanResult>(
      artifactId,
      "wishlist"
    );
    const plan = content.plans[getFormIndex(formData)];
    if (!plan) {
      throw new Error("没有找到这条愿望建议。");
    }

    createWish({
      title: plan.wish,
      description: [
        `${t("下一步：")} ${plan.nextStep}`,
        `${t("难度")}: ${plan.effort}`,
        `${t("预算")}: ${plan.budget}`,
        `${t("时机")}: ${plan.timing}`,
      ].join("\n"),
      priority: "medium",
      targetDate: "",
      sourceArtifactId: artifactId,
    });
  } catch (error) {
    redirectWithError("/diary/wishes", error);
  }

  revalidatePath("/diary/wishes");
  redirect("/diary/wishes?imported=ai");
}

export async function updateWishStatusAction(formData: FormData) {
  await requireDiaryAuth();

  try {
    updateWishStatus(
      getString(formData, "wishId"),
      getString(formData, "status")
    );
  } catch (error) {
    redirectWithError("/diary/wishes", error);
  }

  revalidatePath("/diary/wishes");
  redirect("/diary/wishes");
}

export async function createTimelineItemAction(formData: FormData) {
  await requireDiaryAuth();

  try {
    createTimelineItem({
      title: getString(formData, "title"),
      description: getString(formData, "description"),
      targetDate: getString(formData, "targetDate"),
      status: getString(formData, "status"),
    });
  } catch (error) {
    redirectWithError("/diary/timeline", error);
  }

  revalidatePath("/diary/timeline");
  redirect("/diary/timeline");
}

export async function importTimelineItemFromArtifactAction(formData: FormData) {
  await requireDiaryAuth();
  const { t } = await getI18n();
  const artifactId = getString(formData, "artifactId");

  try {
    const content = parseArtifactContent<TimelineResult>(
      artifactId,
      "timeline"
    );
    const item = content.items[getFormIndex(formData)];
    if (!item) {
      throw new Error("没有找到这条时间线建议。");
    }

    createTimelineItem({
      title: item.title,
      description: `${item.description}\n${t("确定性")}: ${item.confidence}`,
      targetDate: normalizeImportDate(item.date),
      status: "planned",
      sourceArtifactId: artifactId,
    });
  } catch (error) {
    redirectWithError("/diary/timeline", error);
  }

  revalidatePath("/diary/timeline");
  redirect("/diary/timeline?imported=ai");
}

export async function updateTimelineItemStatusAction(formData: FormData) {
  await requireDiaryAuth();

  try {
    updateTimelineItemStatus(
      getString(formData, "itemId"),
      getString(formData, "status")
    );
  } catch (error) {
    redirectWithError("/diary/timeline", error);
  }

  revalidatePath("/diary/timeline");
  redirect("/diary/timeline");
}

export async function createConflictReviewAction(formData: FormData) {
  await requireDiaryAuth();

  try {
    createConflictReview({
      title: getString(formData, "title"),
      situation: getString(formData, "situation"),
      feelings: getString(formData, "feelings"),
      needs: getString(formData, "needs"),
      repairActions: getString(formData, "repairActions"),
      nextConversation: getString(formData, "nextConversation"),
    });
  } catch (error) {
    redirectWithError("/diary/conflict-reviews", error);
  }

  revalidatePath("/diary/conflict-reviews");
  redirect("/diary/conflict-reviews");
}

export async function importConflictReviewFromArtifactAction(formData: FormData) {
  await requireDiaryAuth();
  const artifactId = getString(formData, "artifactId");

  try {
    const content = parseArtifactContent<ConflictReviewResult>(
      artifactId,
      "conflict"
    );
    createConflictReview({
      title: content.title,
      situation: listText(content.facts),
      feelings: content.gentleSummary,
      needs: listText(content.possibleNeeds),
      repairActions: listText(content.repairActions),
      nextConversation: listText(content.nextConversation),
      sourceArtifactId: artifactId,
    });
  } catch (error) {
    redirectWithError("/diary/conflict-reviews", error);
  }

  revalidatePath("/diary/conflict-reviews");
  redirect("/diary/conflict-reviews?imported=ai");
}

export async function updateConflictReviewStatusAction(formData: FormData) {
  await requireDiaryAuth();

  try {
    updateConflictReviewStatus(
      getString(formData, "reviewId"),
      getString(formData, "status")
    );
  } catch (error) {
    redirectWithError("/diary/conflict-reviews", error);
  }

  revalidatePath("/diary/conflict-reviews");
  redirect("/diary/conflict-reviews");
}
