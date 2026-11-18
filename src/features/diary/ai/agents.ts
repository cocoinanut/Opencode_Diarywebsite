import { generateStructuredJson } from "./openrouter";
import {
  conflictReviewSchema,
  timelineSchema,
  wishlistPlanSchema,
  type ConflictReviewResult,
  type TimelineResult,
  type WishlistPlanResult,
} from "./schemas";
import { loadConflictRepairKnowledge } from "./knowledge";
import type { DiaryEntryForAi } from "@/features/diary/repository";
import { translator, type Locale } from "@/lib/i18n";

function outputLanguage(locale: Locale) {
  return locale === "en"
    ? " Write all prose in English. Preserve JSON keys and enum values; use YYYY-MM-DD for exact dates."
    : "";
}

function entriesToContext(entries: DiaryEntryForAi[]) {
  return entries
    .map(
      (entry) => `
标题：${entry.title}
日期：${entry.entryDate}
作者：${entry.author || "未知"}
心情：${entry.mood || "未写"}
标签：${entry.tags.join("，") || "无"}
正文：
${entry.content}
`
    )
    .join("\n---\n")
    .slice(0, 24000);
}

export function timelineToMarkdown(result: TimelineResult, locale: Locale) {
  const t = translator(locale);
  return [
    `# ${result.title}`,
    "",
    result.summary,
    "",
    ...result.items.map(
      (item) =>
        `- **${item.date || t("未定")} · ${item.title}**: ${item.description} (${t("确定性")}: ${item.confidence})`
    ),
  ].join("\n");
}

export function wishlistPlanToMarkdown(result: WishlistPlanResult, locale: Locale) {
  const t = translator(locale);
  return [
    `# ${result.title}`,
    "",
    result.overview,
    "",
    ...result.plans.map(
      (plan) =>
        `## ${plan.wish}\n\n- ${t("下一步：")} ${plan.nextStep}\n- ${t("难度")}: ${plan.effort}\n- ${t("预算")}: ${plan.budget}\n- ${t("时机")}: ${plan.timing}`
    ),
  ].join("\n\n");
}

export function conflictReviewToMarkdown(result: ConflictReviewResult, locale: Locale) {
  const t = translator(locale);
  return [
    `# ${result.title}`,
    "",
    result.gentleSummary,
    "",
    `## ${t("事实")}`,
    ...result.facts.map((item) => `- ${item}`),
    "",
    `## ${t("可能的需要")}`,
    ...result.possibleNeeds.map((item) => `- ${item}`),
    "",
    `## ${t("修复动作")}`,
    ...result.repairActions.map((item) => `- ${item}`),
    "",
    `## ${t("下一次沟通可以这样开始")}`,
    ...result.nextConversation.map((item) => `- ${item}`),
  ].join("\n");
}

export async function generateTimeline(entries: DiaryEntryForAi[], locale: Locale) {
  return generateStructuredJson<TimelineResult>({
    tier: "balanced",
    schemaName: "future_timeline",
    schema: timelineSchema,
    messages: [
      {
        role: "system",
        content:
          "你是一个温柔但务实的生活规划助手。请从情侣未来规划日记中整理时间线，只基于给定内容推断，不要编造具体日期。" + outputLanguage(locale),
      },
      {
        role: "user",
        content: `请整理未来时间线。日记如下：\n${entriesToContext(entries)}`,
      },
    ],
  });
}

export async function generateWishlistPlan(entries: DiaryEntryForAi[], locale: Locale) {
  return generateStructuredJson<WishlistPlanResult>({
    tier: "balanced",
    schemaName: "wishlist_plan",
    schema: wishlistPlanSchema,
    messages: [
      {
        role: "system",
        content:
          "你是一个擅长把愿望变成小计划的助手。输出要具体、轻量、适合两个人一起执行。" + outputLanguage(locale),
      },
      {
        role: "user",
        content: `请根据愿望清单日记生成实现计划。日记如下：\n${entriesToContext(entries)}`,
      },
    ],
  });
}

export async function generateConflictReview(entries: DiaryEntryForAi[], locale: Locale) {
  const knowledge = await loadConflictRepairKnowledge();

  return generateStructuredJson<ConflictReviewResult>({
    tier: "reasoning",
    schemaName: "conflict_review",
    schema: conflictReviewSchema,
    messages: [
      {
        role: "system",
        content:
          "你是亲密关系分歧复盘助手。不要裁判谁对谁错，不做人格诊断，只做事实、感受、需要和修复动作的整理。" + outputLanguage(locale),
      },
      {
        role: "user",
        content: `知识库：\n${knowledge}\n\n请复盘下面的分歧日记：\n${entriesToContext(entries)}`,
      },
    ],
  });
}
